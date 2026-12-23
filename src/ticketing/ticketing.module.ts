import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Ticket } from "./entities/ticket.entity";
import { TicketHistory } from "./entities/ticket_history.entity";
import { TicketingController } from "./ticketing.controller";
import { TicketingService } from "./ticketing.service";
import { OrderItem } from "../orders/entities/order-item.entity";

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Ticket,
            TicketHistory,
            OrderItem
        ])
    ],
    controllers: [TicketingController],
    providers: [TicketingService]
})
export class TicketingModule {}