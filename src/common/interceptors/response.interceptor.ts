import {
    CallHandler,
    ExecutionContext,
    Injectable,
    Logger,
    NestInterceptor,
} from '@nestjs/common';
import { map, Observable, tap } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
    private readonly logger = new Logger(ResponseInterceptor.name);

    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<unknown> {
        const http = context.switchToHttp();
        const request = http.getRequest<Request & { method?: string; url?: string }>();
        const method = request.method ?? '?';
        const url = request.url ?? '?';
        const handler = context.getClass().name;
        const action = context.getHandler().name;

        this.logger.log(`Request entered — ${method} ${url} → ${handler}.${action}`);
        // console.log('x-service-key present:', !!request.headers['x-service-key']);
        // console.log('authorization present:', !!request.headers['authorization']);
        // console.log('x-agent-token present:', !!request.headers['x-agent-token']);
        const started = Date.now();

        return next.handle().pipe(
            tap({
                error: (err) =>
                    this.logger.warn(
                        `Request failed — ${method} ${url} (${Date.now() - started}ms): ${err?.message ?? err}`,
                    ),
            }),
            map((data) => {
                this.logger.log(
                    `Response wrapped — ${method} ${url} (${Date.now() - started}ms)`,
                );
                return {
                    success: true,
                    data,
                    message: 'request successfulls',
                };
            }),
        );
    }
}