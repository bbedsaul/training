import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { User } from '../models/user.model';
import { CurrentUser } from '../../auth';
import { AuthenticatedUser } from '../../auth/strategies/supabase-jwt.strategy';
import { UpdateUserInput } from '../inputs/user.input';

@Resolver(() => User)
export class UserResolver {
  @Query(() => User, { name: 'me' })
  async getCurrentUser(@CurrentUser() user: AuthenticatedUser): Promise<User> {
    // TODO: Delegate to auth-service via HTTP
    // For now, return basic user info from JWT
    return {
      id: user.id,
      email: user.email,
      role: user.role as never,
      display_name: undefined,
      avatar_url: undefined,
      preferences: undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  @Mutation(() => User)
  async updateProfile(
    @Args('input') input: UpdateUserInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<User> {
    // TODO: Delegate to auth-service via HTTP
    throw new Error('Not implemented');
  }
}
