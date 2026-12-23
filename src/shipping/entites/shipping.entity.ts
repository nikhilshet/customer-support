// src/shipping/entities/shipping.entity.ts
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
  import { Order } from '../../orders/entities/order.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';
import { ShippingHistory } from './shiping-history.entity';
import { OrderStatus } from '../../orders/enums/order-status.enum';
  
  export enum ShippingStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    SHIPPED = 'shipped',
    IN_TRANSIT = 'in_transit',
    OUT_FOR_DELIVERY = 'out_for_delivery',
    DELIVERED = 'delivered',
    FAILED = 'failed',
    RETURNED = 'returned',
  }
  
  @Entity('shipping')
  export class Shipping {
    @PrimaryGeneratedColumn()
    id!: number;
  
    @Column({name:'status'})
    status!: OrderStatus;

    @CreateDateColumn({name:'created_at'})
    createdAt!: Date;

    @UpdateDateColumn({name:'updated_at'})
    updatedAt!: Date;

    @ManyToOne(()=> OrderItem , (orderItem) => orderItem.shiping)
    @JoinColumn({name:'order_number' , referencedColumnName:'orderNumber'})
    orderItem!: OrderItem

    @OneToMany(() => ShippingHistory , (shippingHistory) => shippingHistory.shipping)
    shippingHistory!: ShippingHistory[]
  }