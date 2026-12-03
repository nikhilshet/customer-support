import { Injectable } from "@nestjs/common";
import { CreateChatDto } from "./dto/createChat.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatMaster } from "./entities/chat_master.entity";
import { Repository } from "typeorm";
import { Conversation } from "./entities/conversation.entity";
import { ConversationDto } from "./dto/createConversation";
import { ChatCreationException } from "../exception/chatCreationException";
import { HttpClient } from "@nestjs/http-client";
@Injectable()
export class ChatService {
    constructor(
        @InjectRepository(ChatMaster)
        private chatMasterRepository: Repository<ChatMaster>,
        @InjectRepository(Conversation)
        private conversationRepository: Repository<Conversation>,
        private readonly httpClient: HttpClient,
    ) {}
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


    async createConversation(conversationDto: ConversationDto) {
        const payload = {
            query: conversationDto.message,
            history: [] as unknown[],
        };
        const url =
            process.env.CHAT_AI_URL ?? 'http://127.0.0.1:8000/chat/';
        const response = await this.httpClient.post<unknown>(url, {
            json: payload,
        });
        return response.data;
    }




}
