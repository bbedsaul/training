import { Field, ObjectType, ID, Int } from '@nestjs/graphql';
import { Task } from './task.model';

@ObjectType()
export class Sticky {
  @Field(() => ID)
  id!: string;

  @Field()
  module_id!: string;

  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int)
  order_index!: number;

  @Field()
  created_at!: string;

  @Field()
  updated_at!: string;

  @Field(() => [Task], { nullable: true })
  tasks?: Task[];
}
