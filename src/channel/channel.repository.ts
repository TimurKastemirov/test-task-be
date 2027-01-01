import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { ChannelListRow, ChannelRow, MessageRow } from '../rows/index.js';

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

const CHANNEL_BY_ID_SQL = `
  SELECT id, name
  FROM channels
  WHERE id = $1
`;

/**
 * Active messages of one channel, oldest first, with the given user's read time.
 * Uses messages_channel_created_idx (db/indexes.sql), scanned in reverse for ASC order.
 */
const ACTIVE_MESSAGES_SQL = `
  SELECT
    m.id,
    m.channel_id,
    m.type,
    m.content,
    m.created_at,
    m.expires_at,
    r.read_at
  FROM messages m
  LEFT JOIN message_reads r
    ON r.message_id = m.id AND r.user_id = $2
  WHERE m.channel_id = $1
    AND m.expires_at > now()
  ORDER BY m.created_at, m.id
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

  async findById(id: number): Promise<ChannelRow | null> {
    const { rows } = await this.db.query<ChannelRow>(CHANNEL_BY_ID_SQL, [id]);
    return rows[0] ?? null;
  }

  async findActiveMessages(
    channelId: number,
    userId: number,
  ): Promise<MessageRow[]> {
    const { rows } = await this.db.query<MessageRow>(ACTIVE_MESSAGES_SQL, [
      channelId,
      userId,
    ]);
    return rows;
  }
}
