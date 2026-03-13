import { IsEnum, IsNotEmpty, IsOptional, IsNumber, IsArray, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { GuestType, PaymentStatus } from '../../schemas/guest.schema';

export class BillItemDto {
  @IsNotEmpty()
  event: string;

  @IsNumber()
  @Min(1)
  noOfPerson: number;

  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateGuestDto {
  @IsEnum(GuestType)
  type: GuestType;

  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  NIC: string;

  @IsNotEmpty()
  contactNumber: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  noOfChildren?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BillItemDto)
  bill: BillItemDto[];

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;
}