import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  ChannelDto,
  ChannelWithMetaDto,
  MessageDto,
} from '../dtos/index.js';
import { ChannelMapperService } from './channel-mapper.service.js';
import { ChannelRepository } from './channel.repository.js';

@Injectable()
export class ChannelService {
  constructor(
    private readonly channelRepository: ChannelRepository,
    private readonly channelMapper: ChannelMapperService,
  ) {}

  /** All channels with the latest active message and the user's unread count. */
  async getList(userId: number): Promise<ChannelWithMetaDto[]> {
    const rows = await this.channelRepository.findAllForUser(userId);
    return rows.map((row) => this.channelMapper.toChannelWithMetaDto(row));
  }

  async getItem(id: number): Promise<ChannelDto> {
    return this.channelMapper.toChannelDto(await this.findChannelOrThrow(id));
  }

  /** Active messages of the channel, oldest first, with readAt for the given user. */
  async getMessages(channelId: number, userId: number): Promise<MessageDto[]> {
    await this.findChannelOrThrow(channelId);
    const rows = await this.channelRepository.findActiveMessages(
      channelId,
      userId,
    );
    return rows.map((row) => this.channelMapper.toMessageDto(row));
  }

  private async findChannelOrThrow(id: number) {
    const channel = await this.channelRepository.findById(id);
    if (!channel) {
      throw new NotFoundException(`Channel ${id} not found`);
    }
    return channel;
  }
}
