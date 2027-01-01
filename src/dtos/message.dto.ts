export const MESSAGE_TYPES = ['text', 'image'] as const;
export type MessageType = (typeof MESSAGE_TYPES)[number];

/** Row of the `messages` table plus the current user's read status. */
export class MessageDto {
  id!: number;
  channelId!: number;
  type!: MessageType;
  /** Plain text, or an image as a Base64 data URL when type is 'image'. */
  content!: string;
  /** ISO 8601 timestamp. */
  createdAt!: string;
  /** ISO 8601 timestamp. */
  expiresAt!: string;
  /** When the current user read the message (ISO 8601), or null if not read. */
  readAt!: string | null;
}
