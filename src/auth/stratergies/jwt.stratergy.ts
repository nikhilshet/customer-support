import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStratergy extends PassportStrategy(Strategy) {
    private readonly logger = new Logger(JwtStratergy.name);

    constructor(configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (req) => {
                    console.log('Parsed cookies:', req.cookies)
                    return req?.cookies?.access_token ?? ExtractJwt.fromAuthHeaderAsBearerToken()
                } 


            ]),
            ignoreExpiration: false,
            secretOrKey: configService.get('JWT_SECRET')!,
        });
        this.logger.log(
            'JWT strategy registered — reads `access_token` cookie or Authorization Bearer header',
        );
    }

    async validate(payload: { sub?: string; email?: string }) {
        this.logger.debug(
            `JWT validate() — subject=${payload?.sub ?? 'n/a'}, email=${payload?.email ?? 'n/a'}`,
        );
        return {
            userId: payload.sub,
        };
    }
}