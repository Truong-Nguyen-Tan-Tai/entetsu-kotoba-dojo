import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { publicLearning } from './config/flags.js';

export class AppConfigDto {
  @ApiProperty({
    description:
      'Learning needs no account; only admins sign in (docs/spec/08-public-learning.md).',
  })
  publicLearning: boolean;
}

/** The switches the frontend needs before anyone signs in. */
@ApiTags('health')
@Controller('app-config')
export class AppConfigController {
  @Public()
  @Get()
  @ApiOkResponse({ type: AppConfigDto })
  get(): AppConfigDto {
    return { publicLearning: publicLearning() };
  }
}
