import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

class RoomRulesDto {
  @IsOptional() @IsBoolean() smokingAllowed?: boolean;
  @IsOptional() @IsBoolean() petsAllowed?: boolean;
  @IsOptional() @IsBoolean() visitorsAllowed?: boolean;
}

export class CreateRoomDto {
  @IsString() @MaxLength(60) title: string;
  @IsString() description: string;
  @IsNumber() price: number;
  @IsOptional() @IsBoolean() negotiable?: boolean;
  @IsOptional() @IsString() utilities?: string;

  @IsString() location: string;
  @IsString() area: string;
  @IsOptional() @IsString() ward?: string;
  @IsOptional() @IsNumber() lat?: number;
  @IsOptional() @IsNumber() lng?: number;

  @IsIn(['Single', 'Shared', 'Studio', '1BHK', '2BHK', '3BHK+']) type: string;
  @IsOptional() @IsNumber() sqft?: number;

  @IsOptional() @IsArray() @IsString({ each: true }) amenities?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => RoomRulesDto)
  rules?: RoomRulesDto;

  @IsOptional() @IsIn(['Any', 'Male', 'Female']) preferredTenantGender?: string;
  @IsDateString() availableFrom: string;
}
