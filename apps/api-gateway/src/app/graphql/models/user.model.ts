import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';
import { UserRole } from '@training-tools/shared-types';
import GraphQLJSON from 'graphql-type-json';

// Register the UserRole enum for GraphQL
registerEnumType(UserRole, {
  name: 'UserRole',
  description: 'User role types',
});

@ObjectType()
export class User {
  @Field(() => ID)
  id!: string;

  @Field()
  email!: string;

  @Field({ nullable: true })
  display_name?: string;

  @Field({ nullable: true })
  avatar_url?: string;

  @Field(() => UserRole)
  role!: UserRole;

  @Field(() => GraphQLJSON, { nullable: true })
  preferences?: Record<string, unknown>;

  @Field()
  created_at!: string;

  @Field()
  updated_at!: string;
}
