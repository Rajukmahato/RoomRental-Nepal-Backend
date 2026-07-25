import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Report } from './schemas/report.schema';

@Injectable()
export class ReportsService {
  constructor(@InjectModel(Report.name) private readonly reportModel: Model<Report>) {}

  create(roomId: string, reporterId: string, reason: string) {
    return this.reportModel.create({ roomId, reporterId, reason });
  }

  findOpen() {
    return this.reportModel.find({ status: 'open' }).populate('roomId').populate('reporterId', 'fullName email');
  }

  async setStatus(id: string, status: 'open' | 'resolved') {
    await this.reportModel.updateOne({ _id: id }, { status });
  }
}
