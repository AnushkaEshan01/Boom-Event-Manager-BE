import { Controller, Post, Body, Put, Param, Get, UseGuards, Request } from '@nestjs/common';
import { GuestService } from './guest.service';
import { CreateGuestDto } from './dto/create-guest.dto';
import { UpdateGuestDto } from './dto/update-guest.dto';
import { GuestDocument } from '../schemas/guest.schema';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('Guests')
@Controller('guests')
@UseGuards(AuthGuard) 
@ApiBearerAuth() 
export class GuestController {
  constructor(private readonly guestService: GuestService) {}

  private getHotelAppIDFromAuth(req: any): string {
    return req.user.appID; 
  }

  @Post()
  @ApiOperation({ summary: 'Create a new guest with QR code' })
  create(
    @Body() createGuestDto: CreateGuestDto,
    @Request() req: any, 
  ): Promise<GuestDocument> {
    const hotelAppID = this.getHotelAppIDFromAuth(req);
    return this.guestService.create(createGuestDto, hotelAppID);
  }

  @Put(':guestID')
  @ApiOperation({ summary: 'Update guest by guestID' })
  update(
    @Param('guestID') guestID: string,
    @Body() updateGuestDto: UpdateGuestDto,
    @Request() req: any,
  ): Promise<GuestDocument> {
    const hotelAppID = this.getHotelAppIDFromAuth(req);
    return this.guestService.updateByGuestID(
      guestID,
      updateGuestDto,
      hotelAppID,
    );
  }

  @Get(':guestID')
  @ApiOperation({ summary: 'Get guest by guestID' })
  getByGuestID(
    @Param('guestID') guestID: string,
    @Request() req: any,
  ): Promise<GuestDocument> {
    const hotelAppID = this.getHotelAppIDFromAuth(req);
    return this.guestService.getByGuestID(guestID, hotelAppID);
  }

  @Get('child/:childID')
  @ApiOperation({ summary: 'Get guest by childID' })
  getByChildID(
    @Param('childID') childID: string,
    @Request() req: any,
  ): Promise<GuestDocument> {
    const hotelAppID = this.getHotelAppIDFromAuth(req);
    return this.guestService.getByChildID(childID, hotelAppID);
  }

  @Get()
  @ApiOperation({ summary: 'Get all guests (for current hotel)' })
  getAll(@Request() req: any): Promise<GuestDocument[]> {
    const hotelAppID = this.getHotelAppIDFromAuth(req);
    return this.guestService.getAll(hotelAppID);
  }
  
  @Get('analytics/monthly')
  @ApiOperation({ summary: 'Get monthly guest and revenue analytics (current month)' })
  getMonthlyAnalytics(@Request() req: any): Promise<any> {
    const hotelAppID = this.getHotelAppIDFromAuth(req);
    
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; 
    
    return this.guestService.getMonthlyAnalytics(
      hotelAppID,
      year,
      month,
    );
  }
}