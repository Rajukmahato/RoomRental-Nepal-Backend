import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SupportMessage, SupportMessageSchema } from './schemas/support-message.schema';
import { SupportService } from './support.service';
import { SupportController } from './support.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: SupportMessage.name, schema: SupportMessageSchema }])],
  controllers: [SupportController],
  providers: [SupportService],
  exports: [SupportService],
})
export class SupportModule {}
