import { Injectable } from "@nestjs/common";
import { CreateChatDto } from "./dto/createChat.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatMaster } from "./entities/chat_master.entity";
import { Repository } from "typeorm";
import { Conversation } from "./entities/conversation.entity";
import { ConversationDto } from "./dto/createConversation";
@Injectable()
export class ChatService {
    constructor(
        @InjectRepository(ChatMaster)
        private chatMasterRepository: Repository<ChatMaster>,
        @InjectRepository(Conversation)
        private conversationRepository: Repository<Conversation>,
    ) {}
    createChat(createChatDto: CreateChatDto) {
        const now = new Date();
        const chatMaster = this.chatMasterRepository.create({
            user_id: createChatDto.user_id,
            agent_id: createChatDto.agent_id,
            chat_status: createChatDto.chat_status,
            created_at: createChatDto.created_at
                ? new Date(createChatDto.created_at)
                : now,
            updated_at: createChatDto.updated_at
                ? new Date(createChatDto.updated_at)
                : now,
        });
        return this.chatMasterRepository.save(chatMaster);
    }


    async createConversation(conversationDto: ConversationDto) {
        console.log(conversationDto);
        try{
        const conversation = this.conversationRepository.create({
            created_at: new Date(),
            message: conversationDto.message,
            role: conversationDto.role,
            chat_master: { chat_id: conversationDto.chat_id },
        });

        const conversationSaved = await this.conversationRepository.save(conversation);


        const chatResponse:any = await new Promise((resolve,reject)=>{
            setTimeout(()=>{
                resolve({
                    message: 'what is your order id?',
                    role: 'assistant'
                });
            }, 1000);
        })

        await this.conversationRepository.save({
            message: chatResponse.message,
            role: chatResponse.role,
            created_at: new Date(),
            chat_master: { chat_id: conversationSaved.chat_id },
        });


        return chatResponse
    }
    catch(error){
        console.log(error);
    }
    }




}
