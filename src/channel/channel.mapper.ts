import type { ChannelWithMetaDto } from '../dtos/index.js';
import type { ChannelListRow } from './channel.repository.js';

export function toChannelWithMetaDto(row: ChannelListRow): ChannelWithMetaDto {
  return {
    id: row.id,
    name: row.name,
    latestMessage:
      row.latest_id === null
        ? null
        : {
            id: row.latest_id,
            channelId: row.id,
            type: row.latest_type!,
            content: row.latest_content!,
            createdAt: row.latest_created_at!.toISOString(),
            expiresAt: row.latest_expires_at!.toISOString(),
            readAt: row.latest_read_at?.toISOString() ?? null,
          },
    unreadCount: row.unread_count,
  };
}
