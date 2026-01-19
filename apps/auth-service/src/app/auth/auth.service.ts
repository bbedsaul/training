import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient, AuthError, User, Session } from '@supabase/supabase-js';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { UserService } from '../user/user.service';

export interface AuthResponse {
  user: User;
  session: Session | null;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject('SUPABASE_CLIENT') private supabase: SupabaseClient,
    private userService: UserService
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const { email, password, displayName } = dto;

    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    if (error) {
      this.handleAuthError(error);
    }

    if (!data.user) {
      throw new BadRequestException('Failed to create user');
    }

    // Create user profile
    await this.userService.createProfile(data.user.id, {
      displayName,
      role: 'author',
    });

    return {
      user: data.user,
      session: data.session,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const { email, password } = dto;

    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      this.handleAuthError(error);
    }

    if (!data.user || !data.session) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      user: data.user,
      session: data.session,
    };
  }

  async logout(accessToken: string): Promise<void> {
    const { error } = await this.supabase.auth.admin.signOut(accessToken);

    if (error) {
      // Log but don't throw - logout should always succeed from client perspective
      console.error('Logout error:', error);
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const { data, error } = await this.supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error) {
      this.handleAuthError(error);
    }

    if (!data.user || !data.session) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return {
      user: data.user,
      session: data.session,
    };
  }

  async resetPassword(email: string): Promise<void> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env['FRONTEND_URL']}/auth/reset-password`,
    });

    if (error) {
      // Don't reveal if email exists
      console.error('Reset password error:', error);
    }
  }

  async updatePassword(userId: string, newPassword: string): Promise<void> {
    const { error } = await this.supabase.auth.admin.updateUserById(userId, {
      password: newPassword,
    });

    if (error) {
      throw new BadRequestException('Failed to update password');
    }
  }

  async getUser(accessToken: string): Promise<User> {
    const { data, error } = await this.supabase.auth.getUser(accessToken);

    if (error || !data.user) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    return data.user;
  }

  private handleAuthError(error: AuthError): never {
    switch (error.status) {
      case 400:
        if (error.message.includes('already registered')) {
          throw new ConflictException('Email already registered');
        }
        throw new BadRequestException(error.message);
      case 401:
        throw new UnauthorizedException('Invalid credentials');
      case 422:
        throw new BadRequestException(error.message);
      default:
        throw new BadRequestException(error.message);
    }
  }
}
