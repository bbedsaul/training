import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';
import { TrainingStatus } from '@training-tools/shared-types';
import GraphQLJSON from 'graphql-type-json';
import { Module } from './module.model';

registerEnumType(TrainingStatus, {
  name: 'TrainingStatus',
  description: 'Training status types',
});

@ObjectType()
export class TrainingSettings {
  @Field({ nullable: true })
  passingScore?: number;

  @Field({ nullable: true })
  allowRetries?: boolean;

  @Field({ nullable: true })
  maxRetries?: number;

  @Field({ nullable: true })
  showFeedback?: boolean;
}

@ObjectType()
export class Training {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => TrainingStatus)
  status!: TrainingStatus;

  @Field()
  owner_id!: string;

  @Field(() => GraphQLJSON, { nullable: true })
  settings?: TrainingSettings;

  @Field()
  created_at!: string;

  @Field()
  updated_at!: string;

  @Field(() => [Module], { nullable: true })
  modules?: Module[];
}
