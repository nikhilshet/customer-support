import { Injectable } from "@nestjs/common";
import { CreateChatDto } from "./dto/createChat.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatMaster } from "./entities/chat_master.entity";
import { Repository } from "typeorm";
import { Conversation } from "./entities/conversation.entity";
import { ConversationDto } from "./dto/createConversation";
import { ChatCreationException } from "../exception/chatCreationException";
@Injectable()
export class ChatService {
    constructor(
        @InjectRepository(ChatMaster)
        private chatMasterRepository: Repository<ChatMaster>,
        @InjectRepository(Conversation)
        private conversationRepository: Repository<Conversation>,
    ) {}
    createChat(createChatDto: CreateChatDto) {
        try {
            const now = new Date();
            const chatMaster = this.chatMasterRepository.create({
                // user_id: createChatDto.user_id,
                agent_id: createChatDto.agent_id,
                chat_status: "active",
                created_at: createChatDto.created_at
                    ? new Date(createChatDto.created_at)
                    : now,
                updated_at: createChatDto.updated_at
                    ? new Date(createChatDto.updated_at)
                    : now,
            });
            return this.chatMasterRepository.save(chatMaster);
        } catch (error: any) {
            throw new ChatCreationException();
        }
    }


    async createConversation(conversationDto: ConversationDto) {
      
    }




}
