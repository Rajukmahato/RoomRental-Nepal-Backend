import { Controller, Get, Param } from '@nestjs/common';
import { LandlordsService } from './landlords.service';

@Controller('landlords')
export class LandlordsController {
  constructor(private readonly landlordsService: LandlordsService) {}

  @Get(':id')
  profile(@Param('id') id: string) {
    return this.landlordsService.findProfile(id);
  }

  @Get(':id/listings')
  listings(@Param('id') id: string) {
    return this.landlordsService.findListings(id);
  }
}
