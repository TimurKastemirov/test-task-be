import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { MessageType } from '../dtos/index.js';

/** Row of the channel list query; latest_* columns are null when there is no active message. */
export interface ChannelListRow {
  id: number;
  name: string;
  latest_id: number | null;
  latest_type: MessageType | null;
  latest_content: string | null;
  latest_created_at: Date | null;
  latest_expires_at: Date | null;
  latest_read_at: Date | null;
  unread_count: number;
}

/**
 * All channels with, for the given user:
 * - the latest active message (ties on created_at are broken by id);
 * - the number of active messages the user has not read.
 * A message is active while expires_at > now(); now() is the same for the whole statement.
 *
 * Unread counts are computed once for all channels (GROUP BY) rather than per channel:
 * a per-channel subquery re-read the user's message_reads for every channel.
 * Suggested indexes: db/indexes.sql.
 */
const CHANNEL_LIST_SQL = `
  WITH unread AS (
    SELECT m.channel_id, count(*)::int AS unread_count
    FROM messages m
    WHERE m.expires_at > now()
      AND NOT EXISTS (
        SELECT 1
        FROM message_reads r
        WHERE r.message_id = m.id AND r.user_id = $1
      )
    GROUP BY m.channel_id
  )
  SELECT
    c.id,
    c.name,
    lm.id         AS latest_id,
    lm.type       AS latest_type,
    lm.content    AS latest_content,
    lm.created_at AS latest_created_at,
    lm.expires_at AS latest_expires_at,
    lm.read_at    AS latest_read_at,
    COALESCE(u.unread_count, 0) AS unread_count
  FROM channels c
  LEFT JOIN LATERAL (
    SELECT m.id, m.type, m.content, m.created_at, m.expires_at, r.read_at
    FROM messages m
    LEFT JOIN message_reads r
      ON r.message_id = m.id AND r.user_id = $1
    WHERE m.channel_id = c.id
      AND m.expires_at > now()
    ORDER BY m.created_at DESC, m.id DESC
    LIMIT 1
  ) lm ON true
  LEFT JOIN unread u ON u.channel_id = c.id
  ORDER BY c.id
`;

@Injectable()
export class ChannelRepository {
  constructor(private readonly db: DatabaseService) {}

  async findAllForUser(userId: number): Promise<ChannelListRow[]> {
    const { rows } = await this.db.query<ChannelListRow>(CHANNEL_LIST_SQL, [
      userId,
    ]);
    return rows;
  }
}
