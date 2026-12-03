import { Body, Controller, Get, Post } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { CreateChatDto } from "./dto/createChat.dto";
import { ConversationDto} from "./dto/createConversation";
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

    @Post('/message')
    createConversation(@Body() conversationDto: ConversationDto) {
        return this.chatService.createConversation(conversationDto);
    }

}