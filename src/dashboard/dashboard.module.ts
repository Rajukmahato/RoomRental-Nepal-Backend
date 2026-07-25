import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { SavedRoomsModule } from '../saved-rooms/saved-rooms.module';
import { SavedSearchesModule } from '../saved-searches/saved-searches.module';
import { ConversationsModule } from '../conversations/conversations.module';

@Module({
  imports: [SavedRoomsModule, SavedSearchesModule, ConversationsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
