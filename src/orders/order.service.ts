import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { OrderStatus } from './enums/order-status.enum';
import { CreateOrderDto } from './dto/create-order.dto';
const crypto = require('crypto');

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(OrderStatusHistory)
    private readonly orderStatusHistoryRepository: Repository<OrderStatusHistory>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getOrdersByUser(userId: number) {
    try {
      return await this.orderRepository.find({
        where: { user: { id: userId } },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async getOrderByOrderNumber(userId: number, orderNumber: string , req) {
    try {
      // const reqUserId = req.user.userId
      // console.log(reqUserId , "eeee")
      const order = await this.orderRepository.findOne({
        where: { orderNumber, user: { id: userId } },
        relations: {
          orderItems: { product: true },
        },
      });
      if (!order) {
        throw new NotFoundException(
          `Order ${orderNumber} not found for user ${userId}`,
        );
      }
      return order;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error);
    }
  }

  async createOrder(orderArray: CreateOrderDto[] , req) {
    try {
      let finalPrice = 0
      orderArray.forEach((order)=>{
        console.log(order.price ,typeof order.price, "order")
        finalPrice = finalPrice + order.price* order.quantity
      })

      console.log(finalPrice , "Final price")

      const orderPayload = this.orderRepository.create({
        orderNumber:`ORD${crypto.randomInt(1000, 9999)}`,
        status:OrderStatus.PENDING,
        totalAmount:finalPrice.toFixed(2),
        user : {id : req.user.userId},
      })
    
      const orderRespone =await this.orderRepository.save(orderPayload)

      this.orderStatusHistoryRepository.save(this.orderStatusHistoryRepository.create({
        order:{id:orderRespone.id},
        newStatus:OrderStatus.PENDING,
      }))

      orderArray.forEach(async(order)=>{
        const product = await this.productRepository.findOne({where:{id:order.productId}})
        if(!product){
          throw new BadRequestException("this product doesnt exist")
        }
        this.orderItemRepository.save(this.orderItemRepository.create({
          order:{id: orderRespone.id},
          product:{id:product.id},
          quantity:order.quantity,
          unitPrice:product.price
        }))
      })

      return orderRespone
    } catch (error) {
      console.log(error)
      throw new BadRequestException(error)
    }
  }
}