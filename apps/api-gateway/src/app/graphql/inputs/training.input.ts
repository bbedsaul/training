import { InputType, Field } from '@nestjs/graphql';
import { TrainingStatus } from '@training-tools/shared-types';
import GraphQLJSON from 'graphql-type-json';

@InputType()
export class TrainingSettingsInput {
  @Field({ nullable: true })
  passingScore?: number;

  @Field({ nullable: true })
  allowRetries?: boolean;

  @Field({ nullable: true })
  maxRetries?: number;

  @Field({ nullable: true })
  showFeedback?: boolean;
}

@InputType()
export class CreateTrainingInput {
  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  settings?: TrainingSettingsInput;
}

@InputType()
export class UpdateTrainingInput {
  @Field({ nullable: true })
  title?: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => TrainingStatus, { nullable: true })
  status?: TrainingStatus;

  @Field(() => GraphQLJSON, { nullable: true })
  settings?: TrainingSettingsInput;
}
