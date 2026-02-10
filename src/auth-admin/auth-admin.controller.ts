import { Body, Controller, Get, HttpCode, HttpStatus, Post, Request, UseGuards } from '@nestjs/common';
import { AuthAdminService } from './auth-admin.service';
import { CreateAdminDto, SigninAdminDto } from './dto/admin.dto';
import { AuthGuard } from './guards/jwt.guard';
import { RefreshAuthGuard } from './guards/refresh.guard';

@Controller('auth-admin')
export class AuthAdminController {
  constructor(private readonly authAdminService: AuthAdminService) {}

  @Post('signup')
  async signup(@Body() dto: CreateAdminDto) {
    return this.authAdminService.signup(dto)
  }

  @HttpCode(HttpStatus.OK)
  @Post('signin')
  async signin(@Body() dto: SigninAdminDto) {
    return this.authAdminService.signin(dto)
  }

  @UseGuards(AuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user
  }

  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  refreshToken(@Request() req) {
    return this.authAdminService.refreshToken(req.admin.id)
  }
}
