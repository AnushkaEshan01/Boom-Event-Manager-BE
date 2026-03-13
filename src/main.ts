import 'dotenv/config';
// Ensure crypto is available globally for @nestjs/schedule
import { webcrypto } from 'crypto';
if (!global.crypto) {
  (global as any).crypto = webcrypto;
}
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { SeederService } from './seeder/seeder.service';


import { logger } from './config/log4js.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: false,
  });
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;

  app.enableCors({
    origin: '*',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        // Return readable validation messages
        const messages = errors.map(
          (err) =>
            `${err.property}: ${Object.values(err.constraints || {}).join(', ')}`,
        );
        return new BadRequestException(messages);
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Band App API')
    .setDescription('Authentication and API endpoints for band application')
    .setVersion('1.0')
    .addTag('auth', 'Authentication endpoints')
    .addTag('app', 'Application endpoints')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  try {
    const seederService = app.get(SeederService);
    await seederService.seedAll();
    logger.info('Database seeding completed successfully.');
    console.log('Database seeding completed successfully.');
  } catch (error) {
    logger.error('Database seeding failed:', error);
    console.error('Database seeding failed:', error);
  }

  await app.listen(port, '0.0.0.0');
  logger.info(`🚀 Application is running on: http://localhost:${port}`);
  logger.info(`Swagger UI is available at: http://localhost:${port}/api/docs`);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`Swagger UI is available at: http://localhost:${port}/api/docs`);
}
bootstrap();
