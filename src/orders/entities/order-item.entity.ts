import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { Product } from '../../products/entities/product.entity';
import { OrderReturn } from './order-return.entity';
import { OrderStatus } from '../enums/order-status.enum';
import { OrderStatusHistory } from './order-status-history.entity';
import { Ticket } from '../../ticketing/entities/ticket.entity';
import { Shipping } from '../../shipping/entites/shipping.entity';

@Entity('order_items')
@Index('idx_order_items_order_id', ['order'])
@Index('idx_order_items_product_id', ['product'])
export class OrderItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'order_number', unique: true })
  orderNumber!: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status!: OrderStatus;

  @ManyToOne(() => Order, (order) => order.orderItems, { nullable: false })
  @JoinColumn({ name: 'order_id', referencedColumnName: 'id' })
  order!: Order;

  @ManyToOne(() => Product, (product) => product.orderItems, { nullable: false })
  @JoinColumn({ name: 'product_id', referencedColumnName: 'id' })
  product!: Product;

  @Column({ type: 'integer' })
  quantity!: number;

  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2 })
  unitPrice!: string;

  @CreateDateColumn({name:'created_at'})
  createdAt!: Date;

  @UpdateDateColumn({name:'updated_at'})
  updatedAt!: Date;
  // @OneToMany(() => OrderReturn, (orderReturn)=> orderReturn.order)
  // orderReturn!: OrderReturn[];

  @OneToMany(() => OrderStatusHistory, (history) => history.orderItem)
  statusHistory!: OrderStatusHistory[];

  @OneToMany(()=> Ticket , (ticket) => ticket.orderItem)
  ticket!: Ticket[]

  @OneToMany(() => OrderReturn , (orderReturn) => orderReturn.orderItem)
  orderReturn!: OrderReturn[]

  @OneToMany(() => Shipping , (shipping) => shipping.orderItem)
  shiping!: Shipping[]
}