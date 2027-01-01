import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  it('/api (GET)', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('/ (GET) is not served without the /api prefix', () => {
    return request(app.getHttpServer()).get('/').expect(404);
  });

  it('/api/channels requires the X-User-Id header', () => {
    return request(app.getHttpServer()).get('/api/channels').expect(400);
  });

  it('/api/channels/:id/messages requires the X-User-Id header', () => {
    return request(app.getHttpServer())
      .get('/api/channels/1/messages')
      .expect(400);
  });

  it('/api/channels/:id/messages rejects an invalid X-User-Id', () => {
    return request(app.getHttpServer())
      .get('/api/channels/1/messages')
      .set('X-User-Id', 'abc')
      .expect(400);
  });

  it('/api/channels/:id/messages accepts a valid X-User-Id', () => {
    return request(app.getHttpServer())
      .get('/api/channels/1/messages')
      .set('X-User-Id', '1')
      .expect(200);
  });

  afterEach(async () => {
    await app.close();
  });
});
