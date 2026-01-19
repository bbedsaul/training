import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { UserProfile } from './entities/user-profile.entity';
import { CreateProfileDto, UpdateProfileDto } from './dto/user.dto';

@Injectable()
export class UserService {
  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async getProfile(userId: string): Promise<UserProfile> {
    const { data, error } = await this.supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException('User profile not found');
      }
      throw new InternalServerErrorException('Failed to fetch user profile');
    }

    return data;
  }

  async createProfile(
    userId: string,
    dto: CreateProfileDto
  ): Promise<UserProfile> {
    const { data, error } = await this.supabase
      .from('user_profiles')
      .insert({
        id: userId,
        display_name: dto.displayName || null,
        role: dto.role || 'author',
        preferences: {},
      })
      .select()
      .single();

    if (error) {
      // Profile might already exist if user was created via Supabase Auth UI
      if (error.code === '23505') {
        return this.getProfile(userId);
      }
      throw new InternalServerErrorException('Failed to create user profile');
    }

    return data;
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto
  ): Promise<UserProfile> {
    const updateData: Record<string, unknown> = {};

    if (dto.displayName !== undefined) {
      updateData['display_name'] = dto.displayName;
    }

    if (dto.avatarUrl !== undefined) {
      updateData['avatar_url'] = dto.avatarUrl;
    }

    if (dto.preferences !== undefined) {
      // Get existing preferences and merge
      const existing = await this.getProfile(userId);
      updateData['preferences'] = {
        ...(existing.preferences || {}),
        ...dto.preferences,
      };
    }

    const { data, error } = await this.supabase
      .from('user_profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException('User profile not found');
      }
      throw new InternalServerErrorException('Failed to update user profile');
    }

    return data;
  }

  async deleteProfile(userId: string): Promise<void> {
    const { error } = await this.supabase
      .from('user_profiles')
      .delete()
      .eq('id', userId);

    if (error) {
      throw new InternalServerErrorException('Failed to delete user profile');
    }
  }
}
