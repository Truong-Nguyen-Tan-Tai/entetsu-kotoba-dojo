import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigController } from './app-config.controller.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { env } from './config/env.js';
import { ContentModule } from './content/content.module.js';
import { ContentAdminModule } from './content-admin/content-admin.module.js';
import { RefWordsModule } from './ref-words/ref-words.module.js';
import { DrillsModule } from './drills/drills.module.js';
import { databaseOptions } from './database/database.options.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      // Pending migrations are applied at startup. Run one instance at a time.
      useFactory: () => ({ ...databaseOptions(), migrationsRun: true }),
    }),
    // Every route needs a signed-in user unless it is marked @Public() (decision D5), or
    // authenticates optionally like the learning content (PUBLIC_LEARNING, spec 08).
    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        session: {
          // Signed out after 30 days without a visit; every visit pushes that back (docs/spec/03-flows.md).
          idleTtl: '30d',
          absoluteTtl: '365d',
          touchInterval: '1h',
          // The cookie is `Secure`. Browsers accept that from http://localhost too, so only
          // plain HTTP on another host (SESSION_COOKIE_SECURE=false) needs it off.
          cookie: { secure: env('SESSION_COOKIE_SECURE', 'true') !== 'false' },
          metadata: (request) => ({
            userAgent: request.headers['user-agent'],
          }),
        },
      }),
    }),
    // Limits for the sign-in routes (ThrottlerGuard on AuthController), per client IP.
    // The office shares one IP, so it allows a room full of people signing up at once.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }]),
    ContentModule,
    ContentAdminModule,
    RefWordsModule,
    DrillsModule,
    AuthModule,
  ],
  controllers: [AppController, AppConfigController],
})
export class AppModule {}
