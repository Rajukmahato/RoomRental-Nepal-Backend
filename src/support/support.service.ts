import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SupportMessage } from './schemas/support-message.schema';

@Injectable()
export class SupportService {
  constructor(@InjectModel(SupportMessage.name) private readonly supportMessageModel: Model<SupportMessage>) {}

  create(userId: string, message: string) {
    return this.supportMessageModel.create({ userId, message });
  }

  findAllForUser(userId: string) {
    return this.supportMessageModel.find({ userId }).sort({ createdAt: -1 });
  }

  findOpen() {
    return this.supportMessageModel.find({ status: 'open' }).sort({ createdAt: -1 }).populate('userId', 'fullName email');
  }

  async setStatus(id: string, status: 'open' | 'resolved') {
    await this.supportMessageModel.updateOne({ _id: id }, { status });
  }
}
