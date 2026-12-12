import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { toIntId } from '../../common/utils/int-id';

@Injectable()
export class JwtStratergy extends PassportStrategy(Strategy) {
    private readonly logger = new Logger(JwtStratergy.name);

    constructor(configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (req) => {
                    return (
                        req?.cookies?.access_token ??
                        ExtractJwt.fromAuthHeaderAsBearerToken()(req)
                    );
                },
            ]),
            ignoreExpiration: false,
            secretOrKey: configService.get('JWT_SECRET')!,
        });
        this.logger.log(
            'JWT strategy registered — reads `access_token` cookie or Authorization Bearer header',
        );
    }

    async validate(payload: { sub?: string | number; email?: string }) {
        this.logger.debug(
            `JWT validate() — subject=${payload?.sub ?? 'n/a'}, email=${payload?.email ?? 'n/a'}`,
        );
        const userId = toIntId(payload.sub);
        if (userId === undefined) {
            throw new UnauthorizedException('Invalid token subject');
        }
        return { userId };
    }
}