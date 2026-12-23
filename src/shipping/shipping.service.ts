import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Shipping } from "./entites/shipping.entity";
import { Repository } from "typeorm";
import { ShippingHistory, ShippingStatus } from "./entites/shiping-history.entity";
import { OrderStatus } from "../orders/enums/order-status.enum";

@Injectable()
export class ShippingService{
    constructor(
        @InjectRepository(Shipping)
        private readonly shippingRepo: Repository<Shipping>,
        @InjectRepository(ShippingHistory)
        private readonly shippingHistoryRepo: Repository<ShippingHistory>,
    ){}

    async getShippingByOrder(orderNumber , req){
        try {
            const shippingRes = await this.shippingRepo.findOne({where: {orderItem:{orderNumber}} , relations:{
                shippingHistory:true,
                orderItem:true
            }})
            console.log(shippingRes)
            if(!shippingRes){
                throw new BadRequestException("There is no such records")
            }
            return shippingRes
        } catch (error:any) {
            console.log(error)
            throw new BadRequestException(error?.response?.messgae)
        }
    }

    async createShippingRecord(orderNumber:string){
        try {
            
            const shippingRes = await this.shippingRepo.save(this.shippingRepo.create({orderItem:{orderNumber} , status:OrderStatus.PENDING}))
    
            await this.shippingHistoryRepo.save(this.shippingHistoryRepo.create({shipping:{id:shippingRes.id} , status:OrderStatus.PENDING}))
            return shippingRes
        } catch (error:any) {
            throw new BadRequestException(error?.response?.message)
        }
    }

    async updateShippingRecord(orderNumber:string , status:OrderStatus){
        try {

            const shipping = await this.shippingRepo.findOne({where:{orderItem:{orderNumber}}})
            if(!shipping){
                throw new BadRequestException("No such order exists")
            }
            const shippingRes = await this.shippingRepo.update({orderItem:{orderNumber}} , {status})
            await this.shippingHistoryRepo.save(this.shippingHistoryRepo.create({shipping:{id:shipping.id} , status}))
            return shippingRes
        } catch (error:any) {
            throw new BadRequestException(error?.response?.message)
        }
    }


}