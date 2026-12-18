import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ApiException } from '../common/api-exception.js';
import { Course } from './course.entity.js';
import type { CourseDto, LessonDto } from './content.dto.js';
import { Lesson } from './lesson.entity.js';
import { patternsOf, toPatternDto } from './patterns.js';

@Injectable()
export class ContentService {
  constructor(
    @InjectRepository(Course)
    private readonly courses: Repository<Course>,
    @InjectRepository(Lesson)
    private readonly lessons: Repository<Lesson>,
  ) {}

  async findCourses(): Promise<CourseDto[]> {
    const courses = await this.courses.find({
      where: { isActive: true },
      order: { id: 'ASC' },
    });
    return courses.map(({ code, name, targetLang, uiLang }) => ({
      code,
      name,
      targetLang,
      uiLang,
    }));
  }

  /**
   * Every published lesson of a course, with its groups and active words, and its active
   * sentence patterns (spec 07, 7c), in textbook order.
   * Drafts and hidden words are only seen in the editor (docs/spec/07-content-editor.md).
   */
  async findLessons(courseCode: string): Promise<LessonDto[]> {
    const course = await this.courses.findOneBy({
      code: courseCode,
      isActive: true,
    });
    if (!course)
      throw new ApiException(
        404,
        'NOT_FOUND',
        `Course ${courseCode} not found`,
      );

    const lessons = await this.lessons.find({
      where: { courseId: course.id, status: 'published' },
      relations: { groups: { words: true } },
      order: {
        no: 'ASC',
        groups: { position: 'ASC', words: { position: 'ASC' } },
      },
    });
    const patterns = await patternsOf(
      this.lessons.manager,
      lessons.map((l) => l.id),
      true,
    );
    return lessons.map((lesson) => ({
      id: lesson.id,
      no: lesson.no,
      title: lesson.title,
      kind: lesson.kind,
      groups: lesson.groups.map((group) => ({
        id: group.id,
        position: group.position,
        name: group.name,
        words: group.words
          .filter((word) => word.isActive)
          .map((word) => ({
            id: word.id,
            position: word.position,
            markup: word.markup,
            romaji: word.romaji,
            meaning: word.meaning,
            audioUrl: word.audioUrl,
            note: word.note,
            irregular: word.irregular,
          })),
      })),
      patterns: (patterns.get(lesson.id) ?? []).map(toPatternDto),
    }));
  }
}
