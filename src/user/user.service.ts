import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { PatchUserDto } from './dto/user.dto';

@Injectable()
export class UserService {
    constructor(
        private readonly prismaService: PrismaService
    ) {}

    async getProfile(userId: number) {
        return this.prismaService.user.findUnique({
            where: {
                id: userId
            }
        });
    }

    async patchProfile(dto: PatchUserDto) {
        const user = await this.prismaService.user.findUnique({
            where: {
                id: dto.id
            }
        });

        if (!user) {
            throw new BadRequestException("Пользователь не найден")
        }

        return this.prismaService.user.update({
            where: {
                id: dto.id
            },
            data: {
                unique_name: dto.unique_name,
                first_name: dto.first_name,
                last_name: dto.last_name
            }
        });
    }

    async deleteProfile(userId: number) {
        const user = await this.prismaService.user.findUnique({
            where: {
                id: userId
            }
        });

        if (!user) {
            throw new BadRequestException("Пользователь не найден")
        }

        return this.prismaService.user.delete({
            where: {
                id: userId
            }
        });
    }
}
