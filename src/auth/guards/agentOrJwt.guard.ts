// jwt-or-agent.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { JwtAuthGuard } from './jwt.guard';
import { AgentGuard } from './agent.guard';


@Injectable()
export class JwtOrAgentGuard implements CanActivate {
  private readonly jwtGuard = new JwtAuthGuard();
  private readonly agentGuard = new AgentGuard();

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const req = context.switchToHttp().getRequest();

    // Python always sends x-service-key; the browser never does
    const isAgent = !!req.headers['x-service-key'];
    console.log("Guard Router " , isAgent)
    return isAgent
      ? this.agentGuard.canActivate(context)
      : this.jwtGuard.canActivate(context);
  }
}