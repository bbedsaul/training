import {
  Resolver,
  Query,
  Mutation,
  Args,
  ID,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { Training } from '../models/training.model';
import { Module } from '../models/module.model';
import { CreateTrainingInput, UpdateTrainingInput } from '../inputs/training.input';
import { CurrentUser } from '../../auth';
import { AuthenticatedUser } from '../../auth/strategies/supabase-jwt.strategy';

@Resolver(() => Training)
export class TrainingResolver {
  @Query(() => [Training], { name: 'trainings' })
  async getTrainings(
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Training[]> {
    // TODO: Delegate to training-service via HTTP
    // For now, return empty array
    return [];
  }

  @Query(() => Training, { name: 'training', nullable: true })
  async getTraining(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Training | null> {
    // TODO: Delegate to training-service via HTTP
    return null;
  }

  @Mutation(() => Training)
  async createTraining(
    @Args('input') input: CreateTrainingInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Training> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Training)
  async updateTraining(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateTrainingInput,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<Training> {
    // TODO: Delegate to training-service via HTTP
    throw new Error('Not implemented');
  }

  @Mutation(() => Boolean)
  async deleteTraining(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: AuthenticatedUser
  ): Promise<boolean> {
    // TODO: Delegate to training-service via HTTP
    return false;
  }

  @ResolveField(() => [Module])
  async modules(@Parent() training: Training): Promise<Module[]> {
    // TODO: Delegate to training-service via HTTP
    return training.modules || [];
  }
}
