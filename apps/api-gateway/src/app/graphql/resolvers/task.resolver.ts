import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { Task } from '../models/task.model';
import { CurrentUser } from '../../auth';
import { AuthenticatedUser } from '../../auth/strategies/supabase-jwt.strategy';
import { CreateTaskInput, UpdateTaskInput } from '../inputs/task.input';

@Resolver(() => Task)
export class TaskResolver {
  @Query(() => [Task], { name: 'tasks' })
  async getTasks(
    @Args('stickyId', { type: () => ID }) stickyId: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Task[]> {
    // TODO: Delegate to training-service via HTTP
    return [];
  }

  @Query(() => Task, { name: 'task', nullable: true })
  async getTask(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Task | null> {
    // TODO: Delegate to training-service via HTTP
    return null;
  }

  @Mutation(() => Task)
  async createTask(
    @Args('input') input: CreateTaskInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Task> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Task)
  async updateTask(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateTaskInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Task> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Boolean)
  async deleteTask(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<boolean> {
    // TODO: Delegate to training-service via HTTP
    return false;
  }

  @Mutation(() => [Task])
  async reorderTasks(
    @Args('stickyId', { type: () => ID }) stickyId: string,
    @Args('taskIds', { type: () => [ID] }) taskIds: string[],
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Task[]> {
    // TODO: Delegate to training-service via HTTP
    return [];
  }
}
