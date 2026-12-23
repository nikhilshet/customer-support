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
import { OrderReturn } from './entities/order-return.entity';
import { Shipping } from '../shipping/entites/shipping.entity';
import { ShippingHistory, ShippingStatus } from '../shipping/entites/shiping-history.entity';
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
    @InjectRepository(OrderReturn)
    private readonly orderReturn : Repository<OrderReturn>,
    @InjectRepository(Shipping)
    private readonly shippingRepo: Repository<Shipping>,
    @InjectRepository(ShippingHistory)
    private readonly shippingHistoryRepo: Repository<ShippingHistory>,
  ) {}
  
  async createShippingRecord(order_number:string ,){
    try {
        const shippingRes = await this.shippingRepo.save(this.shippingRepo.create({orderItem:{orderNumber:order_number} , status:OrderStatus.PENDING}))
        await this.shippingHistoryRepo.save(this.shippingHistoryRepo.create({shipping:{id:shippingRes.id} , status:OrderStatus.PENDING}))
        return shippingRes
    } catch (error:any) {
      console.log(error)
        throw new BadRequestException(error?.response?.message)
    }
}

async updateShippingRecord(order_number:string , status:OrderStatus){
    try {

        const shipping = await this.shippingRepo.findOne({where:{orderItem:{orderNumber:order_number}}})
        if(!shipping){
            throw new BadRequestException("No such order exists")
        }
        const shippingRes = await this.shippingRepo.update({orderItem:{orderNumber:order_number}} , {status})
        await this.shippingHistoryRepo.save(this.shippingHistoryRepo.create({shipping:{id:shipping.id} , status}))
        return shippingRes
    } catch (error:any) {
        throw new BadRequestException(error?.response?.message)
    }
}

  async checkIfOrderExistsForUser(orderNumber , userId){
    const order = await this.orderItemRepository.findOne({
      where: { orderNumber, 
        order :{
          user: { id: userId } 
        }
        },
      relations: {
        product:true,
        order:true,
        shiping:true
      },
    });
    if (!order) {
      throw new NotFoundException(
        `Order ${orderNumber} not found for user ${userId}`,
      );
    }
    return order
  }

  async getOrdersByUser(req) {
    try {
      const userId = req.user.userId
      return await this.orderRepository.find({
        where: { user: { id: userId } },
        relations:{
          orderItems : { product: true , shiping:true },
        },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async getOrderByOrderNumber(orderNumber: string , req) {
    try {
      const reqUserId = req.user.userId
      // console.log(reqUserId , "eeee")
      const order = await this.checkIfOrderExistsForUser(orderNumber , reqUserId)
      if(!order){
        throw new BadRequestException("No such order exists")
      }
      return order
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error);
    }
  }

  async updateOrder(updatePayload , req){
    try {
      const userId = req.user.userId
      const order = await this.checkIfOrderExistsForUser(updatePayload.orderNumber,userId )
      if(!order){
        throw new BadRequestException("No such order exists")
      }
      this.updateFunction(order.id , updatePayload.status)
      this.updateShippingRecord(updatePayload.orderNumber , updatePayload.status)
    } catch (error:any) {
      throw new BadRequestException(error?.response?.message)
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
        // orderNumber:`ORD-M${crypto.randomInt(1000, 9999)}`,
        // status:OrderStatus.PENDING,
        totalAmount:finalPrice.toFixed(2),
        user : {id : req.user.userId},
      })
    
      const orderRespone =await this.orderRepository.save(orderPayload)

      orderArray.forEach(async(order)=>{
        const product = await this.productRepository.findOne({where:{id:order.productId}})
        if(!product){
          throw new BadRequestException("this product doesnt exist")
        }
        const orderItem = await this.orderItemRepository.save(this.orderItemRepository.create({
          orderNumber:`ORD-${crypto.randomInt(1000, 9999)}`,
          status:OrderStatus.PENDING,
          order:{id: orderRespone.id},
          product:{id:product.id},
          quantity:order.quantity,
          unitPrice:product.price
        }))

        await this.orderStatusHistoryRepository.save(this.orderStatusHistoryRepository.create({
          orderItem:{id:orderItem.id},
          newStatus:OrderStatus.PENDING,
        }))
        console.log("entering shipping details for " , orderItem.orderNumber)
        await this.createShippingRecord(orderItem.orderNumber)
      })

      return orderRespone
    } catch (error) {
      console.log(error)
      throw new BadRequestException(error)
    }
  }

  async returnOrder(returnPayload:{orderNumber:string , reason:string} , req){
    console.log("in service " , returnPayload)
    const orderNumber = returnPayload.orderNumber
    try {
      const userId = req.user.userId
      const order = await this.checkIfOrderExistsForUser(orderNumber , userId)

      if(order.status != OrderStatus.DELIVERED){
        throw new BadRequestException(`The order ${orderNumber} is not is Delivered state`)
      }

      console.log(order , "order")
  
      this.orderReturn.save(this.orderReturn.create({
        status:OrderStatus.RETURN_PENDING,
        orderItem:{orderNumber:order.orderNumber},
        reason:returnPayload.reason
      }))

      return this.updateFunction(order.id , OrderStatus.RETURN_PENDING)
      
    } catch (error:any) {
      console.log(error , "error from server")
      console.log(error?.response?.message)
      throw new BadRequestException(error?.response?.message)
    }


  }

  async updateFunction(orderId , status){
    console.log("coming in updateOrder")
    try {
      const updateOrder = this.orderItemRepository.update({id:orderId}, {status:status})
      const updateHistory = this.orderStatusHistoryRepository.save(this.orderStatusHistoryRepository.create({
        orderItem:{id:orderId},
        newStatus:status,
      }))
      return updateOrder
    } catch (error) {
      
    }
  }

  async cancelOrder(cancelPayload , req){
    try {
      const userId = req.user.userId
      const orderNumber = cancelPayload.orderNumber
      const order = await this.checkIfOrderExistsForUser(orderNumber , userId)

      if(order.status != OrderStatus.PENDING){
        throw new BadRequestException(`The order ${orderNumber} must be in Pending state this order is already ${order.status}`)
      }

      return this.updateFunction(order.id , OrderStatus.CANCELLED)


    } catch (error:any) {
      throw new BadRequestException(error?.response?.message)
    }
  }
}