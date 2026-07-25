import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SupportService } from './support.service';
import { CreateSupportMessageDto } from './dto/create-support-message.dto';
import { User } from '../users/schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('support/messages')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateSupportMessageDto) {
    return this.supportService.create(user._id.toString(), dto.message);
  }

  @Get()
  findMine(@CurrentUser() user: User) {
    return this.supportService.findAllForUser(user._id.toString());
  }
}
