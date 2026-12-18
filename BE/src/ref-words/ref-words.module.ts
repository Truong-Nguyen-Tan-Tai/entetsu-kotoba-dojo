import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { RefWordsController } from './ref-words.controller.js';
import { RefWordsService } from './ref-words.service.js';

/** Searching the owner's word list in the content editor (docs/spec/07-content-editor.md, 7a+). */
@Module({
  controllers: [RefWordsController],
  providers: [RefWordsService, AdminGuard],
})
export class RefWordsModule {}
