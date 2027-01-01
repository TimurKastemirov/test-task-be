import { describe, expect, it } from 'vitest';
import { toChannelWithMetaDto } from './channel.mapper.js';
import type { ChannelListRow } from './channel.repository.js';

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

describe('toChannelWithMetaDto', () => {
  it('maps a channel without active messages', () => {
    expect(toChannelWithMetaDto(emptyRow)).toEqual({
      id: 5,
      name: 'Random',
      latestMessage: null,
      unreadCount: 0,
    });
  });

  it('maps the latest message with ISO timestamps', () => {
    const dto = toChannelWithMetaDto({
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
    const dto = toChannelWithMetaDto({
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
