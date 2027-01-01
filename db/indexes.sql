-- Suggested indexes for the queries in src/channel/channel.repository.ts.
-- Not applied automatically. Apply after loading seed.sql:
--   docker exec -i test-task-be-postgres psql -U postgres -d test_task < db/indexes.sql
--
-- Measured with EXPLAIN ANALYZE on 100 channels, 200k messages and 480k reads (20 users),
-- channel list query for one user:
--   no indexes                          ~885 ms
--   index 1 only                          ~24 ms (with 97% of messages expired)
--   indexes 1 + 2 + 3                     ~21 ms
-- On the seed data (14 messages) indexes make no difference.

-- 1. Latest active message per channel: walks a channel's messages from the newest one
--    and stops at the first that has not expired. The biggest win; also fits listing
--    a channel's messages by date. Postgres does not index foreign keys by itself,
--    so this also covers messages.channel_id.
CREATE INDEX IF NOT EXISTS messages_channel_created_idx
  ON messages (channel_id, created_at DESC, id DESC);

-- 2. Active messages (expires_at > now()): lets the unread count skip expired messages
--    instead of scanning the whole table. Grows in value as expired messages pile up.
--    A partial index WHERE expires_at > now() is not possible: now() is not immutable.
CREATE INDEX IF NOT EXISTS messages_channel_expires_idx
  ON messages (channel_id, expires_at);

-- 3. One user's reads: the primary key (message_id, user_id) serves lookups by message;
--    this one serves "all messages this user has read", used by the unread count.
--    Matters as the number of users grows.
CREATE INDEX IF NOT EXISTS message_reads_user_message_idx
  ON message_reads (user_id, message_id);
