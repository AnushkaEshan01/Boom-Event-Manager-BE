import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HotelDocument = Hotel & Document;

@Schema({ timestamps: true })
export class Hotel {
  @Prop({ required: true })
  hotel_name: string;

  @Prop({ required: true }) 
  industry: string; 

  @Prop({ required: true }) 
  owner_name: string; 

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true, unique: true })
  appID: string;

  @Prop({ required: true })
  phone_number: string;

  @Prop({ required: true })
  address: string;

  @Prop()
  logo: string; 

  @Prop({ type: [String], default: [] })
  users: string[]; 
  
  @Prop({ default: '#3b82f6' }) 
  wristbandColor1: string;

  @Prop({ default: '#10b981' }) 
  wristbandColor2: string;

  @Prop()
  wristbandEventText: string; 

  @Prop({ type: String, default: null }) 
  wristbandLogo: string | null;

  @Prop({ type: String, default: null })
  wristbandBackground: string | null;

  @Prop({ default: '50%' })
  wristbandBackgroundPositionX: string;

  @Prop({ default: '50%' })
  wristbandBackgroundPositionY: string;
}

export const HotelSchema = SchemaFactory.createForClass(Hotel);