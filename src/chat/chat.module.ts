import { Module } from "@nestjs/common";
import { HttpClientModule } from "@nestjs/http-client";
import { ChatController } from "./chat.controller";
import { ChatService } from "./chat.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ChatMaster } from "./entities/chat_master.entity";
import { Conversation } from "./entities/conversation.entity";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from "@nestjs/config";

@Module({
    imports: [
        TypeOrmModule.forFeature([ChatMaster, Conversation]),
        HttpClientModule.register(),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: Number(configService.get('JWT_EXPIRES_IN') ?? 900),
                },
            }),
        }),
    ],
    controllers: [ChatController],
    providers: [ChatService],
    exports: [TypeOrmModule, ChatService],
})
export class ChatModule {}