import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class SavedSearch extends Document {
  declare _id: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Object, required: true })
  queryParams: Record<string, unknown>;

  @Prop()
  label?: string;

  @Prop({ default: 0 })
  resultCountCache: number;

  @Prop({ default: false })
  alertOnPriceDrop: boolean;

  @Prop({ default: () => new Date(0) })
  lastRunAt: Date;

  declare createdAt: Date;
}

export const SavedSearchSchema = SchemaFactory.createForClass(SavedSearch);
