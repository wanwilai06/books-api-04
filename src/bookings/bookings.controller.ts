import {BadRequestException,Body,Controller,Delete,Get,HttpCode,Param,ParseIntPipe,Patch,Post,Query,} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { Booking, RoomCode } from './bookings.data.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

const MAX_LIMIT = 50; // กำหนดค่าจำนวนสูงสุดในการค้นหา
const ALLOWED_ROOMS: RoomCode[] = ['R301', 'R302', 'R401', 'R402'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// ฟังก์ชันตรวจสอบความถูกต้องของรูปแบบวันที่ (YYYY-MM-DD)
function isValidDateString(value: string): boolean {
  if (!DATE_REGEX.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function validatePayload(
  payload: Partial<CreateBookingDto>,
  requireAll: boolean,
) {
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ room มา -> เช็กว่าอยู่ในห้องที่อนุญาติมั้ย
  if (requireAll || payload.room !== undefined) {
    if (!ALLOWED_ROOMS.includes(payload.room as RoomCode)) {
      throw new BadRequestException(
        'room ต้องเป็น R301, R302, R401 หรือ R402 เท่านั้น',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ bookedBy มา -> เช็กว่าเป็น string ความยาว 1-80 มั้ย
  if (requireAll || payload.bookedBy !== undefined) {
    if (
      typeof payload.bookedBy !== 'string' ||
      payload.bookedBy.trim().length < 1 ||
      payload.bookedBy.length > 80
    ) {
      throw new BadRequestException(
        'bookedBy ต้องเป็นข้อความความยาว 1 ถึง 80 อักขระ',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ date มา -> เช็กว่าเป็น string รูปแบบ YYYY-MM-DD มั้ย
  if (requireAll || payload.date !== undefined) {
    if (typeof payload.date !== 'string' || !isValidDateString(payload.date)) {
      throw new BadRequestException('date ต้องเป็นข้อความรูปแบบ YYYY-MM-DD');
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ startHour มา -> เช็กว่าเป็นจำนวนเต็มตั้งแต่ 8 ถึง 18 มั้ย
  if (requireAll || payload.startHour !== undefined) {
    if (
      !Number.isInteger(payload.startHour) ||
      (payload.startHour as number) < 8 ||
      (payload.startHour as number) > 18
    ) {
      throw new BadRequestException(
        'startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 18',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ hours มา -> เช็กว่าเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4 มั้ย
  if (requireAll || payload.hours !== undefined) {
    if (
      !Number.isInteger(payload.hours) ||
      (payload.hours as number) < 1 ||
      (payload.hours as number) > 4
    ) {
      throw new BadRequestException(
        'hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4',
      );
    }
  }
}

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query('room') room?: string,
    @Query('date') date?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > MAX_LIMIT
    ) {
      throw new BadRequestException(
        `limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`,
      );
    }
    // ถ้ามีการส่งค่า room มา -> เช็กว่าเป็นห้องที่อนุญาติมั้ย
    if (room !== undefined && !ALLOWED_ROOMS.includes(room as RoomCode)) {
      throw new BadRequestException(
        'room ต้องเป็น R301, R302, R401 หรือ R402 เท่านั้น',
      );
    }
    
    if (date !== undefined && !isValidDateString(date)) {
      throw new BadRequestException('date ต้องเป็นข้อความรูปแบบ YYYY-MM-DD');
    }

    return this.bookingsService.findAll(
      room as RoomCode | undefined,
      date,
      pageNumber,
      limitNumber,
    );
  }
  // การค้นหาข้อมูลตามคำค้น q  
  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.bookingsService.search(q) };
  }
  // การค้นหาข้อมูลตาม id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }
  // การสร้างข้อมูล
  @Post()
  create(@Body() dto: CreateBookingDto) {
    validatePayload(dto, true);
    return this.bookingsService.create(dto as Omit<Booking, 'id'>);
  }
  // การแก้ไขข้อมูลบางส่วน
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookingDto,
  ) {
    validatePayload(dto, false);
    return this.bookingsService.update(id, dto);
  }
  // การลบข้อมูล
  @Delete(':id')
  // กำหนด HTTP status code เป็น 204 No Content
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookingsService.remove(id);
  }
}