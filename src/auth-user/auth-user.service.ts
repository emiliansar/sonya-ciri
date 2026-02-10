import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import refreshJwtConfig from './configs/refresh-jwt.config';
import { ConfigType } from '@nestjs/config';
import { CreateUserDto, SigninUserDto } from './dto/user.dto';
import { StringValue } from 'ms';
import { AuthJwtPayload } from './types/auth-jwtPayloads';

@Injectable()
export class AuthUserService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>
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
        const access_token = await this.jwtService.signAsync(payload);
        const refresh_token = await this.jwtService.signAsync(payload, {
            secret: this.refreshTokenConfig.secret as string,
            expiresIn: this.refreshTokenConfig.signOptions?.expiresIn as StringValue,
        });

        return {
            id: +user.id,
            access_token,
            refresh_token,
        }
    }

    refreshToken(userId: number) {
        const payload: AuthJwtPayload = { sub: userId };
        const token = this.jwtService.sign(payload);

        return {
            id: userId,
            token
        }
    }
}
