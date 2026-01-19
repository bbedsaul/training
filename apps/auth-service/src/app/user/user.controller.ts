import {
  Controller,
  Get,
  Patch,
  Body,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateProfileDto } from './dto/user.dto';
import { AuthService } from '../auth/auth.service';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService
  ) {}

  @Get('me')
  async getCurrentUser(@Headers('authorization') authHeader: string) {
    const userId = await this.extractUserId(authHeader);
    const profile = await this.userService.getProfile(userId);

    return {
      id: profile.id,
      displayName: profile.display_name,
      avatarUrl: profile.avatar_url,
      role: profile.role,
      preferences: profile.preferences,
      createdAt: profile.created_at,
      updatedAt: profile.updated_at,
    };
  }

  @Patch('me')
  async updateCurrentUser(
    @Headers('authorization') authHeader: string,
    @Body() dto: UpdateProfileDto
  ) {
    const userId = await this.extractUserId(authHeader);
    const profile = await this.userService.updateProfile(userId, dto);

    return {
      id: profile.id,
      displayName: profile.display_name,
      avatarUrl: profile.avatar_url,
      role: profile.role,
      preferences: profile.preferences,
      createdAt: profile.created_at,
      updatedAt: profile.updated_at,
    };
  }

  private async extractUserId(authHeader: string): Promise<string> {
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Invalid authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const user = await this.authService.getUser(token);
    return user.id;
  }
}
