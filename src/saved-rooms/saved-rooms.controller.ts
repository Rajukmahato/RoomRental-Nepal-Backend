import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SavedRoomsService } from './saved-rooms.service';
import { User } from '../users/schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('saved-rooms')
export class SavedRoomsController {
  constructor(private readonly savedRoomsService: SavedRoomsService) {}

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.savedRoomsService.findAllForUser(user._id.toString());
  }

  @Post(':roomId')
  save(@CurrentUser() user: User, @Param('roomId') roomId: string) {
    return this.savedRoomsService.save(user._id.toString(), roomId);
  }

  @Delete(':roomId')
  unsave(@CurrentUser() user: User, @Param('roomId') roomId: string) {
    return this.savedRoomsService.unsave(user._id.toString(), roomId);
  }
}
