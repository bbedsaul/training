import { Module } from '@nestjs/common';
import { GraphQLModule as NestGraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { Request, Response } from 'express';

// Resolvers
import { TrainingResolver } from './resolvers/training.resolver';
import { ModuleResolver } from './resolvers/module.resolver';
import { StickyResolver } from './resolvers/sticky.resolver';
import { TaskResolver } from './resolvers/task.resolver';
import { UserResolver } from './resolvers/user.resolver';

@Module({
  imports: [
    NestGraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'apps/api-gateway/schema.graphql'),
      sortSchema: true,
      playground: process.env['NODE_ENV'] !== 'production',
      introspection: process.env['NODE_ENV'] !== 'production',
      context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
      subscriptions: {
        'graphql-ws': true,
      },
      formatError: (error) => {
        const graphQLFormattedError = {
          message: error.message,
          code: error.extensions?.code || 'INTERNAL_SERVER_ERROR',
          path: error.path,
        };
        return graphQLFormattedError;
      },
    }),
  ],
  providers: [
    TrainingResolver,
    ModuleResolver,
    StickyResolver,
    TaskResolver,
    UserResolver,
  ],
})
export class GraphQLAppModule {}
