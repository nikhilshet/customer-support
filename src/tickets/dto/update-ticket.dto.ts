import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateTicketDto {
  @IsString()
  @IsOptional()
  @MaxLength(20)
  status?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  priority?: string;
}