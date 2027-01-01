import { Injectable } from '@nestjs/common';
import type {
  ChannelDto,
  ChannelWithMetaDto,
  MessageDto,
} from '../dtos/index.js';
import type { ChannelListRow, ChannelRow, MessageRow } from '../rows/index.js';

/** Turns database rows (snake_case, Date) into API DTOs (camelCase, ISO strings). */
@Injectable()
export class ChannelMapperService {
  toChannelDto(row: ChannelRow): ChannelDto {
    return { id: row.id, name: row.name };
  }

  toMessageDto(row: MessageRow): MessageDto {
    return {
      id: row.id,
      channelId: row.channel_id,
      type: row.type,
      content: row.content,
      createdAt: row.created_at.toISOString(),
      expiresAt: row.expires_at.toISOString(),
      readAt: row.read_at?.toISOString() ?? null,
    };
  }

  toChannelWithMetaDto(row: ChannelListRow): ChannelWithMetaDto {
    return {
      id: row.id,
      name: row.name,
      latestMessage:
        row.latest_id === null
          ? null
          : this.toMessageDto({
              id: row.latest_id,
              channel_id: row.id,
              type: row.latest_type!,
              content: row.latest_content!,
              created_at: row.latest_created_at!,
              expires_at: row.latest_expires_at!,
              read_at: row.latest_read_at,
            }),
      unreadCount: row.unread_count,
    };
  }
}
