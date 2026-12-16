import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { ApiExceptionFilter } from './common/api-exception.filter.js';
import { corsOrigins, env, loadEnv } from './config/env.js';

async function bootstrap() {
  loadEnv();
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  // In production the frontend is on the same domain (Apache sends /api here), so CORS_ORIGINS stays empty.
  app.enableCors({ origin: corsOrigins() });
  app.useGlobalFilters(new ApiExceptionFilter());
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
