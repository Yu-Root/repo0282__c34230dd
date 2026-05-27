import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const dockerHealthHandler = (_req: any, res: any) => res.status(200).json({ status: 'ok' });
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.get('/health', dockerHealthHandler);
  expressApp.get('/api/health', dockerHealthHandler);
  
  app.enableCors({
    origin: true,
    credentials: true,
  });
  
  app.setGlobalPrefix('api');
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Exam System Backend is running on http://localhost:${port}`);
}

bootstrap();
