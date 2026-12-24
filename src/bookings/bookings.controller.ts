import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateBookingSchema,
  UpdateBookingSchema,
  QueryBookingsSchema,
  SearchBookingsSchema,
  type CreateBookingDto,
  type UpdateBookingDto,
  type QueryBookingsDto,
  type SearchBookingsDto,
} from './schemas/booking.schema.js';

// Controller สำหรับจัดการเส้นทาง (routes) ของการจอง
@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) { }

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBookingsSchema))
    query: QueryBookingsDto,  // ตรวจสอบความถูกต้องของ query parameters
  ) {
    return this.bookingsService.findAll(
      query.room,
      query.bookingCode,
      query.page,
      query.limit,
    );
  }
  // เส้นทางสำหรับค้นหาการจองโดยใช้คำค้นหา (search query)
  @Get('search')
  search(
    @Query(new ZodValidationPipe(SearchBookingsSchema))
    query: SearchBookingsDto,
  ) {
    return this.bookingsService.search(query.q);
  }
  // เส้นทางสำหรับดึงข้อมูลการจองตาม ID
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }
  // เส้นทางสำหรับสร้างการจองใหม่
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema))
    dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(dto);
  }
  // เส้นทางสำหรับอัปเดตข้อมูลการจองตาม ID
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookingSchema))
    dto: UpdateBookingDto,
  ) {
    return this.bookingsService.update(id, dto);
  }
  // เส้นทางสำหรับลบการจองตาม ID
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.bookingsService.remove(id);
  }
}