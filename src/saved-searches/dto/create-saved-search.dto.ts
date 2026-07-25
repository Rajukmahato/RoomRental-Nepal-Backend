import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateSavedSearchDto {
  @IsObject() queryParams: Record<string, unknown>;
  @IsOptional() @IsString() label?: string;
  @IsOptional() @IsBoolean() alertOnPriceDrop?: boolean;
}
