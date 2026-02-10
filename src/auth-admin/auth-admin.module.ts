import { Module } from '@nestjs/common';
import { AuthAdminService } from './auth-admin.service';
import { AuthAdminController } from './auth-admin.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshJwtStrategy } from './strategies/refresh.strategy';

@Module({
  imports: [],
  controllers: [AuthAdminController],
  providers: [
    AuthAdminService,
    // JwtStrategy,
    // RefreshJwtStrategy
  ],
  exports: [AuthAdminService]
})
export class AuthAdminModule {}
