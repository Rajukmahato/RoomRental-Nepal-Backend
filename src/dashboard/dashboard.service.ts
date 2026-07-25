import { Injectable } from '@nestjs/common';
import { SavedRoomsService } from '../saved-rooms/saved-rooms.service';
import { SavedSearchesService } from '../saved-searches/saved-searches.service';
import { ConversationsService } from '../conversations/conversations.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly savedRoomsService: SavedRoomsService,
    private readonly savedSearchesService: SavedSearchesService,
    private readonly conversationsService: ConversationsService,
  ) {}

  async getSummary(userId: string) {
    const [savedRoomsCount, activeSearchesCount, unreadMessagesCount] = await Promise.all([
      this.savedRoomsService.countForUser(userId),
      this.savedSearchesService.countForUser(userId),
      this.conversationsService.countUnreadForUser(userId),
    ]);

    return {
      savedRoomsCount,
      activeSearchesCount,
      unreadMessagesCount,
      comparisonsCount: Math.min(savedRoomsCount, 3),
    };
  }
}
