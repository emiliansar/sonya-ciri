import { Module } from '@nestjs/common';
import { AuthUserService } from './auth-user.service';
import { AuthUserController } from './auth-user.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshJwtStrategy } from './strategies/refresh.strategy';

@Module({
  imports: [],
  controllers: [AuthUserController],
  providers: [
    AuthUserService,
    // JwtStrategy,
    // RefreshJwtStrategy
  ],
  exports: [AuthUserService]
})
export class AuthUserModule {}
