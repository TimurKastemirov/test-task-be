import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ChannelService } from './channel.service.js';
import { CurrentUserId } from '../current-user/current-user-id.decorator.js';
import type {
  ChannelDto,
  ChannelWithMetaDto,
  MessageDto,
} from '../dtos/index.js';

@Controller('channels')
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  @Get('')
  getList(@CurrentUserId() userId: number): Promise<ChannelWithMetaDto[]> {
    return this.channelService.getList(userId);
  }

  @Get(':id')
  getItem(@Param('id', ParseIntPipe) id: number): Promise<ChannelDto> {
    return this.channelService.getItem(id);
  }

  @Get(':id/messages')
  getMessages(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUserId() userId: number,
  ): Promise<MessageDto[]> {
    return this.channelService.getMessages(id, userId);
  }
}
