import { Module } from "@nestjs/common";
import { ChatController } from "./chat.controller";
import { ChatService } from "./chat.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ChatMaster } from "./entities/chat_master.entity";
import { Conversation } from "./entities/conversation.entity";

@Module({
    imports: [
        TypeOrmModule.forFeature([ChatMaster, Conversation]),
    ],
    controllers: [ChatController],
    providers: [ChatService],
})
export class ChatModule {}