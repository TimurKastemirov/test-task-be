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
