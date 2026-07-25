import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {}

  async create(data: { fullName: string; email: string; phone: string; password: string; role: 'renter' | 'landlord' }) {
    const existing = await this.userModel.findOne({ email: data.email.toLowerCase() });
    if (existing) throw new ConflictException('An account with this email already exists');

    const passwordHash = await bcrypt.hash(data.password, 12);
    return this.userModel.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      passwordHash,
      role: data.role,
    });
  }

  findByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase(), deletedAt: { $exists: false } });
  }

  async findById(id: string | Types.ObjectId) {
    const user = await this.userModel.findOne({ _id: id, deletedAt: { $exists: false } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    const user = await this.findById(id);
    Object.assign(user, dto);
    await user.save();
    return user;
  }

  async setAvatar(id: string, avatarUrl: string) {
    const user = await this.findById(id);
    user.avatarUrl = avatarUrl;
    await user.save();
    return user;
  }

  async softDelete(id: string) {
    await this.userModel.updateOne({ _id: id }, { deletedAt: new Date() });
  }

  findAll() {
    return this.userModel.find({ deletedAt: { $exists: false } }).select('-passwordHash -refreshTokenHash');
  }

  async setBanned(id: string, isBanned: boolean) {
    const user = await this.findById(id);
    user.isBanned = isBanned;
    await user.save();
    return user;
  }

  async setPasswordHash(id: string | Types.ObjectId, passwordHash: string) {
    await this.userModel.updateOne({ _id: id }, { passwordHash });
  }

  async recomputeRating(userId: string | Types.ObjectId, rating: number, ratingCount: number) {
    await this.userModel.updateOne({ _id: userId }, { rating, ratingCount });
  }

  async updateResponseMetrics(userId: string | Types.ObjectId, responseTime: string, repliedWithinDay: boolean) {
    const user = await this.userModel.findById(userId);
    if (!user) return;
    user.responseTime = responseTime;
    const previousRate = user.responseRate ?? 100;
    user.responseRate = Math.round(previousRate * 0.8 + (repliedWithinDay ? 100 : 0) * 0.2);
    await user.save();
  }

  async setRefreshTokenHash(userId: string | Types.ObjectId, refreshTokenHash: string | null) {
    if (refreshTokenHash) {
      await this.userModel.updateOne({ _id: userId }, { $set: { refreshTokenHash } });
    } else {
      await this.userModel.updateOne({ _id: userId }, { $unset: { refreshTokenHash: 1 } });
    }
  }

  async createPasswordResetToken(email: string): Promise<string | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const token = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenHash = resetTokenHash;
    user.resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    return token;
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await this.userModel.findOne({
      resetTokenHash,
      resetTokenExpiresAt: { $gt: new Date() },
      deletedAt: { $exists: false },
    });
    if (!user) {
      throw new NotFoundException('This reset link is invalid or has expired');
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetTokenHash = undefined;
    user.resetTokenExpiresAt = undefined;
    user.refreshTokenHash = undefined;
    await user.save();
  }
}
