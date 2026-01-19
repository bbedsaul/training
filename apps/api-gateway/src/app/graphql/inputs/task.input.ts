import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { TaskType } from '@training-tools/shared-types';
import GraphQLJSON from 'graphql-type-json';

@InputType()
export class CreateTaskInput {
  @Field(() => ID)
  stickyId!: string;

  @Field()
  title!: string;

  @Field(() => TaskType)
  type!: TaskType;

  @Field(() => GraphQLJSON)
  content!: Record<string, unknown>;

  @Field(() => Int, { nullable: true })
  orderIndex?: number;
}

@InputType()
export class UpdateTaskInput {
  @Field({ nullable: true })
  title?: string;

  @Field(() => TaskType, { nullable: true })
  type?: TaskType;

  @Field(() => GraphQLJSON, { nullable: true })
  content?: Record<string, unknown>;

  @Field(() => Int, { nullable: true })
  orderIndex?: number;
}
