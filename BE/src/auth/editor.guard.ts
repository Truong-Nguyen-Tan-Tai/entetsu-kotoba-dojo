import {
  type CanActivate,
  type ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ApiException } from '../common/api-exception.js';
import type { AuthUser } from './auth-user.js';

/**
 * Lets through whoever may use the content editor: admins, and everyone signed in while
 * `CONTENT_EDIT_OPEN=1` (docs/spec/07-content-editor.md, "Mở soạn bài"). Lessons, publishing
 * and hiding words stay with `AdminGuard`.
 */
@Injectable()
export class EditorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const user = context
      .switchToHttp()
      .getRequest<{ user?: AuthUser | null }>().user;
    if (user?.canEdit) return true;
    throw new ApiException(
      HttpStatus.FORBIDDEN,
      'FORBIDDEN',
      'Chưa được mở quyền soạn bài',
    );
  }
}
