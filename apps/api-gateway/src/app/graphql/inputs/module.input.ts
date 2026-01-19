import { InputType, Field, ID, Int } from '@nestjs/graphql';

@InputType()
export class CreateModuleInput {
  @Field(() => ID)
  trainingId!: string;

  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int, { nullable: true })
  orderIndex?: number;
}

@InputType()
export class UpdateModuleInput {
  @Field({ nullable: true })
  title?: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int, { nullable: true })
  orderIndex?: number;
}
