import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { RoomsModule } from '../rooms/rooms.module';
import { ReportsModule } from '../reports/reports.module';
import { UsersModule } from '../users/users.module';
import { SupportModule } from '../support/support.module';

@Module({
  imports: [RoomsModule, ReportsModule, UsersModule, SupportModule],
  controllers: [AdminController],
})
export class AdminModule {}
