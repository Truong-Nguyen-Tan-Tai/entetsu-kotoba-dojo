import { HttpException } from '@nestjs/common';

/**
 * An error with a stable machine-readable `code` (docs/spec/02-api.md, "Định dạng lỗi").
 * The frontend picks its message by `code`, never by `message`. `extra` adds fields
 * to the body, such as `errors` for `VALIDATION_FAILED`.
 */
export class ApiException extends HttpException {
  constructor(
    status: number,
    readonly code: string,
    message: string,
    extra: Record<string, unknown> = {},
  ) {
    super({ statusCode: status, code, message, ...extra }, status);
  }
}
