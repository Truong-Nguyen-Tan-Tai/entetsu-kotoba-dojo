import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContentController } from './content.controller.js';
import { ContentService } from './content.service.js';
import { Course } from './course.entity.js';
import { Lesson } from './lesson.entity.js';
import { Pattern } from './pattern.entity.js';
import { LearnerGuard } from '../auth/learner.guard.js';

@Module({
  imports: [TypeOrmModule.forFeature([Course, Lesson, Pattern])],
  controllers: [ContentController],
  providers: [ContentService, LearnerGuard],
})
export class ContentModule {}
