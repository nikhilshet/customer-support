import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service';
import { AuthGuard } from '@nestjs/passport';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CreateProductDto } from './dto/create-product.dto';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get('')
  getProductById(@Query('id') id:number){
    console.log("By ID called " , id)
    return this.productService.getProducts(id)
  }

  @Post('')
  addProduct(@Body() product:CreateProductDto){
    return this.productService.addProduct(product)
  }

  @Post('/bulk')
  addProductBulk(@Body() productArray:CreateProductDto[]){
    return this.productService.addProductBulk(productArray)
  }

}