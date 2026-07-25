import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SavedRoom } from './schemas/saved-room.schema';

@Injectable()
export class SavedRoomsService {
  constructor(@InjectModel(SavedRoom.name) private readonly savedRoomModel: Model<SavedRoom>) {}

  findAllForUser(userId: string) {
    return this.savedRoomModel.find({ userId }).populate('roomId');
  }

  async save(userId: string, roomId: string) {
    return this.savedRoomModel.findOneAndUpdate(
      { userId, roomId },
      { userId, roomId },
      { upsert: true, new: true },
    );
  }

  async unsave(userId: string, roomId: string) {
    await this.savedRoomModel.deleteOne({ userId, roomId });
  }

  countForUser(userId: string) {
    return this.savedRoomModel.countDocuments({ userId });
  }
}
