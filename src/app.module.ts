import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthAdminModule } from './auth-admin/auth-admin.module';
import { AuthUserModule } from './auth-user/auth-user.module';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TestModule } from './test/test.module';
// import jwtConfig from './auth-admin/configs/jwt.config';
// import refreshJwtConfig from './auth-admin/configs/refresh-jwt.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      // load: [jwtConfig, refreshJwtConfig]
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'default-secret',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRE_IN || '1h') as any,
      }
    }),
    // JwtModule.registerAsync({
    //   global: true,
    //   imports: [ConfigModule],
    //   useFactory: async (configService: ConfigService) => {
    //     const expiresIn = configService.get<string>('JWT_EXPIRE_IN', '1h');

    //     return {
    //       secret: configService.get<string>('JWT_SECRET', 'default-secret'),
    //       signOptions: {
    //         expiresIn: expiresIn as any,
    //       },
    //     }
    //   },
    //   inject: [ConfigService]
    // }),
    PrismaModule,
    UserModule,
    AuthUserModule,
    AuthAdminModule,
    TestModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    PrismaService
  ],
})
export class AppModule {}
