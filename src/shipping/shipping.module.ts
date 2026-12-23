import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shipping } from './entites/shipping.entity';
import { ShippingHistory } from './entites/shiping-history.entity';
import { ShippingService } from './shipping.service';
import { ShippingController } from './shipping.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Shipping,
            ShippingHistory
        ]),
      ],
      controllers: [ShippingController],
      providers: [ShippingService],
      exports: [TypeOrmModule, ShippingService],
})
export class ShippingModule {}
