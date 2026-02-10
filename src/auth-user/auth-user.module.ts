import { Module } from '@nestjs/common';
import { AuthUserService } from './auth-user.service';
import { AuthUserController } from './auth-user.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    // JwtModule.register({
    //   secret: process.env.JWT_SECRET,
    //   signOptions: {
    //     expiresIn: '1h'
    //   }
    // })
  ],
  controllers: [AuthUserController],
  providers: [
    AuthUserService,
    {
      provide: 'CONFIGURATION(refresh-jwt)',
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_REFRESH_SECRET', 'refresh-secret'),
        expiresIn: configService.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
      }),
      inject: [ConfigService],
    },
  ],
  exports: [
    AuthUserService
  ]
})
export class AuthUserModule {}
