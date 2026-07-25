import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type RoomType = 'Single' | 'Shared' | 'Studio' | '1BHK' | '2BHK' | '3BHK+';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type RoomStatus = 'available' | 'rented' | 'inactive';

@Schema({ _id: false })
class GeoPoint {
  @Prop({ type: String, enum: ['Point'], default: 'Point' })
  type: string;

  @Prop({ type: [Number], default: [0, 0] })
  coordinates: [number, number];
}

@Schema({ _id: false })
class RoomRules {
  @Prop({ default: false })
  smokingAllowed: boolean;

  @Prop({ default: false })
  petsAllowed: boolean;

  @Prop({ default: true })
  visitorsAllowed: boolean;
}

@Schema({ timestamps: true })
export class Room extends Document {
  declare _id: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 60 })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  price: number;

  @Prop({ default: false })
  negotiable: boolean;

  @Prop()
  utilities?: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true, trim: true })
  area: string;

  @Prop()
  ward?: string;

  @Prop({ type: GeoPoint, default: () => ({ type: 'Point', coordinates: [0, 0] }) })
  geo: GeoPoint;

  @Prop({ required: true, enum: ['Single', 'Shared', 'Studio', '1BHK', '2BHK', '3BHK+'] })
  type: RoomType;

  @Prop()
  sqft?: number;

  @Prop({ type: [String], default: [] })
  amenities: string[];

  @Prop({ type: RoomRules, default: () => ({ smokingAllowed: false, petsAllowed: false, visitorsAllowed: true }) })
  rules: RoomRules;

  @Prop({ enum: ['Any', 'Male', 'Female'], default: 'Any' })
  preferredTenantGender: 'Any' | 'Male' | 'Female';

  @Prop({ required: true })
  availableFrom: Date;

  @Prop({ type: [String], default: [] })
  photos: string[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  landlordId: Types.ObjectId;

  @Prop({ enum: ['New', 'Featured', 'Best Value'] })
  badge?: string;

  @Prop({ default: false })
  verified: boolean;

  @Prop({ enum: ['pending', 'approved', 'rejected'], default: 'pending' })
  verificationStatus: VerificationStatus;

  @Prop({ enum: ['available', 'rented', 'inactive'], default: 'available' })
  status: RoomStatus;

  @Prop({ default: 0 })
  rating: number;

  @Prop({ default: 0 })
  ratingCount: number;

  @Prop({ default: 0 })
  viewCount: number;

  @Prop({ default: 0 })
  reportCount: number;

  @Prop()
  deletedAt?: Date;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export const RoomSchema = SchemaFactory.createForClass(Room);

RoomSchema.index({ area: 1 });
RoomSchema.index({ type: 1 });
RoomSchema.index({ price: 1 });
RoomSchema.index({ geo: '2dsphere' });
RoomSchema.index({ title: 'text', description: 'text' });

RoomSchema.virtual('available').get(function (this: Room) {
  return this.status === 'available';
});
RoomSchema.set('toJSON', { virtuals: true });
