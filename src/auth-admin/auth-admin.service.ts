import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import refreshJwtConfig from './configs/refresh-jwt.config';
import { ConfigService, ConfigType } from '@nestjs/config';
import { CreateAdminDto, SigninAdminDto } from './dto/admin.dto';
import { StringValue } from 'ms';
import { AuthJwtPayload } from './types/auth-jwtPayloads';

@Injectable()
export class AuthAdminService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
        // @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>
    ) {}

    async signup(dto: CreateAdminDto) {
        if (!dto.first_name || !dto.last_name || !dto.unique_name) {
            throw new UnauthorizedException("Отсутствует имя, фамилия или уникальное имя");
        }

        const unique_name = await this.prisma.admin.findUnique({
            where: {
                unique_name: dto.unique_name
            }
        });

        if (unique_name) {
            throw new UnauthorizedException("Это уникальное имя уже занято");
        }

        return await this.prisma.admin.create({
            data: {
                ...dto
            }
        });

        // const salt = await bcrypt.genSalt();
        // const hash = await bcrypt.hash(dto.password, salt);

        // return await this.prisma.user.create({
        //     data: {
        //         ...dto,
        //         name: name,
        //         password: hash
        //     }
        // });
    }

    async signin(dto: SigninAdminDto): Promise<{
        id: number,
        access_token: string,
        refresh_token: string,
    }> {
        if (!dto.first_name || !dto.last_name || !dto.unique_name) {
            throw new UnauthorizedException("Отсутствует имя, фамилия или уникальное имя");
        }

        const admin = await this.prisma.admin.findUnique({
            where: {
                unique_name: dto.unique_name
            }
        });

        if (!admin) {
            throw new UnauthorizedException("Админ с таким уникальным именем не существует");
        }

        // const access_token = await this.jwtService.signAsync(payload);

        const payload = { sub: admin.id, unique_name: admin.unique_name };

        const access_token = await this.jwtService.signAsync(payload, {
            expiresIn: this.configService.get('JWT_EXPIRE_IN', '1h'),
        });

        const refresh_token = await this.jwtService.signAsync(payload, {
            secret: this.configService.get('REFRESH_JWT_SECRET'),
            expiresIn: this.configService.get('REFRESH_JWT_EXPIRE_IN', '1d'),
        });

        // const refresh_token = await this.jwtService.signAsync(payload, {
        //     secret: this.configService.get<string>('REFRESH_JWT_SECRET') as any,
        //     expiresIn: this.configService.get<string>('REFRESH_JWT_EXPIRE_IN', '1d') as any,
        // });

        return {
            id: +admin.id,
            access_token,
            refresh_token,
        }
    }

    async refreshToken(refreshToken: string) {
        try {
            // Верифицируем refresh токен
            const payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.configService.get('REFRESH_JWT_SECRET'),
            });

            // Проверяем, существует ли пользователь
            const admin = await this.prisma.admin.findUnique({
                where: { id: payload.sub },
            });

            if (!admin) {
                throw new UnauthorizedException('Админ не найден');
            }

            // Генерируем новый access token
            const newAccessToken = await this.jwtService.signAsync(
                { sub: admin.id, unique_name: admin.unique_name },
                { expiresIn: this.configService.get('JWT_EXPIRE_IN', '1h') }
            );

            return {
                access_token: newAccessToken,
                id: admin.id,
            };
        } catch (error) {
            throw new UnauthorizedException('Refresh token неверный');
        }
    }

    // refreshToken(adminId: number) {
    //     const payload: AuthJwtPayload = { sub: adminId };
    //     const token = this.jwtService.sign(payload);

    //     return {
    //         id: adminId,
    //         token
    //     }
    // }
}
