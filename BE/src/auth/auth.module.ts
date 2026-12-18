import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from '../users/employee.entity.js';
import { User } from '../users/user.entity.js';
import { WelcomeMessage } from '../users/welcome-message.entity.js';
import { AuthSession } from './auth-session.entity.js';
import { AuthSessionStore } from './auth-session.store.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { SessionAuth } from './session-auth.provider.js';

/**
 * Sign-up, sign-in and sessions. `AuthenticationModule` (in AppModule) puts every route
 * behind sign-in; this module gives it the session store and the cookie provider.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AuthSession, Employee, User, WelcomeMessage]),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthSessionStore, SessionAuth],
})
export class AuthModule {}
