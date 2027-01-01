import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { ChannelRepository } from './../src/channel/channel.repository.js';
import type { MessageRow } from './../src/rows/index.js';

// The SQL itself is checked against a real database by hand;
// here the repository is replaced so the HTTP layer is tested without the schema.
const messages: MessageRow[] = [
  {
    id: 1,
    channel_id: 1,
    type: 'text',
    content: 'Hello',
    created_at: new Date('2027-01-01T10:00:00Z'),
    expires_at: new Date('2099-01-01T00:00:00Z'),
    read_at: null,
  },
];

const fakeChannelRepository: Partial<ChannelRepository> = {
  findAllForUser: () => Promise.resolve([]),
  findById: (id) =>
    Promise.resolve(id === 1 ? { id: 1, name: 'General' } : null),
  findActiveMessages: (channelId) =>
    Promise.resolve(messages.filter((m) => m.channel_id === channelId)),
};

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ChannelRepository)
      .useValue(fakeChannelRepository)
      .compile();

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

  it('/api/channels/:id returns the channel', () => {
    return request(app.getHttpServer())
      .get('/api/channels/1')
      .expect(200)
      .expect({ id: 1, name: 'General' });
  });

  it('/api/channels/:id responds 404 for an unknown channel', () => {
    return request(app.getHttpServer()).get('/api/channels/999').expect(404);
  });

  it('/api/channels/:id responds 400 for a non-numeric id', () => {
    return request(app.getHttpServer()).get('/api/channels/abc').expect(400);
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

  it('/api/channels/:id/messages returns the messages as DTOs', () => {
    return request(app.getHttpServer())
      .get('/api/channels/1/messages')
      .set('X-User-Id', '1')
      .expect(200)
      .expect([
        {
          id: 1,
          channelId: 1,
          type: 'text',
          content: 'Hello',
          createdAt: '2027-01-01T10:00:00.000Z',
          expiresAt: '2099-01-01T00:00:00.000Z',
          readAt: null,
        },
      ]);
  });

  it('/api/channels/:id/messages responds 404 for an unknown channel', () => {
    return request(app.getHttpServer())
      .get('/api/channels/999/messages')
      .set('X-User-Id', '1')
      .expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
