// src/seeder/seeder.service.ts
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { Hotel, HotelDocument } from '../schemas/hotel.schema';
import { CreateHotelDto } from '../hotel/dto/create-hotel.dto';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectModel(Hotel.name) private hotelModel: Model<HotelDocument>,
  ) {}

  // Generate unique 6-digit appID
  private async generateUniqueAppID(): Promise<string> {
    let appID: string;
    let existing: HotelDocument | null;

    do {
      appID = Math.floor(100000 + Math.random() * 900000).toString();
      existing = await this.hotelModel.findOne({ appID });
    } while (existing);

    return appID;
  }

  async seedAll(): Promise<void> {
    this.logger.log('Starting database seeding...');

    // Example hotel data
    const hotelData: CreateHotelDto = {
      hotel_name: 'Sample Hotel',
      industry: 'Hotel',
      owner_name: 'Jane Smith',
      email: 'hotel@gmail.com',
      password: 'hotel123',
      confirm_password: 'hotel123',
      phone_number: '+94123456789',
      address: '123 Main Street, Colombo',
      logo: 'https://www.mantaraymanorhaven.org/logo.png',
      users: ['user1@gmail.com', 'user2@gmail.com'], // 👈 add emails here
    };

    // Check if hotel already exists
    const existing = await this.hotelModel.findOne({ email: hotelData.email });
    if (existing) {
      this.logger.log('Hotel already exists. Skipping seeding.');
      return;
    }

    if (hotelData.password !== hotelData.confirm_password) {
      throw new BadRequestException('Passwords do not match');
    }

    const hashedPassword = await bcrypt.hash(hotelData.password, 10);
    const appID = await this.generateUniqueAppID();

    const hotel = new this.hotelModel({
      hotel_name: hotelData.hotel_name,
      industry: hotelData.industry,
      owner_name: hotelData.owner_name,
      email: hotelData.email,
      password: hashedPassword,
      appID,
      phone_number: hotelData.phone_number,
      address: hotelData.address,
      logo: hotelData.logo,
      users: hotelData.users || [],
    });

    await hotel.save();
    this.logger.log('Hotel seeded successfully!');
  }
}