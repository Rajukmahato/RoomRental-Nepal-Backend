import { Transform } from 'class-transformer';
import { IsBooleanString, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryRoomsDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Transform(({ value }) => Number(value)) minPrice?: number;
  @IsOptional() @Transform(({ value }) => Number(value)) maxPrice?: number;

  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : String(value).split(',')))
  type?: string[];

  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : String(value).split(',')))
  amenities?: string[];

  @IsOptional() @IsString() area?: string;
  @IsOptional() @IsBooleanString() verifiedOnly?: string;

  @IsOptional()
  @IsIn(['newest', 'price-asc', 'price-desc', 'rating'])
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'rating';

  @IsOptional() @IsInt() @Min(1) @Transform(({ value }) => Number(value)) page?: number;
  @IsOptional() @IsInt() @Min(1) @Transform(({ value }) => Number(value)) limit?: number;
}
