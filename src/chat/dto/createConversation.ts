import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class ConversationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  message!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  chat_id!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  role!: string;
}