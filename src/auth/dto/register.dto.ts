import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() fullName: string;
  @IsEmail() email: string;
  @IsString() phone: string;
  @MinLength(8) password: string;
  @IsIn(['renter', 'landlord']) role: 'renter' | 'landlord';
}
