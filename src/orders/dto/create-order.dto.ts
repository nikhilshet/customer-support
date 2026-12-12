import { Type } from 'class-transformer';
import { IsArray, IsInt, IsNumber, Min } from 'class-validator';

export class CreateOrderDto {

  @Type(() => Number)
  @IsInt()
  @Min(1)
  productId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  price!: number;
}