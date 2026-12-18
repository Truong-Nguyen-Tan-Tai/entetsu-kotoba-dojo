import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Authenticate, CurrentUser, Public } from '@nestjs/authentication';
import { ThrottlerGuard } from '@nestjs/throttler';
import {
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  AuthResponseDto,
  CheckNameRequestDto,
  CheckNameResponseDto,
  LoginRequestDto,
  RegisterRequestDto,
  RegisterResponseDto,
} from './auth.dto.js';
import {
  type CheckName,
  checkNameSchema,
  type Login,
  loginSchema,
  type Register,
  registerSchema,
} from './auth.schemas.js';
import type { AuthUser } from './auth-user.js';
import { AuthService } from './auth.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('check-name')
  @HttpCode(HttpStatus.OK)
  @ApiBody({ type: CheckNameRequestDto })
  @ApiOkResponse({ type: CheckNameResponseDto })
  @ApiNotFoundResponse({ description: 'EMPLOYEE_NOT_FOUND' })
  @ApiConflictResponse({ description: 'EMPLOYEE_ALREADY_REGISTERED' })
  @ApiTooManyRequestsResponse({ description: 'TOO_MANY_REQUESTS' })
  checkName(
    @Body({ schema: checkNameSchema }) body: CheckName,
  ): Promise<CheckNameResponseDto> {
    return this.auth.checkName(body.fullName);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('register')
  @ApiBody({ type: RegisterRequestDto })
  @ApiCreatedResponse({
    type: RegisterResponseDto,
    description: 'Signed in: sets the session cookie.',
  })
  @ApiNotFoundResponse({ description: 'EMPLOYEE_NOT_FOUND' })
  @ApiConflictResponse({
    description: 'EMPLOYEE_ALREADY_REGISTERED or USERNAME_TAKEN',
  })
  @ApiTooManyRequestsResponse({ description: 'TOO_MANY_REQUESTS' })
  register(
    @Body({ schema: registerSchema }) body: Register,
  ): Promise<RegisterResponseDto> {
    return this.auth.register(body);
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiBody({ type: LoginRequestDto })
  @ApiOkResponse({
    type: AuthResponseDto,
    description: 'Sets the session cookie.',
  })
  @ApiUnauthorizedResponse({ description: 'INVALID_CREDENTIALS' })
  @ApiTooManyRequestsResponse({ description: 'TOO_MANY_REQUESTS' })
  async login(
    @Body({ schema: loginSchema }) body: Login,
  ): Promise<AuthResponseDto> {
    return { user: await this.auth.login(body) };
  }

  /** 204 also without a session, so the frontend can always call it. */
  @Authenticate({ optional: true })
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Session ended, cookie cleared.' })
  logout(): Promise<void> {
    return this.auth.logout();
  }

  @Get('me')
  @ApiOkResponse({ type: AuthResponseDto })
  @ApiUnauthorizedResponse({ description: 'UNAUTHENTICATED' })
  me(@CurrentUser() user: AuthUser): AuthResponseDto {
    return { user };
  }
}
