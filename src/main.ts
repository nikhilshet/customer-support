import { hostname } from 'node:os';
import { ValidationPipe } from '@nestjs/common';
import { config } from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import cookieParser from 'cookie-parser';
import { AuthService } from './auth/auth.service';
config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.use(cookieParser())
  app.useGlobalInterceptors(new ResponseInterceptor())
  const corsOrigins = process.env.CORS_ORIGINS?.split(',').map((o) => o.trim()) ?? [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ];
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const port = parseInt(process.env.PORT ?? '3000', 10);
  const host = process.env.HOST ?? '0.0.0.0';
  console.log('######## NEW DEPLOYMENT VERSION 2 ########');
  console.log('PORT:', process.env.PORT);
  console.log('HOST:', process.env.HOST);
  console.log('RAILWAY ENV:', process.env.RAILWAY_ENVIRONMENT_NAME);
  await app.listen(port, host);

  const env = process.env.NODE_ENV ?? 'development';
  const renderUrl = process.env.RENDER_EXTERNAL_URL;
  const renderService = process.env.RENDER_SERVICE_NAME;

  console.log(
    `[Bootstrap] Customer Support API — env=${env}, bind=${host}:${port}`,
  );
  if (renderUrl) {
    console.log(`[Bootstrap] Render URL: ${renderUrl}`);
    if (renderService) {
      console.log(`[Bootstrap] Render service: ${renderService}`);
    }
  } else {
    console.log(`[Bootstrap] Local API: http://localhost:${port}`);
    console.log(`[Bootstrap] Host machine: http://${hostname()}:${port}`);
  }
}
bootstrap();