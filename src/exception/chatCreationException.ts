import { HttpException, HttpStatus } from '@nestjs/common';

export class ChatCreationException extends HttpException{
    constructor(){
        super("Chat creation failed" , HttpStatus.BAD_REQUEST)
    }
}

