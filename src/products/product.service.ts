import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getProducts(id?:number){
    try {
      let response
      if(id){
        response = await this.productRepository.findOne({where:{id:id}})
      }
      else{
        response = await this.productRepository.find({})
      }
      return response
    } catch (error) {
      
    }
  }




  async addProduct(product: CreateProductDto) {
    try {
      const productPayload = await this.productRepository.save(
        this.productRepository.create({
          name: product.name,
          description: product.description ?? null,
          stockQuantity: product.stockQuantity,
          price: product.price.toFixed(2),
        }),
      );
      return productPayload;
    } catch (error) {
      throw error;
    }
  }

  async addProductBulk(productArray: CreateProductDto[]){
    try {
      productArray.forEach(async (product)=>{
        const productPayload = await this.productRepository.save(
          this.productRepository.create({
            name: product.name,
            description: product.description ?? null,
            stockQuantity: product.stockQuantity,
            price: product.price.toFixed(2),
          }),
        );
      })
    } catch (error) {
      
    }
  }

}