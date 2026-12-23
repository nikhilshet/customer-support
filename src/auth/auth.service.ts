import {
    BadRequestException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { HashingService } from '../common/hashing.service';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import { RefreshToken } from './entities/refreshToken.entity';
import { REFRESH_TOKEN_STATUS } from './refresh-token-status';
import { toIntId } from '../common/utils/int-id';

export type PublicUser = {
    id: number;
    username: string;
    email: string;
    role: string;
};

export type AuthTokensResponse = {
    accessToken: string;
    refreshToken: string;
};

export type LoginResponse = {
    accessToken:string;
    refreshToken:string;
    data:PublicUser
}

export type SessionResponse = {
    data:PublicUser;
    message:string;
    status:boolean
}

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(RefreshToken)
        private refreshTokenRepository: Repository<RefreshToken>,
        private readonly hashingService: HashingService,
        private readonly jwtService: JwtService,
        private configService: ConfigService,
    ) {}

    async generateAccessToken(payload: { sub: number }) {
        return await this.jwtService.signAsync(payload, {
            secret: this.configService.get('JWT_SECRET'),
            expiresIn: Number(this.configService.get('JWT_EXPIRES_IN')),
        });
    }

    async generateRefreshToken(payload: { sub: number; jti: string }) {
        return await this.jwtService.signAsync(payload, {
            secret: this.configService.get('JWT_REFRESH_SECRET'),
            expiresIn: Number(this.configService.get('JWT_REFRESH_EXPIRES_IN')),
        });
    }

    private async persistRefreshToken(
        userId: number,
        refreshToken: string,
        jti: string,
    ) {
        await this.refreshTokenRepository.save(
            this.refreshTokenRepository.create({
                jti,
                hashedRefreshToken:
                    await this.hashingService.hashRefreshToken(refreshToken),
                status: REFRESH_TOKEN_STATUS.ACTIVE,
                user: { id: userId },
            }),
        );
    }

    private toPublicUser(user: User): PublicUser {
        return {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        };
    }

    private async issueTokenPair(userId: number): Promise<AuthTokensResponse> {
        const jti = uuidv4();
        const accessToken = await this.generateAccessToken({ sub: userId });
        const refreshToken = await this.generateRefreshToken({ sub: userId, jti });
        await this.persistRefreshToken(userId, refreshToken, jti);
        return {
            accessToken,
            refreshToken,
        };
    }

    async register(registerDto: RegisterDto) {
        try {
            const { username, password, email, role } = registerDto;
            const hashedPassword = await this.hashingService.hashPassword(password);
            const body: RegisterDto = {
                username,
                email,
                password: hashedPassword,
                role,
            };
            try {
                return await this.userRepository.save(body);
            } catch(error) {
                console.log(error)
                throw new BadRequestException('Error saving in DB');
            }
        } catch (error) {
            throw new BadRequestException(error);
        }
    }

    async login(loginDto: LoginDto): Promise<LoginResponse> {
        let emailUSername: string;
        if (loginDto.username) {
            emailUSername = loginDto.username;
        } else if (loginDto.email) {
            emailUSername = loginDto.email;
        } else {
            throw new BadRequestException(
                'At least username or email is required',
            );
        }
        const password = loginDto.password;

        const user = await this.userRepository.findOne({
            where: [{ email: emailUSername }, { username: emailUSername }],
        });

        if (!user) {
            throw new BadRequestException('No such user exists');
        }

        const isValid = await this.hashingService.comparePassword(
            password,
            user.password,
        );

        if (!isValid) {
            throw new BadRequestException('Invalid Password');
        }

        const tokens = await this.issueTokenPair(user.id);
        return {
            ...tokens,
            data: this.toPublicUser(user),
        };
    }

    async refresh(refreshToken: string | undefined): Promise<AuthTokensResponse> {
        if (!refreshToken) {
            throw new UnauthorizedException('Refresh token missing');
        }

        let payload: { sub: number; jti: string };
        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
        } catch {
            throw new UnauthorizedException('Invalid or expired refresh token');
        }

        const stored = await this.refreshTokenRepository.findOne({
            where: {
                jti: payload.jti,
                status: REFRESH_TOKEN_STATUS.ACTIVE,
            },
            relations: { user: true },
        });

        if (!stored) {
            throw new UnauthorizedException('Refresh token revoked or unknown');
        }

        const hashMatches = await this.hashingService.compareRefreshTokene(
            refreshToken,
            stored.hashedRefreshToken,
        );

        if (!hashMatches) {
            await this.refreshTokenRepository.update(
                { id: stored.id },
                { status: REFRESH_TOKEN_STATUS.REVOKED },
            );
            throw new UnauthorizedException('Refresh token mismatch');
        }

        const userId =
            stored.user?.id ?? toIntId(payload.sub);
        if (userId === undefined) {
            throw new UnauthorizedException('Invalid refresh token subject');
        }
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        await this.refreshTokenRepository.update(
            { id: stored.id },
            { status: REFRESH_TOKEN_STATUS.REVOKED },
        );

        const tokens = await this.issueTokenPair(user.id);
        return tokens;
    }

    async logout(refreshToken: string | undefined): Promise<{ data: string }> {
        if (refreshToken) {
            try {
                const payload = await this.jwtService.verifyAsync(refreshToken, {
                    secret: this.configService.get('JWT_REFRESH_SECRET'),
                });
                await this.refreshTokenRepository.update(
                    { jti: payload.jti, status: REFRESH_TOKEN_STATUS.ACTIVE },
                    { status: REFRESH_TOKEN_STATUS.REVOKED },
                );
            } catch {
                // Cookie may be expired; still clear client cookies
            }
        }
        return { data: 'logged out' };
    }

    async session(access_token: string | undefined): Promise<SessionResponse> {
        if (!access_token) {
            throw new UnauthorizedException('No access token');
        }
        const payload = await this.jwtService.verifyAsync(access_token, {
            secret: this.configService.get('JWT_SECRET'),
        });
        const userId = toIntId(payload.sub);
        if (userId === undefined) {
            throw new UnauthorizedException('Invalid token subject');
        }
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new UnauthorizedException('User not found');
        }
        return {
            message: 'Session valid',
            data: this.toPublicUser(user),
            status: true,
        };
    }
}