import { IsNotEmpty, IsString } from 'class-validator';

/** Client payload for rotate / refresh flows (raw JWT, not stored as-is). */
export class RefreshTokenRequestDto {
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}