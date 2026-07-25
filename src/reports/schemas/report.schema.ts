import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type ReportStatus = 'open' | 'resolved';

@Schema({ timestamps: true })
export class Report extends Document {
  declare _id: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Room', required: true })
  roomId: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  reporterId: Types.ObjectId;

  @Prop({ required: true })
  reason: string;

  @Prop({ enum: ['open', 'resolved'], default: 'open' })
  status: ReportStatus;

  declare createdAt: Date;
}

export const ReportSchema = SchemaFactory.createForClass(Report);
