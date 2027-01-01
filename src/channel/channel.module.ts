import { Module } from '@nestjs/common';
import { ChannelMapperService } from './channel-mapper.service.js';
import { ChannelController } from './channel.controller.js';
import { ChannelRepository } from './channel.repository.js';
import { ChannelService } from './channel.service.js';

@Module({
  controllers: [ChannelController],
  providers: [ChannelService, ChannelRepository, ChannelMapperService],
})
export class ChannelModule {}
