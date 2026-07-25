import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SavedSearch, SavedSearchSchema } from './schemas/saved-search.schema';
import { SavedSearchesService } from './saved-searches.service';
import { SavedSearchesController } from './saved-searches.controller';
import { RoomsModule } from '../rooms/rooms.module';

@Module({
  imports: [MongooseModule.forFeature([{ name: SavedSearch.name, schema: SavedSearchSchema }]), RoomsModule],
  controllers: [SavedSearchesController],
  providers: [SavedSearchesService],
  exports: [SavedSearchesService],
})
export class SavedSearchesModule {}
