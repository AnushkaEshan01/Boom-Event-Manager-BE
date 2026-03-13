import {
  IsString,
  IsEmail,
  MinLength,
  IsOptional,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateHotelDto {
  @ApiProperty({ example: 'Sample Hotel' })
  @IsString()
  hotel_name: string;

  @ApiProperty({ example: 'hotel' })
  @IsString()
  industry: string;

  @ApiProperty({ example: 'John Doe', description: 'Name of the hotel owner/manager' })
  @IsString()
  owner_name: string;

  @ApiProperty({ example: 'hotel@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  confirm_password: string;

  @ApiProperty({ example: '+94123456789' })
  @IsString()
  phone_number: string;

  @ApiProperty({ example: '123 Main Street, Colombo' })
  @IsString()
  address: string;

  @ApiProperty({
    example: 'https://example.com/logo.png',
    description: 'Optional logo URL',
    required: false,
  })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({
    example: ['user1@example.com', 'user2@example.com'],
    description: 'Optional list of user emails attached to the hotel',
    required: false,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsEmail({}, { each: true }) 
  users?: string[];
}
