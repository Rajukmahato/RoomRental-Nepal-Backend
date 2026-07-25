import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { RoomsService } from '../rooms/rooms.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModel: Model<Review>,
    private readonly roomsService: RoomsService,
    private readonly usersService: UsersService,
  ) {}

  async create(authorId: string, dto: CreateReviewDto) {
    const review = await this.reviewModel.create({ ...dto, authorId });
    await this.recomputeAggregate(dto.targetType, dto.targetId);
    return review;
  }

  findForTarget(targetType: 'room' | 'landlord', targetId: string) {
    return this.reviewModel
      .find({ targetType, targetId })
      .sort({ createdAt: -1 })
      .populate('authorId', 'fullName');
  }

  private async recomputeAggregate(targetType: 'room' | 'landlord', targetId: string) {
    const [agg] = await this.reviewModel.aggregate([
      { $match: { targetType, targetId: new Types.ObjectId(targetId) } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    const rating = agg ? Math.round(agg.avg * 10) / 10 : 0;
    const ratingCount = agg?.count ?? 0;

    if (targetType === 'room') {
      await this.roomsService.recomputeRating(targetId, rating, ratingCount);
    } else {
      await this.usersService.recomputeRating(targetId, rating, ratingCount);
    }
  }
}
