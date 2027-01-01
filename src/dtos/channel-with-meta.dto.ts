import { ChannelDto } from './channel.dto.js';
import { MessageDto } from './message.dto.js';

/** Item of GET /api/channels for the current user. */
export class ChannelWithMetaDto extends ChannelDto {
  /** Latest message that has not expired yet, or null if there is none. */
  latestMessage!: MessageDto | null;
  /** Number of messages that have not expired and the current user has not read. */
  unreadCount!: number;
}
