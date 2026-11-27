import { IsIn, IsNotEmpty } from 'class-validator';
import { REFRESH_TOKEN_STATUS } from '../refresh-token-status';

export class UpdateRefreshTokenStatusDto {
  @IsNotEmpty()
  @IsIn(Object.values(REFRESH_TOKEN_STATUS))
  status!: (typeof REFRESH_TOKEN_STATUS)[keyof typeof REFRESH_TOKEN_STATUS];
}