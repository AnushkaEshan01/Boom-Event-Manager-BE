// src/hotel/hotel.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HotelService } from './hotel.service';
import { HotelController } from './hotel.controller';
import { Hotel, HotelSchema } from '../schemas/hotel.schema';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.register({
      secret: 'your-secret-key', // replace with env variable (MUST match secret in auth.guard.ts)
      signOptions: { expiresIn: '1h' },
    }),
    MongooseModule.forFeature([{ name: Hotel.name, schema: HotelSchema }]),
  ],
  providers: [HotelService],
  controllers: [HotelController],
})
export class HotelModule {}