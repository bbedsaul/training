import { Field, ObjectType, ID, Int } from '@nestjs/graphql';
import { Sticky } from './sticky.model';

@ObjectType('TrainingModule')
export class Module {
  @Field(() => ID)
  id!: string;

  @Field()
  training_id!: string;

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

  @Field(() => [Sticky], { nullable: true })
  stickies?: Sticky[];
}
