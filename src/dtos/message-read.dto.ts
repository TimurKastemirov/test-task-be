/** Row of the `message_reads` table: a user has read a message. */
export class MessageReadDto {
  messageId!: number;
  userId!: number;
  /** ISO 8601 timestamp. */
  readAt!: string;
}
