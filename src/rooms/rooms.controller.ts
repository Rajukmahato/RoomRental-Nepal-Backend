import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RoomsService } from './rooms.service';
import { ReportsService } from '../reports/reports.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { QueryRoomsDto } from './dto/query-rooms.dto';
import { roomPhotosMulterOptions } from '../uploads/multer.config';
import { User } from '../users/schemas/user.schema';

@Controller('rooms')
export class RoomsController {
  constructor(
    private readonly roomsService: RoomsService,
    private readonly reportsService: ReportsService,
  ) {}

  @Get()
  findAll(@Query() query: QueryRoomsDto) {
    return this.roomsService.findAll(query);
  }

  @Get('compare')
  compare(@Query('ids') ids: string) {
    return this.roomsService.compare((ids ?? '').split(',').filter(Boolean));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('landlord')
  @Get('mine')
  findMine(@CurrentUser() user: User) {
    return this.roomsService.findForLandlord(user._id.toString());
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomsService.findById(id, true);
  }

  @Get(':id/similar')
  similar(@Param('id') id: string) {
    return this.roomsService.findSimilar(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('landlord')
  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateRoomDto) {
    return this.roomsService.create(user._id.toString(), dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('landlord')
  @Patch(':id')
  update(@CurrentUser() user: User, @Param('id') id: string, @Body() dto: UpdateRoomDto) {
    return this.roomsService.update(id, user._id.toString(), dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('landlord')
  @Delete(':id')
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.roomsService.remove(id, user._id.toString());
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('landlord')
  @Patch(':id/availability')
  setAvailability(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body('status') status: 'available' | 'rented' | 'inactive',
  ) {
    return this.roomsService.setAvailability(id, user._id.toString(), status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('landlord')
  @Post(':id/photos')
  @UseInterceptors(FilesInterceptor('photos', 8, roomPhotosMulterOptions))
  addPhotos(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const paths = files.map((f) => `/uploads/rooms/${f.filename}`);
    return this.roomsService.addPhotos(id, user._id.toString(), paths);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('landlord')
  @Delete(':id/photos/:index')
  removePhoto(@CurrentUser() user: User, @Param('id') id: string, @Param('index') index: string) {
    return this.roomsService.removePhoto(id, user._id.toString(), parseInt(index, 10));
  }

  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post(':id/report')
  report(@CurrentUser() user: User, @Param('id') id: string, @Body('reason') reason: string) {
    this.roomsService.incrementReportCount(id);
    return this.reportsService.create(id, user._id.toString(), reason);
  }
}
