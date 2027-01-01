import { describe, expect, it } from 'vitest';
import { ChannelMapperService } from './channel-mapper.service.js';
import type { ChannelListRow } from '../rows/index.js';

const mapper = new ChannelMapperService();

const emptyRow: ChannelListRow = {
  id: 5,
  name: 'Random',
  latest_id: null,
  latest_type: null,
  latest_content: null,
  latest_created_at: null,
  latest_expires_at: null,
  latest_read_at: null,
  unread_count: 0,
};

describe('ChannelMapperService.toChannelWithMetaDto', () => {
  it('maps a channel without active messages', () => {
    expect(mapper.toChannelWithMetaDto(emptyRow)).toEqual({
      id: 5,
      name: 'Random',
      latestMessage: null,
      unreadCount: 0,
    });
  });

  it('maps the latest message with ISO timestamps', () => {
    const dto = mapper.toChannelWithMetaDto({
      ...emptyRow,
      id: 1,
      name: 'General',
      latest_id: 4,
      latest_type: 'text',
      latest_content: 'Hello',
      latest_created_at: new Date('2027-01-01T10:00:00Z'),
      latest_expires_at: new Date('2027-01-01T11:00:00Z'),
      latest_read_at: null,
      unread_count: 3,
    });
    expect(dto).toEqual({
      id: 1,
      name: 'General',
      latestMessage: {
        id: 4,
        channelId: 1,
        type: 'text',
        content: 'Hello',
        createdAt: '2027-01-01T10:00:00.000Z',
        expiresAt: '2027-01-01T11:00:00.000Z',
        readAt: null,
      },
      unreadCount: 3,
    });
  });

  it('maps readAt when the user has read the latest message', () => {
    const dto = mapper.toChannelWithMetaDto({
      ...emptyRow,
      latest_id: 10,
      latest_type: 'image',
      latest_content: 'data:image/png;base64,AAAA',
      latest_created_at: new Date('2027-01-01T10:00:00Z'),
      latest_expires_at: new Date('2027-01-02T10:00:00Z'),
      latest_read_at: new Date('2027-01-01T10:20:00Z'),
    });
    expect(dto.latestMessage?.readAt).toBe('2027-01-01T10:20:00.000Z');
  });
});

describe('ChannelMapperService.toMessageDto', () => {
  const row = {
    id: 12,
    channel_id: 3,
    type: 'text' as const,
    content: 'Use <b>bold</b>',
    created_at: new Date('2027-01-01T10:00:00Z'),
    expires_at: new Date('2027-01-02T10:00:00Z'),
    read_at: null,
  };

  it('maps columns to camelCase with ISO timestamps', () => {
    expect(mapper.toMessageDto(row)).toEqual({
      id: 12,
      channelId: 3,
      type: 'text',
      content: 'Use <b>bold</b>',
      createdAt: '2027-01-01T10:00:00.000Z',
      expiresAt: '2027-01-02T10:00:00.000Z',
      readAt: null,
    });
  });

  it('maps readAt when the user has read the message', () => {
    const dto = mapper.toMessageDto({
      ...row,
      read_at: new Date('2027-01-01T11:00:00Z'),
    });
    expect(dto.readAt).toBe('2027-01-01T11:00:00.000Z');
  });
});

describe('ChannelMapperService.toChannelDto', () => {
  it('maps a channel row', () => {
    expect(mapper.toChannelDto({ id: 3, name: 'Design' })).toEqual({
      id: 3,
      name: 'Design',
    });
  });
});
