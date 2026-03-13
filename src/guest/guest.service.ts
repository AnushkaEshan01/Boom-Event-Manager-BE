import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as QRCode from 'qrcode';

import { Child, Guest, GuestDocument } from '../schemas/guest.schema';
import { CreateGuestDto } from './dto/create-guest.dto';
import { UpdateGuestDto } from './dto/update-guest.dto';

@Injectable()
export class GuestService {
  constructor(
    @InjectModel(Guest.name) private guestModel: Model<GuestDocument>,
  ) {}

  private generateGuestID(): string {
    const random = Math.floor(100000 + Math.random() * 900000);
    return `GUEST-${random}`;
  }

  private generateChildID(): string {
    const random = Math.floor(100000 + Math.random() * 900000);
    return `CHILD-${random}`;
  }

  private async generateQRCode(data: any): Promise<string> {
    return await QRCode.toDataURL(JSON.stringify(data));
  }


  async create(
    createGuestDto: CreateGuestDto,
    hotelAppID: string, 
  ): Promise<GuestDocument> {
    const guestID = this.generateGuestID();

    const createdGuest = new this.guestModel({
      ...createGuestDto,
      guestID,
      hotelAppID,
    });

    if (createGuestDto.type === 'team' && createGuestDto.noOfChildren) {
      const children: Child[] = [];

      for (let i = 0; i < createGuestDto.noOfChildren; i++) {
        const childID = this.generateChildID();

        const childQR = await this.generateQRCode({
          childID,
          guestID,
          type: 'child',
        });

        children.push({
          childID,
          qrCode: childQR,
        });
      }

      createdGuest.children = children;
    }

    await createdGuest.save();

    createdGuest.qrCode = await this.generateQRCode({
      guestID,
      name: createdGuest.name,
      NIC: createdGuest.NIC,
      contactNumber: createdGuest.contactNumber,
      total: createdGuest.total,
      type: createdGuest.type,
    });

    await createdGuest.save();

    return createdGuest;
  }

  async updateByGuestID(
    guestID: string,
    updateGuestDto: UpdateGuestDto,
    hotelAppID: string, 
  ): Promise<GuestDocument> {
    const guest = await this.guestModel.findOneAndUpdate(
      { guestID, hotelAppID }, 
      { $set: updateGuestDto },
      { new: true },
    );

    if (!guest)
      throw new NotFoundException(
        'Guest not found or does not belong to this hotel',
      );

    guest.qrCode = await this.generateQRCode({
      guestID: guest.guestID,
      name: guest.name,
      NIC: guest.NIC,
      contactNumber: guest.contactNumber,
      total: guest.total,
    });

    await guest.save();

    return guest;
  }

  async getByGuestID(
    guestID: string,
    hotelAppID: string, 
  ): Promise<GuestDocument> {
    const guest = await this.guestModel.findOne({ guestID, hotelAppID }); 
    if (!guest)
      throw new NotFoundException(
        'Guest not found or does not belong to this hotel',
      );
    return guest;
  }

  async getByChildID(
    childID: string,
    hotelAppID: string, 
  ): Promise<GuestDocument> {
    const guest = await this.guestModel.findOne({
      'children.childID': childID,
      hotelAppID, 
    });
    if (!guest)
      throw new NotFoundException(
        'Guest not found or does not belong to this hotel',
      );
    return guest;
  }

  async getAll(hotelAppID: string): Promise<GuestDocument[]> {
    return this.guestModel.find({ hotelAppID }); 
  }

  async getMonthlyAnalytics(
    hotelAppID: string,
    year: number,
    month: number,
  ): Promise<any> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); 

    const pipeline = [
  {
    $match: {
      hotelAppID: hotelAppID,
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    },
  },
  {
    $group: {
      _id: {
        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
      },
      guestCount: { $sum: 1 },
      totalRevenue: { $sum: '$total' },
      paidCount: {
        $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0] },
      },
      pendingCount: {
        $sum: { $cond: [{ $eq: ['$paymentStatus', 'pending'] }, 1, 0] },
      },
    },
  },
  { $sort: { _id: 1 as 1 | -1 } }, 
];

    const results = await this.guestModel.aggregate(pipeline).exec();

    const overallStats = results.reduce(
      (acc, item) => {
        acc.totalGuests += item.guestCount;
        acc.totalRevenue += item.totalRevenue;
        acc.totalPaid += item.paidCount;
        acc.totalPending += item.pendingCount;
        return acc;
      },
      {
        totalGuests: 0,
        totalRevenue: 0,
        totalPaid: 0,
        totalPending: 0,
      },
    );

    return {
      dailyData: results,
      overallStats,
    };
  }
}