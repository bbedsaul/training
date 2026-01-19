import { InputType, Field, ID, Int } from '@nestjs/graphql';

@InputType()
export class CreateStickyInput {
  @Field(() => ID)
  moduleId!: string;

  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int, { nullable: true })
  orderIndex?: number;
}

@InputType()
export class UpdateStickyInput {
  @Field({ nullable: true })
  title?: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int, { nullable: true })
  orderIndex?: number;
}
