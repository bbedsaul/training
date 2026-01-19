import {
  Resolver,
  Query,
  Mutation,
  Args,
  ID,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { Sticky } from '../models/sticky.model';
import { Task } from '../models/task.model';
import { CurrentUser } from '../../auth';
import { AuthenticatedUser } from '../../auth/strategies/supabase-jwt.strategy';
import { CreateStickyInput, UpdateStickyInput } from '../inputs/sticky.input';

@Resolver(() => Sticky)
export class StickyResolver {
  @Query(() => [Sticky], { name: 'stickies' })
  async getStickies(
    @Args('moduleId', { type: () => ID }) moduleId: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Sticky[]> {
    // TODO: Delegate to training-service via HTTP
    return [];
  }

  @Mutation(() => Sticky)
  async createSticky(
    @Args('input') input: CreateStickyInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Sticky> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Sticky)
  async updateSticky(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateStickyInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Sticky> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Boolean)
  async deleteSticky(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<boolean> {
    // TODO: Delegate to training-service via HTTP
    return false;
  }

  @Mutation(() => [Sticky])
  async reorderStickies(
    @Args('moduleId', { type: () => ID }) moduleId: string,
    @Args('stickyIds', { type: () => [ID] }) stickyIds: string[],
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Sticky[]> {
    // TODO: Delegate to training-service via HTTP
    return [];
  }

  @ResolveField(() => [Task])
  async tasks(@Parent() sticky: Sticky): Promise<Task[]> {
    // TODO: Delegate to training-service via HTTP
    return sticky.tasks || [];
  }
}
