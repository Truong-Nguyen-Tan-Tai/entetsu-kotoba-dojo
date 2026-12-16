import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { ContentModule } from './content/content.module.js';
import { databaseOptions } from './database/database.options.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      // Pending migrations are applied at startup. Run one instance at a time.
      useFactory: () => ({ ...databaseOptions(), migrationsRun: true }),
    }),
    ContentModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
