// src/hotel/dto/login-hotel.dto.ts
import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginHotelDto {
  @ApiProperty({ example: 'hotel@example.com', description: 'Email address of the hotel' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: 'Password (minimum 6 characters)' })
  @IsString()
  @MinLength(6)
  password: string;
}
