import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserRole = 'renter' | 'landlord' | 'admin';

@Schema({ timestamps: true })
export class User extends Document {
  declare _id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ required: true, enum: ['renter', 'landlord', 'admin'], default: 'renter' })
  role: UserRole;

  @Prop()
  avatarUrl?: string;

  @Prop({ default: false })
  idVerified: boolean;

  @Prop()
  responseTime?: string;

  @Prop()
  responseRate?: number;

  @Prop()
  about?: string;

  @Prop({ type: [String], default: [] })
  preferredAreas: string[];

  @Prop()
  budgetMin?: number;

  @Prop()
  budgetMax?: number;

  @Prop({
    type: {
      email: { type: Boolean, default: true },
      priceDrops: { type: Boolean, default: true },
      newMessages: { type: Boolean, default: true },
    },
    default: () => ({ email: true, priceDrops: true, newMessages: true }),
  })
  notificationSettings: { email: boolean; priceDrops: boolean; newMessages: boolean };

  @Prop({ default: 0 })
  profileCompletion: number;

  @Prop({ type: Number, default: 0 })
  rating: number;

  @Prop({ type: Number, default: 0 })
  ratingCount: number;

  @Prop({ default: false })
  isBanned: boolean;

  @Prop()
  refreshTokenHash?: string;

  @Prop()
  resetTokenHash?: string;

  @Prop()
  resetTokenExpiresAt?: Date;

  @Prop()
  deletedAt?: Date;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Every endpoint that ever serializes a User document (directly, via populate, or nested
// in another document) goes through this — so it's the single place that must strip
// secrets and normalize `id` (the frontend's AuthUser type relies on `id`, while most
// other code compares populated refs via `_id`; keeping both avoids reintroducing this bug).
UserSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc: unknown, ret: any) => {
    delete ret.passwordHash;
    delete ret.refreshTokenHash;
    delete ret.resetTokenHash;
    delete ret.resetTokenExpiresAt;
    return ret;
  },
});

UserSchema.pre('save', function (next) {
  const user = this as User;
  let filled = 0;
  const fields = [user.avatarUrl, user.phone, user.about, user.preferredAreas?.length, user.budgetMin];
  fields.forEach((f) => {
    if (f) filled += 1;
  });
  user.profileCompletion = Math.round((filled / fields.length) * 100);
  next();
});
