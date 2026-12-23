import { Logger, Module, OnModuleInit } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { HashingService } from '../common/hashing.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStratergy } from './stratergies/jwt.stratergy';
import { RefreshToken } from './entities/refreshToken.entity';
import { AgentStratergy } from './stratergies/agent.stragergy';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, RefreshToken]),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: Number(configService.get('JWT_EXPIRES_IN') ?? 900),
                },
            }),
        }),
    ],
    providers: [AuthService, HashingService, JwtStratergy , AgentStratergy],
    controllers: [AuthController],
    exports: [TypeOrmModule, AuthService],
})
export class AuthModule implements OnModuleInit {
    private readonly logger = new Logger(AuthModule.name);

    constructor(private readonly configService: ConfigService) {}

    onModuleInit() {
        const jwtSecretSet = Boolean(this.configService.get<string>('JWT_SECRET'));
        const expiresIn = Number(this.configService.get('JWT_EXPIRES_IN') ?? 900);

        this.logger.log('AuthModule bootstrapped');
        this.logger.log(
            `JWT sign options — secret configured: ${jwtSecretSet}, expiresIn: ${expiresIn}s`,
        );
        this.logger.debug(
            'Route flow: POST /auth/register → AuthController → AuthService; POST /auth/login → sets access_token cookie',
        );
        this.logger.debug(
            'Protected routes: JwtStrategy validates cookie/header → validate() attaches user to request',
        );
    }
}