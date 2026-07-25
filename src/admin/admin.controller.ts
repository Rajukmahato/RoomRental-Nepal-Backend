import { Body, Controller, Delete, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RoomsService } from '../rooms/rooms.service';
import { ReportsService } from '../reports/reports.service';
import { UsersService } from '../users/users.service';
import { SupportService } from '../support/support.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly roomsService: RoomsService,
    private readonly reportsService: ReportsService,
    private readonly usersService: UsersService,
    private readonly supportService: SupportService,
  ) {}

  @Get('rooms')
  allRooms() {
    return this.roomsService.findAllForAdmin();
  }

  @Get('rooms/pending')
  pendingRooms() {
    return this.roomsService.findPendingVerification();
  }

  @Patch('rooms/:id/verify')
  verifyRoom(@Param('id') id: string, @Body('approve') approve: boolean) {
    return this.roomsService.setVerification(id, approve);
  }

  @Delete('rooms/:id')
  deleteRoom(@Param('id') id: string) {
    return this.roomsService.adminRemove(id);
  }

  @Get('reports')
  reports() {
    return this.reportsService.findOpen();
  }

  @Patch('reports/:id')
  updateReport(@Param('id') id: string, @Body('status') status: 'open' | 'resolved') {
    return this.reportsService.setStatus(id, status);
  }

  @Get('users')
  users() {
    return this.usersService.findAll();
  }

  @Patch('users/:id/ban')
  banUser(@Param('id') id: string, @Body('isBanned') isBanned: boolean) {
    return this.usersService.setBanned(id, isBanned);
  }

  @Get('support-messages')
  supportMessages() {
    return this.supportService.findOpen();
  }

  @Patch('support-messages/:id')
  updateSupportMessage(@Param('id') id: string, @Body('status') status: 'open' | 'resolved') {
    return this.supportService.setStatus(id, status);
  }
}
