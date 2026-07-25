import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SavedRoom, SavedRoomSchema } from './schemas/saved-room.schema';
import { SavedRoomsService } from './saved-rooms.service';
import { SavedRoomsController } from './saved-rooms.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: SavedRoom.name, schema: SavedRoomSchema }])],
  controllers: [SavedRoomsController],
  providers: [SavedRoomsService],
  exports: [SavedRoomsService],
})
export class SavedRoomsModule {}
