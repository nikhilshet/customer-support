
import {
    BadRequestException,
    Injectable,
    NotFoundException
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";
import { DeepPartial, Repository } from "typeorm";

import { Ticket } from "./entities/ticket.entity";
import { CreateTicketEntity } from "./types/ticket.type";
import { TicketStatus } from "./enums/ticket-status.enum";
import { CreateTicketHistoryPayload, TicketHistory, TicketHistoryRole } from "./entities/ticket_history.entity";
import { Order } from "../orders/entities/order.entity";
import { OrderItem } from "../orders/entities/order-item.entity";
const crypto = require('crypto');

@Injectable()
export class TicketingService {

    constructor(
        @InjectRepository(Ticket)
        private readonly ticketRepository: Repository<Ticket>,
        @InjectRepository(TicketHistory)
        private readonly ticketHistroyRepository: Repository<TicketHistory>,
        @InjectRepository(OrderItem)
        private readonly orderItemRepo: Repository<OrderItem>
    ) {}

    async createTicketHistory(data:{id:number , updateStatus:TicketStatus , message?:string , role?:TicketHistoryRole , status?:TicketStatus}){
        let payload: CreateTicketHistoryPayload = {
            ticket:{id:data.id},
            updateStatus:data.updateStatus,
        }

        if(data.message){
            payload = {
                ...payload,
                message:data.message,
                role:data.role
            }
        }

        if(data.status){
            payload = {
                ...payload ,
                status:data.status
            }
        }


        const tickerHistoryResponse = await this.ticketHistroyRepository.save(
            this.ticketHistroyRepository.create(payload as DeepPartial<TicketHistory>)
        )

        return tickerHistoryResponse;
    }

    async checkIfTicketExists(orderNumber , category){
        const ticket = await this.ticketRepository.find(
            {where:{orderItem:{orderNumber:orderNumber} , category:category , status:TicketStatus.OPEN}}
        )
        console.log(ticket , "ticket")
        return ticket
    }

    async checkIfOrderExists(orderNumber){
        const order =await this.orderItemRepo.findOne({where:{orderNumber:orderNumber}})
        return order
    }

    // Create ticket
    async createTicket(body: any , req:any) {
        try {
        console.log(req.user.userId , "req")
        let payloadTicket:any = {
            user:{id:req.user.userId},
            ticketNumber:`TICK-${crypto.randomInt(1000, 9999)}`,
            title:body.title,
            status:TicketStatus.OPEN,
            description:body.description,
            priority:body.priority,
        }
        if(body.orderNumber){
            payloadTicket = {
                ...payloadTicket,
                orderItem : {orderNumber:body.orderNumber}
            }
        }

        const checkIfOrderExists = await this.checkIfOrderExists(body.orderNumber)
        if(!checkIfOrderExists){
            throw new BadRequestException(`Order with ${body.orderNumber} doesnt exists`)
        }

        const checkIfExists = await this.checkIfTicketExists(body.orderNumber , body.category)
        if(checkIfExists.length > 0){
            throw new BadRequestException(`Ticket with ${body.orderNumber} ${body.category} already exists`)
        }

        console.log(payloadTicket , "payload")
        const ticket:any = await this.ticketRepository.save(this.ticketRepository.create(payloadTicket));
        console.log("ticket created")
        const ticketResonse:any = await this.createTicketHistory({id:ticket.id , updateStatus:TicketStatus.CREATED})
        console.log("ticket hoistory created")

        return ticket
    } catch (error:any) {
            console.log(error)
            throw new BadRequestException(error?.response?.message)
    }

    }

    // Get all tickets
    async getAllTickets() {
        return await this.ticketRepository.find({
            relations: {
                user: true,
                orderItem: true
            },
            order: {
                createdAt: 'DESC'
            }
        });
    }

    // Get ticket by ID
    async getTicketByTicketNumber(ticketNumber: string , req) {
        try {
            const ticket = await this.ticketRepository.findOne({
                where: { ticketNumber  , user:{id:req.user.userId}},
                relations: {
                    user: true,
                    orderItem: true,
                    ticketHistory: true
                }
            });
    
            if (!ticket) {
                throw new NotFoundException('Ticket not found');
            }
    
            return ticket;
            
        } catch (error:any) {
            throw new BadRequestException(error?.response?.message)
        }
    }

    // Update ticket
    async updateTicket(ticketNumber: string, body:{id:number , updateStatus:TicketStatus , message?:string , role?:TicketHistoryRole , status?:TicketStatus}) {
        const ticket = await this.ticketRepository.findOne({
            where: { ticketNumber }
        });

        if (!ticket) {
            throw new NotFoundException('Ticket not found');
        }

        const status:TicketStatus = body.updateStatus
        // Object.assign(ticket, body);

        const updateTicket = await this.ticketRepository.update({ticketNumber} , {status})

        await this.createTicketHistory({
            id: ticket.id,
            updateStatus: body.updateStatus,
            message: body.message,
            role: body.role
        });
        return updateTicket
        // return await this.ticketRepository.save(ticket);
    }

    // Delete ticket
    async deleteTicket(id: number) {
        const ticket = await this.ticketRepository.findOne({
            where: { id }
        });

        if (!ticket) {
            throw new NotFoundException('Ticket not found');
        }

        await this.ticketRepository.remove(ticket);
    }

    async getTicketsByUserId(req){
        const userId = req.user.userId

        const tickets = this.ticketRepository.find({where:{user:{id:userId}} , relations:{orderItem:true , ticketHistory:true , user:true}})

        return tickets
    }
}
