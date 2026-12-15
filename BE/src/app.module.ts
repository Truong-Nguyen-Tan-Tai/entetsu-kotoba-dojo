import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { databaseOptions } from './database/database.options.js';
import { MinnaModule } from './minna/minna.module.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      // Pending migrations are applied at startup. Run one instance at a time.
      useFactory: () => ({ ...databaseOptions(), migrationsRun: true }),
    }),
    MinnaModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
