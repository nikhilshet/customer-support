import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CookieOptions, Request, Response } from 'express';
import { AuthTokensResponse } from './auth.service';
import { JwtAuthGuard } from './guards/jwt.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    private accessCookieMaxAge(): number {
        return Number(process.env.JWT_EXPIRES_IN ?? 900) * 1000;
    }

    private refreshCookieMaxAge(): number {
        return Number(process.env.JWT_REFRESH_EXPIRES_IN ?? 604_800) * 1000;
    }

    private baseCookieOptions(): Omit<CookieOptions, 'maxAge'> {
        return {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        };
    }

    private setAuthCookies(res: Response, tokens: AuthTokensResponse) {
        res.cookie('access_token', tokens.accessToken, {
            ...this.baseCookieOptions(),
            // maxAge: this.accessCookieMaxAge(),
        });
        res.cookie('refresh_token', tokens.refreshToken, {
            ...this.baseCookieOptions(),
            // maxAge: this.refreshCookieMaxAge(),
        });
    }

    private clearAuthCookies(res: Response) {
        const opts = this.baseCookieOptions();
        res.clearCookie('access_token', opts);
        res.clearCookie('refresh_token', opts);
    }

    @Post('register')
    register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    @Post('login')
    async login(
        @Body() loginDto: LoginDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const response = await this.authService.login(loginDto);
        this.setAuthCookies(res, response);
        return response;
    }

    @Post('refresh')
    async refresh(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const response = await this.authService.refresh(req.cookies?.refresh_token);
        this.setAuthCookies(res, response);
        return response;
    }

    @Post('logout')
    async logout(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const response = await this.authService.logout(req.cookies?.refresh_token);
        this.clearAuthCookies(res);
        return response;
    }

    @UseGuards(JwtAuthGuard)
    @Post('session')
    async session(
        @Req() req: Request){
        const response = await this.authService.session(req.cookies?.access_token)
        console.log(response)
        return response
    }
}