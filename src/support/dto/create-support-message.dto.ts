import { IsString, MinLength } from 'class-validator';

export class CreateSupportMessageDto {
  @IsString() @MinLength(1) message: string;
}
