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

  const port = process.env['TRAINING_SERVICE_PORT'] || 3002;
  await app.listen(port);

  Logger.log(`Training Service running on: http://localhost:${port}`);
}

bootstrap();
