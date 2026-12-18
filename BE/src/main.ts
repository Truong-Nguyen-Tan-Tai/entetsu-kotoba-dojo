import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { ApiExceptionFilter } from './common/api-exception.filter.js';
import { validationPipe } from './common/validation.js';
import { corsOrigins, env, loadEnv } from './config/env.js';

async function bootstrap() {
  loadEnv();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Apache on the same machine forwards every request: read the client IP from X-Forwarded-For
  // (for the sign-in rate limit), but only when the request comes from loopback.
  app.set('trust proxy', 'loopback');
  app.setGlobalPrefix('api');
  // In production the frontend is on the same domain (Apache sends /api here), so CORS_ORIGINS stays empty.
  app.enableCors({ origin: corsOrigins() });
  app.useGlobalFilters(new ApiExceptionFilter());
  app.useGlobalPipes(validationPipe());
  app.enableShutdownHooks();

  if (env('NODE_ENV', 'development') !== 'production') {
    const docs = new DocumentBuilder()
      .setTitle('Kotoba Dojo API')
      .setDescription(
        'Learning content and progress for the Kotoba Dojo frontend.',
      )
      .setVersion('1')
      .build();
    // Swagger UI at /api/docs, the OpenAPI spec at /api/docs-json. Off in production.
    SwaggerModule.setup('api/docs', app, () =>
      SwaggerModule.createDocument(app, docs),
    );
  }

  await app.listen(Number(env('PORT', '3001')), env('HOST', '127.0.0.1'));
}
await bootstrap();
