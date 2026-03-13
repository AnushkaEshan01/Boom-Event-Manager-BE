import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type GuestDocument = Guest & Document;

export enum GuestType {
  INDIVIDUAL = 'individual',
  TEAM = 'team',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
}

export interface Child {
  childID: string;
  qrCode: string;
}

export class BillItem {
  @Prop({ required: true })
  event: string;

  @Prop({ required: true, min: 1 })
  noOfPerson: number;

  @Prop({ required: true, min: 0 })
  price: number;
}

@Schema()
export class Child {
  @Prop({ required: true })
  childID: string;

  @Prop({ required: true })
  qrCode: string;
}

export const ChildSchema = SchemaFactory.createForClass(Child);


@Schema({ timestamps: true })
export class Guest {
  @Prop({ required: true, index: true })
  hotelAppID: string; 
  
  @Prop({ unique: true })
  guestID: string;

  @Prop({ required: true, enum: GuestType })
  type: GuestType;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  NIC: string;

  @Prop({ required: true })
  contactNumber: string;

  @Prop({ required: false })
  noOfChildren?: number;

  @Prop({ type: [ChildSchema], default: [] })
  children?: Child[];

  @Prop()
  qrCode: string;

  @Prop({ type: [BillItem], default: [] })
  bill: BillItem[];

  @Prop({ default: 0 })
  total: number;

  @Prop({ enum: PaymentStatus, default: PaymentStatus.PENDING })
  paymentStatus: PaymentStatus;
}

export const GuestSchema = SchemaFactory.createForClass(Guest);

GuestSchema.pre<GuestDocument>('save', async function (next) {
  this.total = this.bill.reduce((sum, item) => sum + item.price, 0);
  next();
});