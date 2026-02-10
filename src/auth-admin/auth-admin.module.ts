import { Module } from '@nestjs/common';
import { AuthAdminService } from './auth-admin.service';
import { AuthAdminController } from './auth-admin.controller';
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
  controllers: [AuthAdminController],
  providers: [
    AuthAdminService,
    // {
    //   provide: 'CONFIGURATION(refresh-jwt)',
    //   useValue: {
    //     secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
    //     expiresIn: '7d',
    //   },
    // },
    {
      provide: 'CONFIGURATION(refresh-jwt)', // Другой токен для админа если нужно
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_ADMIN_REFRESH_SECRET', 'admin-refresh-secret'),
        expiresIn: configService.get<string>('JWT_ADMIN_REFRESH_EXPIRATION', '1d'),
      }),
      inject: [ConfigService],
    },
  ],
  exports: [
    AuthAdminService
  ]
})
export class AuthAdminModule {}
