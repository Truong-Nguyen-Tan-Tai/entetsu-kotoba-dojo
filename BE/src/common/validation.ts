import {
  HttpStatus,
  StandardSchemaValidationPipe,
  type StandardSchemaValidationPipeOptions,
} from '@nestjs/common';
import { ApiException } from './api-exception.js';

type Issues = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0];

/**
 * Validates every parameter that declares a `schema` (`@Body({ schema })`) and answers
 * `400 VALIDATION_FAILED` with `errors: [{ field, message }]`.
 */
export function validationPipe(): StandardSchemaValidationPipe {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues: Issues) =>
      new ApiException(
        HttpStatus.BAD_REQUEST,
        'VALIDATION_FAILED',
        'Dữ liệu gửi lên không hợp lệ',
        {
          errors: issues.map((issue) => ({
            field: (issue.path ?? [])
              .map((part) =>
                typeof part === 'object' ? String(part.key) : String(part),
              )
              .join('.'),
            message: issue.message,
          })),
        },
      ),
  });
}
