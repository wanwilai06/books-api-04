import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

// นำเข้า PrismaModule เพื่อใช้บริการเชื่อมต่อฐานข้อมูล
@Module({
  imports: [PrismaModule],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}