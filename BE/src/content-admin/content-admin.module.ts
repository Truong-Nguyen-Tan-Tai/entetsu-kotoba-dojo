import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { EditorGuard } from '../auth/editor.guard.js';
import { ContentAdminController } from './content-admin.controller.js';
import { ContentAdminService } from './content-admin.service.js';

/** The content editor (docs/spec/07-content-editor.md): admins, or everyone while it is open. Uses the DataSource directly. */
@Module({
  controllers: [ContentAdminController],
  providers: [ContentAdminService, AdminGuard, EditorGuard],
})
export class ContentAdminModule {}
