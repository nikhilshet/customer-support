import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { OrderStatus } from '../enums/order-status.enum';
import { OrderItem } from './order-item.entity';

@Entity('order_status_history')
export class OrderStatusHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => OrderItem, (order) => order.statusHistory, { nullable: false })
  @JoinColumn({ name: 'order_item_id', referencedColumnName: 'id' })
  orderItem!: OrderItem;

  @Column({
    name: 'old_status',
    type: 'enum',
    enum: OrderStatus,
    nullable: true,
  })
  oldStatus!: OrderStatus | null;

  @Column({ name: 'new_status', type: 'enum', enum: OrderStatus })
  newStatus!: OrderStatus;

  @Column({ name: 'changed_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  changedAt!: Date;
}