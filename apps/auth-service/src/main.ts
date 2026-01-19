import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  // Enable CORS for gateway communication
  app.enableCors({
    origin: [
      process.env['API_GATEWAY_URL'] || 'http://localhost:3000',
      process.env['FRONTEND_URL'] || 'http://localhost:4200',
    ],
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  );

  const port = process.env['AUTH_SERVICE_PORT'] || 3001;
  await app.listen(port);

  Logger.log(`Auth Service running on: http://localhost:${port}`);
}

bootstrap();
