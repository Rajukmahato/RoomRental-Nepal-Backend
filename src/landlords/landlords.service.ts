import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import { Room } from '../rooms/schemas/room.schema';

@Injectable()
export class LandlordsService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Room.name) private readonly roomModel: Model<Room>,
  ) {}

  async findProfile(id: string) {
    const landlord = await this.userModel.findOne({ _id: id, role: 'landlord', deletedAt: { $exists: false } });
    if (!landlord) throw new NotFoundException('Landlord not found');

    const listingsCount = await this.roomModel.countDocuments({ landlordId: id, deletedAt: { $exists: false } });

    return {
      id: landlord._id,
      name: landlord.fullName,
      avatarUrl: landlord.avatarUrl,
      verified: landlord.idVerified,
      idVerified: landlord.idVerified,
      responseTime: landlord.responseTime,
      responseRate: landlord.responseRate,
      rating: landlord.rating,
      ratingCount: landlord.ratingCount,
      listings: listingsCount,
      memberSince: landlord.createdAt,
      about: landlord.about,
    };
  }

  findListings(id: string) {
    return this.roomModel.find({ landlordId: id, deletedAt: { $exists: false }, status: 'available' });
  }
}
