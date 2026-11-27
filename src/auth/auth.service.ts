import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { HashingService } from '../common/hashing.service';
import { LoginDto } from './dto/login.dto';
import { error } from 'console';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4, v7 as uuidv7 } from 'uuid';
import { RefreshToken } from './entities/refreshToken.entity';
import { CreateRefreshTokenDto } from './dto/create-refresh-token.dto';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(RefreshToken)
        private refreshTokenRepository: Repository<RefreshToken>,
        private readonly hashingService : HashingService,
        private readonly jwtService: JwtService,
        private configService: ConfigService
    ){}

    async generateAccessToken(payload){
        return await this.jwtService.signAsync(payload , {secret:this.configService.get('JWT_SECRET'), expiresIn:Number(this.configService.get('JWT_EXPIRES_IN'))})
    }

    async generateRefreshToken(payload){
        return await this.jwtService.signAsync(payload , {secret:this.configService.get('JWT_REFRESH_SECRET'), expiresIn:Number(this.configService.get('JWT_REFRESH_EXPIRES_IN'))})
    }


    async register(registerDto: RegisterDto){
        try {
            const { username, password, email , role } = registerDto;
            const hashedPassword =await this.hashingService.hashPassword(password)
            let body:RegisterDto = {username , email , password:hashedPassword , role}
            try {
                const response = this.userRepository.save(body)
                return response
            } catch (error) {
                throw new BadRequestException("Error saving in DB")
            }

        } catch (error) {
            console.log(error)
            throw new BadRequestException(error)
        }

    }

    async login(loginDto: LoginDto){
        
        let emailUSername;
        if(loginDto.username){
            emailUSername = loginDto.username
        }else if(loginDto.email){
            emailUSername = loginDto.email
        }else{
            console.log("Atleast username or email is required")
            throw new Error("Atleast username or email is required")
        }
        const password = loginDto.password;


        const user =await this.userRepository.findOne({where: [{email:emailUSername} , {username:emailUSername}]})

        console.log(user)
        if(!user){
            throw new BadRequestException("No such user exists")
        }

        const isValid = await this.hashingService.comparePassword(password , user.password)

        if(isValid){
            console.log("correct password")
            const jwtPayload = {sub:user.id}
            const jti = uuidv4()
            const refreshTokenPayload = {sub:user.id , jti}
            console.log(this.configService.get('JWT_EXPIRES_IN') ,this.configService.get('JWT_REFRESH_EXPIRES_IN') )
            const accessToken = await this.generateAccessToken(jwtPayload)
            const refreshToken = await this.generateRefreshToken(refreshTokenPayload)
            try {
                const refreshTokenPayload:CreateRefreshTokenDto = {
                    userId:user.id,
                    jti,
                    hashedRefreshToken:await this.hashingService.hashRefreshToken(refreshToken)
                }
                const response = await this.refreshTokenRepository.save(refreshTokenPayload)
            } catch (error) {
                throw new Error("Error while storing refresh token in DB")
            }
            return {
                data:"login successfull",
                accessToken,
                refreshToken
            }
        }else{
            throw new BadRequestException("Invalid Password")
        }
    }
}
