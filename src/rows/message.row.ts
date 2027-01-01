import type { MessageType } from '../dtos/index.js';

/** Row of the channel messages query: a `messages` row plus the user's read_at. */
export interface MessageRow {
  id: number;
  channel_id: number;
  type: MessageType;
  content: string;
  created_at: Date;
  expires_at: Date;
  read_at: Date | null;
}
