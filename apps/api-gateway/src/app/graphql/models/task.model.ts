import { Field, ObjectType, ID, Int, registerEnumType } from '@nestjs/graphql';
import { TaskType } from '@training-tools/shared-types';
import GraphQLJSON from 'graphql-type-json';

registerEnumType(TaskType, {
  name: 'TaskType',
  description: 'Task type (video, document, audio, embed, assessment)',
});

@ObjectType()
export class Task {
  @Field(() => ID)
  id!: string;

  @Field()
  sticky_id!: string;

  @Field()
  title!: string;

  @Field(() => TaskType)
  type!: TaskType;

  @Field(() => GraphQLJSON)
  content!: Record<string, unknown>;

  @Field(() => Int)
  order_index!: number;

  @Field()
  created_at!: string;

  @Field()
  updated_at!: string;
}
