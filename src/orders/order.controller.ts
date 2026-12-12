import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderService } from './order.service';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // @Get('user/:userId')
  // getOrdersByUser(@Param('userId', ParseIntPipe) userId: number) {
  //   return this.orderService.getOrdersByUser(userId);
  // }

  // @Get('number/:orderNumber')
  // getOrderByOrderNumber(
  //   @Param('orderNumber') orderNumber: string,
  //   @Query('userId', ParseIntPipe) userId: number,
  // ) {
  //   return this.orderService.getOrderByOrderNumber(userId, orderNumber);
  // }

  @Get()
  getOrders(
    @Req()req : Request,
    @Query('userId', ParseIntPipe) userId: number,
    @Query('orderNumber') orderNumber?: string,
  ) {
    console.log("request came here")
    if (orderNumber) {
      return this.orderService.getOrderByOrderNumber(userId, orderNumber , req);
    }

    return this.orderService.getOrdersByUser(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  createOrder(@Body() dto: CreateOrderDto[], @Req() req: Request) {
    return this.orderService.createOrder(dto, req);
  }
}