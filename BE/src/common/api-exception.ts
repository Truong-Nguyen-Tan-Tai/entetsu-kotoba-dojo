import { HttpException } from '@nestjs/common';

/**
 * An error with a stable machine-readable `code` (docs/spec/02-api.md, "Định dạng lỗi").
 * The frontend picks its message by `code`, never by `message`.
 */
export class ApiException extends HttpException {
  constructor(
    status: number,
    readonly code: string,
    message: string,
  ) {
    super({ statusCode: status, code, message }, status);
  }
}
