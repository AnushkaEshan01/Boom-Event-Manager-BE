import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  NotFoundException,
  Query,
  BadRequestException,
  Patch, 
  UseGuards, 
  Request,
} from '@nestjs/common';
import { HotelService } from './hotel.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { LoginHotelDto } from './dto/login-hotel.dto';
import { AuthGuard } from '../auth/auth.guard';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@Controller('hotel')
export class HotelController {
  constructor(private readonly hotelService: HotelService) {}

  @Post('register')
  async register(@Body() createHotelDto: CreateHotelDto) {
    return this.hotelService.register(createHotelDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginHotelDto) {
    return this.hotelService.login(loginDto);
  }
  

  @UseGuards(AuthGuard) 
  @Get('profile')
  async getProfile(@Request() req) {
    const hotelId = req.user.sub;
    
    const hotel = await this.hotelService.getHotelProfile(hotelId); 
    if (!hotel) {
      throw new NotFoundException('Hotel profile not found');
    }
    return hotel;
  }

  @UseGuards(AuthGuard)
  @Patch('profile')
  async updateProfile(@Request() req, @Body() updateHotelDto: UpdateHotelDto) {
    const hotelId = req.user.sub; 
    const updatedHotel = await this.hotelService.updateHotelProfile(
      hotelId,
      updateHotelDto,
    );

    if (!updatedHotel) {
      throw new NotFoundException('Hotel profile not found');
    }

    return updatedHotel;
  }
  

  @Get('by-appid/:appID')
  async getHotelByAppID(
    @Param('appID') appID: string,
    @Query('email') email: string, 
  ) {
    if (!email) {
      throw new BadRequestException('Email query parameter is required');
    }

    const hotel = await this.hotelService.findByAppIDAndEmail(appID, email);
    if (!hotel) {
      throw new NotFoundException('Hotel not found or email not authorized');
    }
    return hotel;
  }
}