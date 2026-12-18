import {
  type CanActivate,
  type ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ApiException } from '../common/api-exception.js';
import type { AuthUser } from './auth-user.js';

/**
 * Lets only `role = admin` through (docs/spec/07-content-editor.md, C1): new lessons,
 * publishing, renaming, hiding words. The rest of the editor uses `EditorGuard`. Runs after the
 * global authentication guard, which has already put the signed-in user on the request,
 * read fresh from the database with the session: a role change applies at once.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const user = context
      .switchToHttp()
      .getRequest<{ user?: AuthUser | null }>().user;
    if (user?.role === 'admin') return true;
    throw new ApiException(
      HttpStatus.FORBIDDEN,
      'FORBIDDEN',
      'Chỉ quản trị viên được soạn bài',
    );
  }
}
