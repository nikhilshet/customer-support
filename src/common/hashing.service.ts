import { Injectable } from "@nestjs/common";
import * as bcrypt from 'bcrypt';

@Injectable()
export class HashingService {
    async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, 10);
    }

    async comparePassword(password:string , hashedPassword:string): Promise<boolean>{
        return await bcrypt.compare(password, hashedPassword)
    }

    async hashRefreshToken(refreshToken:string): Promise<string> {
        return await bcrypt.hash(refreshToken , 10)
    }

    async compareRefreshTokene(refreshToken:string , hashedRefreshToken:string): Promise<boolean>{
        return await bcrypt.compare(refreshToken, hashedRefreshToken)
    }
}