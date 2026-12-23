import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import { ShippingService } from "./shipping.service";
import { Request } from "express";
import { ShippingStatus } from "./entites/shipping.entity";
import { OrderStatus } from "../orders/enums/order-status.enum";

@Controller('shipping')
export class ShippingController{
    constructor(private readonly shippingService: ShippingService){
        
    }
    @Get('/:orderNumber')
    async getShippingByOrder(@Param('orderNumber') orderNumber: string , @Req() req: Request){
        return await this.shippingService.getShippingByOrder(orderNumber,req)
    }

    @Post('/update')
    async updateShipping(@Body() data:{orderNumber:string , status:OrderStatus},  @Req() req: Request){
        return await this.shippingService.updateShippingRecord(data.orderNumber , data.status)
    }
}