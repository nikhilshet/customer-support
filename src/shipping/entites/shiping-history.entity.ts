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
import { Shipping } from './shipping.entity';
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
  
  @Entity('shipping_history')
  export class ShippingHistory {
    @PrimaryGeneratedColumn()
    id!: number;
  
    @Column({name:'status'})
    status!: OrderStatus;

    @CreateDateColumn({name:'created_at'})
    createdAt!: Date;

    @UpdateDateColumn({name:'updated_at'})
    updatedAt!: Date;

    @ManyToOne(()=> Shipping , (shipping) => shipping.shippingHistory)
    @JoinColumn({name:'shipping_id' , referencedColumnName:'id'})
    shipping!: Shipping 
  }