import { Body, Controller, Get, HttpCode, HttpStatus, Post, Request, UseGuards } from '@nestjs/common';
import { AuthUserService } from './auth-user.service';
import { CreateUserDto, SigninUserDto } from './dto/user.dto';
import { AuthGuard } from './guards/jwt.guard';
import { RefreshAuthGuard } from './guards/refresh.guard';

@Controller('auth-user')
export class AuthUserController {
  constructor(private readonly authUserService: AuthUserService) {}

  @Post('signup')
  async signup(@Body() dto: CreateUserDto) {
    return this.authUserService.signup(dto)
  }

  @HttpCode(HttpStatus.OK)
  @Post('signin')
  async signin(@Body() dto: SigninUserDto) {
    return this.authUserService.signin(dto)
  }

  @UseGuards(AuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user
  }

  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  refreshToken(@Request() req) {
    return this.authUserService.refreshToken(req.user.id)
  }
}
