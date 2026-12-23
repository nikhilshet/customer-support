
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";

import { User } from "../../users/entities/user.entity";
import { OrderItem } from "../../orders/entities/order-item.entity";
import { TicketStatus } from "../enums/ticket-status.enum";
import { TicketHistory } from "./ticket_history.entity";
import { TicketCategory } from "../enums/tickerCategory.enum";

@Entity('ticket')
export class Ticket {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({
        name: 'ticket_number',
        unique: true,
        length: 30
    })
    ticketNumber!: string;

    @Column({
        type: 'int',
        default: 3
    })
    priority!: number;

    @Column({
        type: 'enum',
        enum: TicketStatus,
        default: TicketStatus.OPEN
    })
    status!: TicketStatus;

    @Column({
        type: 'varchar',
        length: 255
    })
    title!: string;

    @Column({
        type: 'text'
    })
    description!: string;

    @Column({
        name:'category',
        type :'enum',
        enum:TicketCategory,
        default:TicketCategory.OTHER
    })
    category!: TicketCategory

    @Column({
        name: 'agent_id',
        type: 'int',
        nullable: true
    })
    agentId!: number | null;

    @Column({
        name: 'resolved_by_ai',
        default: false
    })
    resolvedByAi!: boolean;

    @Column({
        type: 'text',
        nullable: true
    })
    resolution!: string | null;

    @Column({
        name: 'resolved_at',
        type: 'timestamp',
        nullable: true
    })
    resolvedAt!: Date | null;

    @CreateDateColumn({
        name: 'created_at'
    })
    createdAt!: Date;

    @UpdateDateColumn({
        name: 'updated_at'
    })
    updatedAt!: Date;

    // Ticket conversation and activity history
    @OneToMany(
        () => TicketHistory,
        (history) => history.ticket
    )
    ticketHistory!: TicketHistory[];

    // Ticket belongs to a customer
    @ManyToOne(
        () => User,
        (user) => user.ticket,
        { nullable: false }
    )
    @JoinColumn({ name: 'user_id' })
    user!: User;

    // Ticket can optionally be associated with an order item
    @ManyToOne(
        () => OrderItem,
        (orderItem) => orderItem.ticket,
        { nullable: true },
    )
    @JoinColumn({ name: 'order_number' , referencedColumnName: 'orderNumber'})
    orderItem!: OrderItem | null;
}
