import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Order } from "./order.entity";
import { OrderItem } from "./order-item.entity";

@Entity('order_return')
export class OrderReturn{
    @PrimaryGeneratedColumn()
    id!:number

    @Column({name:'status'})
    status!: string

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    changedAt!: Date;

    @ManyToOne(()=> OrderItem , (orderItem) => orderItem.orderReturn)
    @JoinColumn({name:'order_number' , referencedColumnName:'orderNumber'})
    orderItem!: OrderItem

    @Column({name:'reason'})
    reason!: string

}