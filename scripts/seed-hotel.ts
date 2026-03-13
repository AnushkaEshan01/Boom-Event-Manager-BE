import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { HotelService } from '../src/hotel/hotel.service';
import { CreateHotelDto } from '../src/hotel/dto/create-hotel.dto';

async function bootstrap() {
  const appContext = await NestFactory.createApplicationContext(AppModule);
  const hotelService = appContext.get(HotelService);

  const hotelData: CreateHotelDto = {
    hotel_name: 'Sample Hotel',
    industry: 'Hotel',
    owner_name: 'Jane Smith',
    email: 'hotel@gmail.com',
    password: 'hotel123',
    confirm_password: 'hotel123',
    phone_number: '+94123456789',
    address: '123 Main Street, Colombo',
    logo: 'https://example.com/logo.png',
  };

  try {
    const hotel = await hotelService.register(hotelData);
    console.log('Hotel saved:', hotel);
  } catch (error) {
    console.error('Error saving hotel:', error.message);
  } finally {
    await appContext.close();
  }
}

bootstrap();
