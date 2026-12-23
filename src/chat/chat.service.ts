import { BadRequestException, Injectable } from "@nestjs/common";
import { CreateChatDto } from "./dto/createChat.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatMaster } from "./entities/chat_master.entity";
import { Repository } from "typeorm";
import { Conversation } from "./entities/conversation.entity";
import { ConversationDto } from "./dto/createConversation";
import {
    aiResponseToFields,
    buildCreateConversationRecord,
    CreateConversationRecord,
} from "./types/conversation.types";
import { ChatCreationException } from "../exception/chatCreationException";
import { HttpClient } from "@nestjs/http-client";
import { throwError } from "rxjs";
import { AuthService } from "../auth/auth.service";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
@Injectable()
export class ChatService {
    constructor(
        @InjectRepository(ChatMaster)
        private chatMasterRepository: Repository<ChatMaster>,
        @InjectRepository(Conversation)
        private conversationRepository: Repository<Conversation>,
        private readonly httpClient: HttpClient,
        private jwtService: JwtService,
        private configService: ConfigService
    ) {}

    async generateServiceToken(payload: {sub:number} , service:string){
        if(service == 'python'){
            return await this.jwtService.signAsync(payload , {
                secret: this.configService.get('PYTHON_JWT_SECRET'),
                expiresIn: Number(this.configService.get('PYTHON_JWT_EXPIRES_IN'))
            })
        }
    }

    private findConversationsByChatId(chatId: number): Promise<Conversation[]> {
        return this.conversationRepository
            .createQueryBuilder('c')
            .where('c.chat_id = :chatId', { chatId })
            .orderBy('c.created_at', 'ASC')
            .getMany();
    }

    async createChat(createChatDto: CreateChatDto) {
        console.log("create chat")
        try {
            const now = new Date();
            const chatMaster = this.chatMasterRepository.create({
                user: { id: createChatDto.user_id },
                agent_id: createChatDto.agent_id,
                chat_status: createChatDto.chat_status ?? 'active',
                created_at: createChatDto.created_at
                    ? new Date(createChatDto.created_at)
                    : now,
                updated_at: createChatDto.updated_at
                    ? new Date(createChatDto.updated_at)
                    : now,
            });
            return await this.chatMasterRepository.save(chatMaster);
        } catch(error) {
            console.log(error)
            throw new ChatCreationException();
        }
    }


    async createConversation(conversationDto: ConversationDto , req) {
        //future ill store the chats in redis also to fetch fast
        // for now il fetch from db
        const chatId = conversationDto.chatId;
        const conversationResponse =
            await this.findConversationsByChatId(chatId);

        const agentToken = await this.generateServiceToken({sub:req.user.userId} , "python")
        // console.log(conversationResponse , "history")

        const history = conversationResponse.map((conversation)=>{
            return {
                message: conversation.message,
                role:conversation.role,
                toolsInvoked:conversation.toolsInvoked ?? ""
            }
        })

        console.log(history , "processed hostory")

        const chatPayload = {
            query: conversationDto.userMessage,
            history: history,
            user_id: req.user.userId,
        };

        let conversationId
        try {
            const userMessageResponse = await this.conversationRepository.save(
                this.conversationRepository.create({
                  message: conversationDto.userMessage,
                  role: 'user',
                  chat_master: { chat_id: conversationDto.chatId },
                }),
              );

            //   console.log(userMessageResponse , "user message response")
              conversationId = userMessageResponse.chatId
        } catch (error) {
            new BadRequestException()
        }

        try {
            console.log(chatPayload , "chat payload")
            const url =
                process.env.CHAT_AI_URL ?? 'http://127.0.0.1:8000/chat/';
            const response:any = await this.httpClient.post<unknown>(url, {
                json: chatPayload,
                headers:{'x-agent-token': agentToken, 'x-service-key':this.configService.get('PYTHON_SERVICE_KEY')}
            });

            console.log(response.data , "response from pyhton fast api")

            try {
                const aiMessageResponse = await this.conversationRepository.save(
                    this.conversationRepository.create({
                        message: response.data.aiMessage,
                        role: 'assistant',
                        chat_master: { chat_id: conversationDto.chatId },
                        messageLinkedTo:conversationId,
                        toolsInvoked : response.data.toolsInvoked.join(',')
                    }),
                  );
                  return response.data;
                } catch (error) {
                    new BadRequestException()
                }

        } catch (error) {
            console.log(error);
            throw error;
        }
    }


    async getLatestActiveChat(req){
        console.log(req.user)
        try {
            const latestActiveChat = await this.chatMasterRepository.findOne(
                {
                    where:{user:{id:req.user.userId} , chat_status:'active'},
                    order:{created_at:'DESC'}, 
                }
            )
            console.log(latestActiveChat , "lastest active chat")
            const lastestChatId:any = latestActiveChat?.chat_id
            if(!latestActiveChat){
                console.log(latestActiveChat)
                throw new BadRequestException()
            }
            return {"previousActiveChat" : lastestChatId}
            // const chats = await this.findConversationsByChatId(lastestChatId)
            // console.log(chats)
            // if(chats.length > 0){
            //     return {"previousChat":true , "conversation":chats}
            // }else{
            //     return {"previousChat":false}
            // }
        } catch (error) {
            throw new BadRequestException()
        }

    }

    async getLastSessionChats(req , chatId){
        console.log(req.user.userId  , chatId , "Get latest session chat")
        const chats = await this.findConversationsByChatId(chatId)
            console.log(chats)
            
            return chats
    }



}
