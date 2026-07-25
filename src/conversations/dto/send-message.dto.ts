import { IsString, MinLength } from 'class-validator';

export class SendMessageDto {
  @MinLength(1) @IsString() text: string;
}
