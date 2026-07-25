import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../../users/users.service';

function fromCookie(req: Request): string | null {
  return req?.cookies?.refreshToken ?? null;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([fromCookie, ExtractJwt.fromAuthHeaderAsBearerToken()]),
      ignoreExpiration: false,
      passReqToCallback: true,
      secretOrKey: configService.get<string>('jwt.refreshSecret')!,
    });
  }

  async validate(req: Request, payload: { sub: string }) {
    const user = await this.usersService.findById(payload.sub);
    const token = fromCookie(req) ?? req.headers.authorization?.replace('Bearer ', '');
    if (!user.refreshTokenHash || !token || !(await bcrypt.compare(token, user.refreshTokenHash))) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return user;
  }
}
