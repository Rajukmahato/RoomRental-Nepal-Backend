import { IsIn, IsMongoId, IsNumber, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @IsIn(['room', 'landlord']) targetType: 'room' | 'landlord';
  @IsMongoId() targetId: string;
  @IsNumber() @Min(1) @Max(5) rating: number;
  @IsString() text: string;
}
