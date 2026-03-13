import {
  Injectable,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
  NotFoundException, 
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Hotel, HotelDocument } from '../schemas/hotel.schema';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { LoginHotelDto } from './dto/login-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@Injectable()
export class HotelService {
  constructor(
    @InjectModel(Hotel.name) private hotelModel: Model<HotelDocument>,
    private readonly jwtService: JwtService,
  ) {}

  private async generateUniqueAppID(): Promise<string> {
    let appID: string;
    let existing: HotelDocument | null;

    do {
      appID = Math.floor(100000 + Math.random() * 900000).toString();
      existing = await this.hotelModel.findOne({ appID });
    } while (existing);

    return appID;
  }

  async register(createHotelDto: CreateHotelDto) {
    const {
      hotel_name,
      industry,
      owner_name,
      email,
      password,
      confirm_password,
      phone_number,
      address,
      logo,
      users,
    } = createHotelDto;

    if (password !== confirm_password) {
      throw new BadRequestException('Passwords do not match');
    }

    const existing = await this.hotelModel.findOne({ email });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const appID = await this.generateUniqueAppID();
    
    const eventText = hotel_name;

    const hotel = new this.hotelModel({
      hotel_name,
      industry,
      owner_name,
      email,
      password: hashedPassword,
      appID,
      phone_number,
      address,
      logo,
      users: users || [],
      wristbandEventText: eventText, 
    });

    await hotel.save();

    return {
      hotel_name: hotel.hotel_name,
      industry: hotel.industry,
      owner_name: hotel.owner_name,
      email: hotel.email,
      appID: hotel.appID,
      phone_number: hotel.phone_number,
      address: hotel.address,
      logo: hotel.logo,
      users: hotel.users,
      wristbandColor1: hotel.wristbandColor1,
      wristbandColor2: hotel.wristbandColor2,
      wristbandEventText: hotel.wristbandEventText,
      wristbandLogo: hotel.wristbandLogo,
      wristbandBackground: hotel.wristbandBackground,
      wristbandBackgroundPositionX: hotel.wristbandBackgroundPositionX,
      wristbandBackgroundPositionY: hotel.wristbandBackgroundPositionY,
    };
  }

  async login(loginDto: LoginHotelDto) {
    const { email, password } = loginDto;

    const hotel = await this.hotelModel.findOne({ email });
    if (!hotel) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, hotel.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    const payload = { sub: hotel._id, email: hotel.email, appID: hotel.appID };
    const token = this.jwtService.sign(payload);
    
    return {
      access_token: token,
      hotel: {
        hotel_name: hotel.hotel_name,
        email: hotel.email,
        appID: hotel.appID, 
        phone_number: hotel.phone_number, 
        address: hotel.address, 
        logo: hotel.logo,
        owner_name: hotel.owner_name,
        industry: hotel.industry,
        wristbandColor1: hotel.wristbandColor1,
        wristbandColor2: hotel.wristbandColor2,
        wristbandEventText: hotel.wristbandEventText,
        wristbandLogo: hotel.wristbandLogo,
        wristbandBackground: hotel.wristbandBackground,
        wristbandBackgroundPositionX: hotel.wristbandBackgroundPositionX,
        wristbandBackgroundPositionY: hotel.wristbandBackgroundPositionY,
      },
    };
  }
  
  
  /**
   * Retrieves hotel profile details by ID, excluding the password.
   * @param hotelId The MongoDB ObjectId of the hotel.
   */
  async getHotelProfile(hotelId: string) {
    return this.hotelModel.findById(hotelId).select('-password');
  }

  /**
   * Updates hotel profile details by ID.
   * @param hotelId The MongoDB ObjectId of the hotel.
   * @param updateData The data to update.
   */
  async updateHotelProfile(hotelId: string, updateData: UpdateHotelDto) {
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
      delete updateData.confirm_password;
    }

    const updatedHotel = await this.hotelModel
      .findByIdAndUpdate(hotelId, updateData, { new: true })
      .select('-password');
      
    if (!updatedHotel) {
      throw new NotFoundException('Hotel profile not found for update');
    }
    
    return {
        hotel_name: updatedHotel.hotel_name,
        industry: updatedHotel.industry,
        owner_name: updatedHotel.owner_name,
        email: updatedHotel.email,
        appID: updatedHotel.appID,
        phone_number: updatedHotel.phone_number,
        address: updatedHotel.address,
        logo: updatedHotel.logo,
        wristbandColor1: updatedHotel.wristbandColor1,
        wristbandColor2: updatedHotel.wristbandColor2,
        wristbandEventText: updatedHotel.wristbandEventText,
        wristbandLogo: updatedHotel.wristbandLogo,
        wristbandBackground: updatedHotel.wristbandBackground,
        wristbandBackgroundPositionX: updatedHotel.wristbandBackgroundPositionX,
        wristbandBackgroundPositionY: updatedHotel.wristbandBackgroundPositionY,
    };
  }
  

  async findByAppIDAndEmail(appID: string, email: string) {
    return this.hotelModel
      .findOne({
        appID,
        $or: [
          { email }, 
          { users: email }, 
        ],
      })
      .select('-password'); 
  }
}