import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { corsOrigins, env, loadEnv } from './config/env.js';

async function bootstrap() {
  loadEnv();
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: corsOrigins() });
  app.enableShutdownHooks();

  const docs = new DocumentBuilder()
    .setTitle('Kotoba Dojo API')
    .setDescription(
      'Learning content and progress for the Nihongo Dojo frontend.',
    )
    .setVersion('1')
    .build();
  // Swagger UI at /api/docs, the OpenAPI spec at /api/docs-json.
  SwaggerModule.setup('api/docs', app, () =>
    SwaggerModule.createDocument(app, docs),
  );

  await app.listen(Number(env('PORT', '3001')));
}
await bootstrap();
