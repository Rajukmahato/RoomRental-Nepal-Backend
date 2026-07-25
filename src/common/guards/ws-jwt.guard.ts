import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const client = context.switchToWs().getClient<Socket>();
    const token = client.handshake.auth?.token as string | undefined;
    if (!token) throw new UnauthorizedException('Missing auth token');

    try {
      const payload = this.jwtService.verify(token, { secret: this.configService.get<string>('jwt.accessSecret') });
      client.data.userId = payload.sub;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid auth token');
    }
  }
}
