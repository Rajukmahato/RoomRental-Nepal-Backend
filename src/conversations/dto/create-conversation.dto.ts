import { IsMongoId } from 'class-validator';

export class CreateConversationDto {
  @IsMongoId() roomId: string;
  @IsMongoId() landlordId: string;
}
