import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { ContentAdminController } from './content-admin.controller.js';
import { ContentAdminService } from './content-admin.service.js';

/** The content editor, for admins (docs/spec/07-content-editor.md). Uses the DataSource directly. */
@Module({
  controllers: [ContentAdminController],
  providers: [ContentAdminService, AdminGuard],
})
export class ContentAdminModule {}
