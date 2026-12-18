import {
  type CanActivate,
  type ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ApiException } from '../common/api-exception.js';
import { publicLearning } from '../config/flags.js';
import type { AuthUser } from './auth-user.js';

/**
 * For the learning content, whose routes authenticate optionally: anyone while
 * `PUBLIC_LEARNING=1` (docs/spec/08-public-learning.md), else a signed-in user, as before.
 */
@Injectable()
export class LearnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (publicLearning()) return true;
    const user = context
      .switchToHttp()
      .getRequest<{ user?: AuthUser | null }>().user;
    if (user) return true;
    throw new ApiException(
      HttpStatus.UNAUTHORIZED,
      'UNAUTHENTICATED',
      'Cần đăng nhập',
    );
  }
}
