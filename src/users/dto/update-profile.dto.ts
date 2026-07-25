import { IsArray, IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class NotificationSettingsDto {
  @IsOptional() @IsBoolean() email?: boolean;
  @IsOptional() @IsBoolean() priceDrops?: boolean;
  @IsOptional() @IsBoolean() newMessages?: boolean;
}

export class UpdateProfileDto {
  @IsOptional() @IsNotEmpty() @IsString() fullName?: string;
  @IsOptional() @IsNotEmpty() @IsString() phone?: string;
  @IsOptional() @IsString() about?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) preferredAreas?: string[];
  @IsOptional() @IsNumber() budgetMin?: number;
  @IsOptional() @IsNumber() budgetMax?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => NotificationSettingsDto)
  notificationSettings?: NotificationSettingsDto;
}
