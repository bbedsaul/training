import {
  Resolver,
  Query,
  Mutation,
  Args,
  ID,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { Module } from '../models/module.model';
import { Sticky } from '../models/sticky.model';
import { CurrentUser } from '../../auth';
import { AuthenticatedUser } from '../../auth/strategies/supabase-jwt.strategy';
import { CreateModuleInput, UpdateModuleInput } from '../inputs/module.input';

@Resolver(() => Module)
export class ModuleResolver {
  @Query(() => [Module], { name: 'modules' })
  async getModules(
    @Args('trainingId', { type: () => ID }) trainingId: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Module[]> {
    // TODO: Delegate to training-service via HTTP
    return [];
  }

  @Mutation(() => Module)
  async createModule(
    @Args('input') input: CreateModuleInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Module> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Module)
  async updateModule(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateModuleInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Module> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Boolean)
  async deleteModule(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<boolean> {
    // TODO: Delegate to training-service via HTTP
    return false;
  }

  @Mutation(() => [Module])
  async reorderModules(
    @Args('trainingId', { type: () => ID }) trainingId: string,
    @Args('moduleIds', { type: () => [ID] }) moduleIds: string[],
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Module[]> {
    // TODO: Delegate to training-service via HTTP
    return [];
  }

  @ResolveField(() => [Sticky])
  async stickies(@Parent() module: Module): Promise<Sticky[]> {
    // TODO: Delegate to training-service via HTTP
    return module.stickies || [];
  }
}
