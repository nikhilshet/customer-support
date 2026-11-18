import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from './order.entity';
import { ORDER_STATUS } from './order-status';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  getOrders(): Promise<Order[]> {
    return this.orderRepository.find({ order: { id: 'ASC' } });
  }

  async getOrderById(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    const product = await this.productRepository.findOne({
      where: { id: dto.productId },
    });
    if (!product) {
      throw new NotFoundException(`Product ${dto.productId} not found`);
    }

    const unitPrice = Number(product.price);
    const totalPrice = Number((unitPrice * dto.quantity).toFixed(2));

    const order = this.orderRepository.create({
      customerId: dto.customerId,
      productId: product.id,
      quantity: dto.quantity,
      price: totalPrice,
      status: ORDER_STATUS.PENDING,
      productName: product.name,
    });

    return this.orderRepository.save(order);
  }

  async cancelOrder(id: number): Promise<Order> {
    const order = await this.getOrderById(id);

    const nonCancellable = [
      ORDER_STATUS.CANCELLED,
      ORDER_STATUS.DELIVERED,
      ORDER_STATUS.RETURNED,
      ORDER_STATUS.SHIPPED,
    ];
    if (nonCancellable.includes(order.status as (typeof nonCancellable)[number])) {
      throw new BadRequestException(
        `Order cannot be cancelled in status "${order.status}"`,
      );
    }

    order.status = ORDER_STATUS.CANCELLED;
    return this.orderRepository.save(order);
  }

  async returnOrder(id: number): Promise<Order> {
    const order = await this.getOrderById(id);

    const returnable = [ORDER_STATUS.DELIVERED, ORDER_STATUS.SHIPPED];
    if (!returnable.includes(order.status as (typeof returnable)[number])) {
      throw new BadRequestException(
        `Order can only be returned when delivered or shipped (current: "${order.status}")`,
      );
    }

    order.status = ORDER_STATUS.RETURNED;
    return this.orderRepository.save(order);
  }
}