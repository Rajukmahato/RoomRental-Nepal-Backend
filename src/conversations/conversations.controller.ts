import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ConversationsService } from './conversations.service';
import { ConversationsGateway } from './conversations.gateway';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { User } from '../users/schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('conversations')
export class ConversationsController {
  constructor(
    private readonly conversationsService: ConversationsService,
    private readonly conversationsGateway: ConversationsGateway,
  ) {}

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.conversationsService.findAllForUser(user._id.toString());
  }

  @Post()
  findOrCreate(@CurrentUser() user: User, @Body() dto: CreateConversationDto) {
    return this.conversationsService.findOrCreate(user._id.toString(), dto);
  }

  @Get(':id/messages')
  getMessages(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Query('before') before?: string,
    @Query('limit') limit?: string,
  ) {
    return this.conversationsService.getMessages(user._id.toString(), id, before, limit ? parseInt(limit, 10) : undefined);
  }

  @Post(':id/messages')
  async sendMessage(@CurrentUser() user: User, @Param('id') id: string, @Body() dto: SendMessageDto) {
    const message = await this.conversationsService.sendMessage(user._id.toString(), id, dto.text);
    this.conversationsGateway.broadcastMessage(id, message);
    return message;
  }

  @Patch(':id/read')
  markRead(@CurrentUser() user: User, @Param('id') id: string) {
    return this.conversationsService.markRead(user._id.toString(), id);
  }
}
