
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn
} from "typeorm";

import { TicketStatus } from "../enums/ticket-status.enum";
import { Ticket } from "./ticket.entity";

export enum TicketHistoryRole {
    CUSTOMER = 'CUSTOMER',
    AGENT = 'AGENT',
    AI = 'AI',
    SYSTEM = 'SYSTEM'
}
export type CreateTicketHistoryPayload = {
    ticket: Pick<Ticket, 'id'>;
    updateStatus: TicketStatus | null;
    message?: string | null;
    role?: TicketHistoryRole | null;
    status?: TicketStatus | null;
};

@Entity('ticket_history')
export class TicketHistory {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({
        type: 'text',
        nullable:true
    })
    message!: string;

    @Column({
        type: 'enum',
        enum: TicketHistoryRole,
        nullable:true
    })
    role!: TicketHistoryRole;

    @Column({
        type: 'enum',
        enum: TicketStatus,
        nullable: true
    })
    status!: TicketStatus | null;

    @Column({
        name:'update_status',
        type: 'enum',
        enum: TicketStatus,
    })
    updateStatus!: TicketStatus | null;


    @CreateDateColumn({
        name: 'created_at'
    })
    createdAt!: Date;

    @ManyToOne(
        () => Ticket,
        (ticket) => ticket.ticketHistory,
        {
            nullable: false,
            onDelete: 'CASCADE'
        }
    )
    @JoinColumn({
        name: 'ticket_id'
    })
    ticket!: Ticket;
}
