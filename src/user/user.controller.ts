import { Controller, Get, Patch, Request, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from 'src/auth-user/guards/jwt.guard';
import { PatchUserDto } from './dto/user.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(AuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    return this.userService.getProfile(req.user.id);
  }

  @UseGuards(AuthGuard)
  @Patch('patch')
  async patchProfile(dto: PatchUserDto) {
    return this.userService.patchProfile(dto);
  }

  @UseGuards(AuthGuard)
  @Patch('delete')
  async deleteProfile(@Request() req) {
    return this.userService.deleteProfile(req.user.id);
  }
}
