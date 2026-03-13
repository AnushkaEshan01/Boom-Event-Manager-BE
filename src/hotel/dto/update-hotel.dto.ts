import {
  IsString,
  IsEmail,
  MinLength,
  IsOptional,
  IsArray,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateHotelDto {
  @ApiProperty({ example: 'New Sample Hotel', required: false })
  @IsOptional()
  @IsString()
  hotel_name?: string;

  @ApiProperty({ example: 'resort', required: false })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiProperty({ example: 'Jane Doe', required: false })
  @IsOptional()
  @IsString()
  owner_name?: string;

  @ApiProperty({ example: 'new.hotel@example.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'newpassword456', required: false })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;
  
  @ApiProperty({ example: 'newpassword456', required: false })
  @IsOptional()
  @IsString()
  @MinLength(6)
  confirm_password?: string;

  @ApiProperty({ example: '+94719876543', required: false })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiProperty({ example: '456 Second Street, Galle', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    example: 'https://example.com/new_logo.png',
    required: false,
  })
  @IsOptional()
  @IsString()
  logo?: string | null; 

  @ApiProperty({
    example: ['user3@example.com'],
    required: false,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsEmail({}, { each: true })
  users?: string[];

  @ApiProperty({ example: '#3b82f6', required: false })
  @IsOptional()
  @IsString()
  wristbandColor1?: string;

  @ApiProperty({ example: '#10b981', required: false })
  @IsOptional()
  @IsString()
  wristbandColor2?: string;

  @ApiProperty({ example: 'SUMMER FEST 2026', required: false })
  @IsOptional()
  @IsString()
  wristbandEventText?: string;

  @ApiProperty({ example: 'https://cdn.example.com/logo.png', required: false })
  @IsOptional()
  @IsString()
  wristbandLogo?: string | null; 

  @ApiProperty({ example: 'https://cdn.example.com/pattern.jpg', required: false })
  @IsOptional()
  @IsString()
  wristbandBackground?: string | null;
  
  @ApiProperty({ example: '50%', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^-?\d+%$/) 
  wristbandBackgroundPositionX?: string;

  @ApiProperty({ example: '50%', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^-?\d+%$/) 
  wristbandBackgroundPositionY?: string;
}