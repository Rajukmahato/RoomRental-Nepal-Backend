import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SavedSearch } from './schemas/saved-search.schema';
import { CreateSavedSearchDto } from './dto/create-saved-search.dto';
import { RoomsService } from '../rooms/rooms.service';

@Injectable()
export class SavedSearchesService {
  constructor(
    @InjectModel(SavedSearch.name) private readonly savedSearchModel: Model<SavedSearch>,
    private readonly roomsService: RoomsService,
  ) {}

  findAllForUser(userId: string) {
    return this.savedSearchModel.find({ userId }).sort({ createdAt: -1 });
  }

  create(userId: string, dto: CreateSavedSearchDto) {
    return this.savedSearchModel.create({ userId, ...dto });
  }

  async remove(userId: string, id: string) {
    await this.savedSearchModel.deleteOne({ _id: id, userId });
  }

  async run(userId: string, id: string) {
    const search = await this.savedSearchModel.findOne({ _id: id, userId });
    if (!search) throw new NotFoundException('Saved search not found');

    const result = await this.roomsService.findAll(search.queryParams as any);
    search.resultCountCache = result.meta.total;
    search.lastRunAt = new Date();
    await search.save();
    return result;
  }

  countForUser(userId: string) {
    return this.savedSearchModel.countDocuments({ userId });
  }
}
