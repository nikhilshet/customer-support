
import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    ParseIntPipe,
    HttpCode,
    HttpStatus,
    UseGuards,
    Req
} from "@nestjs/common";

import { TicketingService } from "./ticketing.service";
import { JwtOrAgentGuard } from "../auth/guards/agentOrJwt.guard";
import { Request } from "express";

@Controller('ticket')
export class TicketingController {

    constructor(
        private readonly ticketingService: TicketingService
    ) {}

    // Create ticket
    @UseGuards(JwtOrAgentGuard)
    @Post()
    createTicket(@Body() body: any , @Req() req: Request) {
        return this.ticketingService.createTicket(body , req);
    }

    // Get all tickets
    @Get()
    getAllTickets() {
        return this.ticketingService.getAllTickets();
    }

    @UseGuards(JwtOrAgentGuard)
    @Get('/user')
    getTicketByUserId(@Req() req: Request){
        return this.ticketingService.getTicketsByUserId(req)
    }

    // Get ticket by ID
    @UseGuards(JwtOrAgentGuard)
    @Get(':ticketNumber')
    getTicketByTicketNumber(
        @Param('ticketNumber') ticketNumber: string,
        @Req() req: Request
    ) {
        return this.ticketingService.getTicketByTicketNumber(ticketNumber , req);
    }

    // Update ticket
    @Post('/update/:ticketNumber')
    updateTicket(
        @Param('ticketNumber') ticketNumber: string,
        @Body() body: any
    ) {
        return this.ticketingService.updateTicket(ticketNumber, body);
    }

    // Delete ticket
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteTicket(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.ticketingService.deleteTicket(id);
    }
}
