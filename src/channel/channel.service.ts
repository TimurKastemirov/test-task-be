import { Injectable, NotFoundException } from '@nestjs/common';
import { ChannelDto, MessageDto } from '../dtos/index.js';

// TODO: replace stubs with SQL queries once the table schemas are defined.
@Injectable()
export class ChannelService {
  getList(): Promise<ChannelDto[]> {
    return Promise.resolve([]);
  }

  getItem(id: number): Promise<ChannelDto> {
    return Promise.reject(new NotFoundException(`Channel ${id} not found`));
  }

  /** Messages of the channel with readAt for the given user. */
  getMessages(_channelId: number, _userId: number): Promise<MessageDto[]> {
    return Promise.resolve([]);
  }
}
