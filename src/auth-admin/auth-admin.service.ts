import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import refreshJwtConfig from './configs/refresh-jwt.config';
import { ConfigType } from '@nestjs/config';
import { CreateAdminDto, SigninAdminDto } from './dto/admin.dto';
import { StringValue } from 'ms';
import { AuthJwtPayload } from './types/auth-jwtPayloads';

@Injectable()
export class AuthAdminService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>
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

        // const isMatch = await bcrypt.compare(dto.id, user.unique_name);
        // if (!isMatch) throw new UnauthorizedException("Пароль не верный");

        const payload = { sub: admin.id, unique_name: admin.unique_name };
        const access_token = await this.jwtService.signAsync(payload);
        const refresh_token = await this.jwtService.signAsync(payload, {
            secret: this.refreshTokenConfig.secret as string,
            expiresIn: this.refreshTokenConfig.signOptions?.expiresIn as StringValue,
        });

        return {
            id: +admin.id,
            access_token,
            refresh_token,
        }
    }

    refreshToken(adminId: number) {
        const payload: AuthJwtPayload = { sub: adminId };
        const token = this.jwtService.sign(payload);

        return {
            id: adminId,
            token
        }
    }
}
