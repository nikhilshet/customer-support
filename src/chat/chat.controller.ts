import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards, UseInterceptors } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { CreateChatDto } from "./dto/createChat.dto";
import { ConversationDto} from "./dto/createConversation";
import { Request } from "express";
import { AuthGuard } from "@nestjs/passport";
import { JwtAuthGuard } from "../auth/guards/jwt.guard";
@Controller('chat')
export class ChatController {
    constructor(private readonly chatService: ChatService) {}
    @Get()
    getChats() {
        return 'Hello World';
    }

    @Post('')
    createChat(@Body() createChatDto: CreateChatDto) {
        console.log("create chat")
        return this.chatService.createChat(createChatDto);
    }

    @UseGuards(JwtAuthGuard)
    // @UseInterceptors(AgentTokenInterceptor)
    @Post('/message')
    createConversation(@Body() conversationDto: ConversationDto , @Req() req: Request) {
        return this.chatService.createConversation(conversationDto , req);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/previous-active-chat')
    getLatestActivechat(@Req() req: Request){
        return this.chatService.getLatestActiveChat(req)
    }
    @UseGuards(JwtAuthGuard)
    @Get('/last-session-chat/:chatId')
    getLastSessionChats(
        @Req() req: Request,
        @Param('chatId', ParseIntPipe) chatId: number,
    ) {
        return this.chatService.getLastSessionChats(req, chatId);
    }

}