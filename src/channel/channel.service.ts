import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  ChannelDto,
  ChannelWithMetaDto,
  MessageDto,
} from '../dtos/index.js';
import { toChannelWithMetaDto } from './channel.mapper.js';
import { ChannelRepository } from './channel.repository.js';

@Injectable()
export class ChannelService {
  constructor(private readonly channelRepository: ChannelRepository) {}

  /** All channels with the latest active message and the user's unread count. */
  async getList(userId: number): Promise<ChannelWithMetaDto[]> {
    const rows = await this.channelRepository.findAllForUser(userId);
    return rows.map(toChannelWithMetaDto);
  }

  // TODO: implement with SQL.

  getItem(id: number): Promise<ChannelDto> {
    return Promise.reject(new NotFoundException(`Channel ${id} not found`));
  }

  /** Messages of the channel with readAt for the given user. */
  getMessages(_channelId: number, _userId: number): Promise<MessageDto[]> {
    return Promise.resolve([]);
  }
}
