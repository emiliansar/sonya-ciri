import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import refreshJwtConfig from './configs/refresh-jwt.config';
import { ConfigService, ConfigType } from '@nestjs/config';
import { CreateUserDto, SigninUserDto } from './dto/user.dto';
import { StringValue } from 'ms';
import { AuthJwtPayload } from './types/auth-jwtPayloads';

@Injectable()
export class AuthUserService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
        // @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>
    ) {}

    async signup(dto: CreateUserDto) {
        if (!dto.first_name || !dto.last_name || !dto.unique_name) {
            throw new UnauthorizedException("Отсутствует имя, фамилия или уникальное имя");
        }

        const unique_name = await this.prisma.user.findUnique({
            where: {
                unique_name: dto.unique_name
            }
        });

        if (unique_name) {
            throw new UnauthorizedException("Это уникальное имя уже занято");
        }

        return await this.prisma.user.create({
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

    async signin(dto: SigninUserDto): Promise<{
        id: number,
        access_token: string,
        refresh_token: string,
    }> {
        if (!dto.first_name || !dto.last_name || !dto.unique_name) {
            throw new UnauthorizedException("Отсутствует имя, фамилия или уникальное имя");
        }

        const user = await this.prisma.user.findUnique({
            where: {
                unique_name: dto.unique_name
            }
        });

        if (!user) {
            throw new UnauthorizedException("Пользователя с таким уникальным именем не существует");
        }

        // const isMatch = await bcrypt.compare(dto.id, user.unique_name);
        // if (!isMatch) throw new UnauthorizedException("Пароль не верный");

        const payload = { sub: user.id, unique_name: user.unique_name };

        const access_token = await this.jwtService.signAsync(payload, {
            expiresIn: this.configService.get('JWT_EXPIRE_IN', '1h'),
        });

        const refresh_token = await this.jwtService.signAsync(payload, {
            secret: this.configService.get('REFRESH_JWT_SECRET'),
            expiresIn: this.configService.get('REFRESH_JWT_EXPIRE_IN', '1d'),
        });

        // const access_token = await this.jwtService.signAsync(payload);
        // const refresh_token = await this.jwtService.signAsync(payload, {
        //     secret: this.configService.get('REFRESH_JWT_SECRET'),
        //     expiresIn: this.configService.get('REFRESH_JWT_EXPIRE_IN', '1d'),
        // });
        // const refresh_token = await this.jwtService.signAsync(payload, {
        //     secret: this.refreshTokenConfig.secret as string,
        //     expiresIn: this.refreshTokenConfig.signOptions?.expiresIn as StringValue,
        // });

        return {
            id: +user.id,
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
            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
            });

            if (!user) {
                throw new UnauthorizedException('Пользователь не найден');
            }

            // Генерируем новый access token
            const newAccessToken = await this.jwtService.signAsync(
                { sub: user.id, unique_name: user.unique_name },
                { expiresIn: this.configService.get('JWT_EXPIRE_IN', '1h') }
            );

            return {
                access_token: newAccessToken,
                id: user.id,
            };
        } catch (error) {
            throw new UnauthorizedException('Refresh token неверный');
        }
    }

    // refreshToken(userId: number) {
    //     const payload: AuthJwtPayload = { sub: userId };
    //     const token = this.jwtService.sign(payload);

    //     return {
    //         id: userId,
    //         token
    //     }
    // }
}
