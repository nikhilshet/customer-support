import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class ConversationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  userMessage!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  chatId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  role!: string;
}