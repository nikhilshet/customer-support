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
import { JwtOrAgentGuard } from '../auth/guards/agentOrJwt.guard';
import { OrderStatus } from './enums/order-status.enum';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @UseGuards(JwtOrAgentGuard)
  @Get()
  getOrders(
    @Req()req : Request,
    // @Query('userId', ParseIntPipe) userId: number,
    @Query('orderNumber') orderNumber?: string,
  ) {
    console.log("request came here")
    if (orderNumber) {
      console.log("request came here by ordernumber")
      return this.orderService.getOrderByOrderNumber(orderNumber , req);
    }

    return this.orderService.getOrdersByUser(req);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  createOrder(@Body() dto: CreateOrderDto[], @Req() req: Request) {
    return this.orderService.createOrder(dto, req);
  }

  @UseGuards(JwtOrAgentGuard)
  @Post('/return')
  returnOrder(@Body() returnPayload:{orderNumber:string , reason:string} , @Req() req: Request){
    console.log(returnPayload , "return payload")
    return this.orderService.returnOrder(returnPayload , req)
  }

  @UseGuards(JwtOrAgentGuard)
  @Post('/cancel')
  cancelOrder(@Body() cancelPayload:{orderNumber:string} , @Req() req: Request){
    console.log(cancelPayload , "return payload")
    return this.orderService.cancelOrder(cancelPayload , req)
  }

  @UseGuards(JwtOrAgentGuard)
  @Post('/update')
  updateOrder(@Body() updateOrder:{orderNumber:string , status:OrderStatus} , @Req() req: Request){
    console.log(updateOrder , "return payload")
    return this.orderService.updateOrder(updateOrder , req)
  }
}