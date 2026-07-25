import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ _id: false })
class UnreadCount {
  @Prop({ default: 0 })
  renter: number;

  @Prop({ default: 0 })
  landlord: number;
}

@Schema({ timestamps: true })
export class Conversation extends Document {
  declare _id: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  renterId: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  landlordId: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Room', required: true })
  roomId: Types.ObjectId;

  @Prop()
  lastMessage?: string;

  @Prop()
  lastMessageAt?: Date;

  @Prop({ type: UnreadCount, default: () => ({ renter: 0, landlord: 0 }) })
  unreadCount: UnreadCount;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
ConversationSchema.index({ renterId: 1, landlordId: 1, roomId: 1 }, { unique: true });
