// scripts/run-seeder.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SeederService } from './seeder.service';
import { Logger } from '@nestjs/common';

async function runSeeder() {
  const logger = new Logger('Seeder');

  try {
    logger.log('Starting manual database seeding...');
    const app = await NestFactory.createApplicationContext(AppModule);

    const seederService = app.get(SeederService);
    await seederService.seedAll();

    logger.log('Manual seeding completed successfully!');
    await app.close();
  } catch (error) {
    logger.error('Manual seeding failed:', error.message);
    process.exit(1);
  }
}

runSeeder();
