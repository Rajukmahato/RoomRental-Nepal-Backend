import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type SupportMessageStatus = 'open' | 'resolved';

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class SupportMessage extends Document {
  declare _id: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  message: string;

  @Prop({ enum: ['open', 'resolved'], default: 'open' })
  status: SupportMessageStatus;

  declare createdAt: Date;
}

export const SupportMessageSchema = SchemaFactory.createForClass(SupportMessage);
