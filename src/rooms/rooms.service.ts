import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Room } from './schemas/room.schema';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { QueryRoomsDto } from './dto/query-rooms.dto';

const NEW_BADGE_WINDOW_DAYS = 7;

@Injectable()
export class RoomsService {
  constructor(@InjectModel(Room.name) private readonly roomModel: Model<Room>) {}

  async create(landlordId: string, dto: CreateRoomDto) {
    return this.roomModel.create({
      ...dto,
      landlordId: new Types.ObjectId(landlordId),
      availableFrom: new Date(dto.availableFrom),
      geo: {
        type: 'Point',
        coordinates: [dto.lng ?? 0, dto.lat ?? 0],
      },
      badge: 'New',
    });
  }

  async findAll(query: QueryRoomsDto) {
    const filter: FilterQuery<Room> = { deletedAt: { $exists: false }, status: { $ne: 'inactive' } };

    // Price bounds come from the explicit filter inputs and can also be tightened by the search box.
    const priceFilter: { $gte?: number; $lte?: number } = {};
    if (query.minPrice !== undefined) priceFilter.$gte = query.minPrice;
    if (query.maxPrice !== undefined) priceFilter.$lte = query.maxPrice;

    if (query.search) {
      const raw = query.search.trim();
      // A "price" is only a number that looks like money: prefixed with "rs", 3+ digits, or a "k" suffix
      // (e.g. "rs 5000", "5000", "5k"). This deliberately ignores the "1" in "1bhk" / "2bh".
      const priceMatch = raw.match(/(?:rs\.?\s*)(\d[\d,]*)|(\d[\d,]{2,})|(\d+)\s*k/i);
      let textPart = raw;
      if (priceMatch) {
        const rawNum = priceMatch[1] || priceMatch[2] || priceMatch[3];
        let p = parseInt(rawNum.replace(/,/g, ''), 10);
        if (priceMatch[3]) p *= 1000; // "5k" -> 5000
        // A typed price acts as a budget ceiling (show rooms at or below it).
        if (!Number.isNaN(p)) {
          priceFilter.$lte = priceFilter.$lte !== undefined ? Math.min(priceFilter.$lte, p) : p;
        }
        textPart = textPart.replace(priceMatch[0], ' ');
      }
      // Keep room-type text like "1bhk"/"2bh" for the text match; just drop a stray "rs".
      textPart = textPart.replace(/\brs\.?\b/gi, ' ').replace(/\s+/g, ' ').trim();
      if (textPart) {
        // Partial, case-insensitive match across the fields renters actually search by.
        const escaped = textPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const rx = new RegExp(escaped, 'i');
        filter.$or = [
          { title: rx },
          { description: rx },
          { location: rx },
          { area: rx },
          { type: rx },
          { amenities: rx }, // matches if any amenity in the array matches (e.g. "wifi", "parking")
        ];
      }
    }
    if (priceFilter.$gte !== undefined || priceFilter.$lte !== undefined) {
      filter.price = priceFilter;
    }
    if (query.type?.length) filter.type = { $in: query.type };
    if (query.amenities?.length) filter.amenities = { $all: query.amenities };
    if (query.area) filter.area = query.area;
    if (query.verifiedOnly === 'true') filter.verified = true;

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
    };
    const sort = sortMap[query.sort ?? 'newest'];

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [items, total] = await Promise.all([
      this.roomModel
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('landlordId', 'fullName avatarUrl verified responseTime'),
      this.roomModel.countDocuments(filter),
    ]);

    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string, incrementView = false) {
    const room = await this.roomModel
      .findOne({ _id: id, deletedAt: { $exists: false } })
      .populate('landlordId', 'fullName avatarUrl idVerified responseTime responseRate rating ratingCount about createdAt');
    if (!room) throw new NotFoundException('Room not found');
    if (incrementView) {
      room.viewCount += 1;
      await room.save();
    }
    return room;
  }

  async findSimilar(id: string, limit = 3) {
    const room = await this.findById(id);
    return this.roomModel
      .find({ _id: { $ne: room._id }, type: room.type, deletedAt: { $exists: false }, status: 'available' })
      .limit(limit);
  }

  async compare(ids: string[]) {
    return this.roomModel.find({ _id: { $in: ids.slice(0, 3) }, deletedAt: { $exists: false } });
  }

  async update(id: string, landlordId: string, dto: UpdateRoomDto) {
    const room = await this.assertOwnership(id, landlordId);
    Object.assign(room, dto);
    if (dto.availableFrom) room.availableFrom = new Date(dto.availableFrom);
    if (dto.lat !== undefined || dto.lng !== undefined) {
      room.geo = {
        type: 'Point',
        coordinates: [dto.lng ?? room.geo.coordinates[0], dto.lat ?? room.geo.coordinates[1]],
      };
    }
    await room.save();
    return room;
  }

  async remove(id: string, landlordId: string) {
    const room = await this.assertOwnership(id, landlordId);
    room.deletedAt = new Date();
    await room.save();
  }

  async setAvailability(id: string, landlordId: string, status: 'available' | 'rented' | 'inactive') {
    const room = await this.assertOwnership(id, landlordId);
    room.status = status;
    await room.save();
    return room;
  }

  async addPhotos(id: string, landlordId: string, photoPaths: string[]) {
    const room = await this.assertOwnership(id, landlordId);
    room.photos.push(...photoPaths);
    if (room.photos.length > 8) room.photos = room.photos.slice(0, 8);
    await room.save();
    return room;
  }

  async removePhoto(id: string, landlordId: string, index: number) {
    const room = await this.assertOwnership(id, landlordId);
    room.photos.splice(index, 1);
    await room.save();
    return room;
  }

  findPendingVerification() {
    return this.roomModel
      .find({ verificationStatus: 'pending', deletedAt: { $exists: false } })
      .populate('landlordId', 'fullName email');
  }

  findForLandlord(landlordId: string) {
    return this.roomModel
      .find({ landlordId, deletedAt: { $exists: false } })
      .sort({ createdAt: -1 });
  }

  findAllForAdmin() {
    return this.roomModel
      .find({ deletedAt: { $exists: false } })
      .sort({ createdAt: -1 })
      .populate('landlordId', 'fullName email');
  }

  async adminRemove(id: string) {
    const room = await this.roomModel.findOne({ _id: id, deletedAt: { $exists: false } });
    if (!room) throw new NotFoundException('Room not found');
    room.deletedAt = new Date();
    await room.save();
  }

  async setVerification(id: string, approve: boolean) {
    const room = await this.roomModel.findOne({ _id: id, deletedAt: { $exists: false } });
    if (!room) throw new NotFoundException('Room not found');
    room.verificationStatus = approve ? 'approved' : 'rejected';
    room.verified = approve;
    await room.save();
    return room;
  }

  async incrementReportCount(id: string) {
    await this.roomModel.updateOne({ _id: id }, { $inc: { reportCount: 1 } });
  }

  async recomputeRating(roomId: string | Types.ObjectId, rating: number, ratingCount: number) {
    await this.roomModel.updateOne({ _id: roomId }, { rating, ratingCount });
  }

  async refreshNewBadges() {
    const cutoff = new Date(Date.now() - NEW_BADGE_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    await this.roomModel.updateMany({ badge: 'New', createdAt: { $lt: cutoff } }, { $unset: { badge: 1 } });
  }

  private async assertOwnership(id: string, landlordId: string) {
    const room = await this.roomModel.findOne({ _id: id, deletedAt: { $exists: false } });
    if (!room) throw new NotFoundException('Room not found');
    if (room.landlordId.toString() !== landlordId) {
      throw new ForbiddenException('You do not own this listing');
    }
    return room;
  }
}
