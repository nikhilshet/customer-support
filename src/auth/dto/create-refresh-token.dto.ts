import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { REFRESH_TOKEN_STATUS } from '../refresh-token-status';

export class CreateRefreshTokenDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  jti!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  hashedRefreshToken!: string;

  @IsOptional()
  @IsIn(Object.values(REFRESH_TOKEN_STATUS))
  status?: (typeof REFRESH_TOKEN_STATUS)[keyof typeof REFRESH_TOKEN_STATUS];
}