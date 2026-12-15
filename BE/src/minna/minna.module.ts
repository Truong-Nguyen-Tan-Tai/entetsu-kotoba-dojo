import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MinnaLesson } from './minna-lesson.entity.js';
import { MinnaWord } from './minna-word.entity.js';
import { MinnaController } from './minna.controller.js';
import { MinnaService } from './minna.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([MinnaLesson, MinnaWord])],
  controllers: [MinnaController],
  providers: [MinnaService],
})
export class MinnaModule {}
