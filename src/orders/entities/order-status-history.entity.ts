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

@Entity('order_status_history')
@Index('idx_order_status_history_order_id', ['order'])
export class OrderStatusHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Order, (order) => order.statusHistory, { nullable: false })
  @JoinColumn({ name: 'order_id', referencedColumnName: 'id' })
  order!: Order;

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