import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { MinnaLesson } from './minna-lesson.entity.js';
import type { MinnaLessonDto } from './minna.dto.js';

@Injectable()
export class MinnaService {
  constructor(
    @InjectRepository(MinnaLesson)
    private readonly lessons: Repository<MinnaLesson>,
  ) {}

  async findAll(): Promise<MinnaLessonDto[]> {
    const lessons = await this.lessons.find({
      relations: { words: true },
      order: { no: 'ASC', words: { position: 'ASC' } },
    });
    return lessons.map(toDto);
  }

  async findOne(no: number): Promise<MinnaLessonDto> {
    const lesson = await this.lessons.findOne({
      where: { no },
      relations: { words: true },
      order: { words: { position: 'ASC' } },
    });
    if (!lesson) throw new NotFoundException(`Lesson ${no} not found`);
    return toDto(lesson);
  }
}

function toDto(lesson: MinnaLesson): MinnaLessonDto {
  return {
    no: lesson.no,
    title: lesson.title,
    groups: lesson.groups,
    words: lesson.words.map((word) => ({
      id: word.id,
      markup: word.markup,
      romaji: word.romaji,
      meaning: word.meaning,
      group: word.groupIndex,
    })),
  };
}
