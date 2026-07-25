import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SavedSearchesService } from './saved-searches.service';
import { CreateSavedSearchDto } from './dto/create-saved-search.dto';
import { User } from '../users/schemas/user.schema';

@UseGuards(JwtAuthGuard)
@Controller('saved-searches')
export class SavedSearchesController {
  constructor(private readonly savedSearchesService: SavedSearchesService) {}

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.savedSearchesService.findAllForUser(user._id.toString());
  }

  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateSavedSearchDto) {
    return this.savedSearchesService.create(user._id.toString(), dto);
  }

  @Post(':id/run')
  run(@CurrentUser() user: User, @Param('id') id: string) {
    return this.savedSearchesService.run(user._id.toString(), id);
  }

  @Delete(':id')
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.savedSearchesService.remove(user._id.toString(), id);
  }
}
