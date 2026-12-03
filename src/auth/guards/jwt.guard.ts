import { BadRequestException, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { STATUS_CODES } from "http";

export class JwtAuthGuard extends AuthGuard('jwt'){
    handleRequest<TUser = any>(err: any, user: any, info: any, context: ExecutionContext, status?: any): TUser {
        if(info?.message === 'jwt must be a string'){
            throw new BadRequestException("No access token")
        }
        if(info?.message === 'jwt expired'){
            throw new UnauthorizedException("Jwt token is expired")
        }
        if (err || !user) {
            throw err ?? new UnauthorizedException(info?.message ?? 'Unauthorized');
        }
        console.log(err , info , "JWT AUTH GUARD")
        return user
    }
}