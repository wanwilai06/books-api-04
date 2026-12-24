import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateBookingDto, UpdateBookingDto } from './schemas/booking.schema.js';
// Service สำหรับจัดการข้อมูลการจอง
@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {} // ใช้ PrismaService สำหรับเชื่อมต่อกับฐานข้อมูล
  // ดึงข้อมูลการจองทั้งหมด(ตามห้องและรหัสการจอง) และรองรับการแบ่งหน้า (pagination)
  async findAll(
    room: string | undefined,
    bookingCode: string | undefined,
    page: number,
    limit: number,
  ) {
    // สร้างเงื่อนไขการค้นหา (where) สำหรับ Prisma query
    const where: Prisma.BookingWhereInput = {}; 
    if (room) where.room = room; // เพิ่มเงื่อนไขการค้นหาตามห้อง
    if (bookingCode) where.bookingCode = bookingCode; // รหัสการจอง

    const [data, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  // ค้นหาการจองโดยใช้คำค้นหา (search query) ในฟิลด์
  async search(q: string) {
    return this.prisma.booking.findMany({
      where: {
        OR: [
          { bookedBy: { contains: q } },
          { room: { contains: q } },
          { bookingCode: { contains: q } },
        ],
      },
      orderBy: { id: 'asc' },
    });
  }
  // ดึงข้อมูลการจองตาม ID และตรวจสอบว่ามีข้อมูลหรือไม่
  async findOne(id: number) {
    const found = await this.prisma.booking.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException(`ไม่พบข้อมูลการจองรหัส ${id}`);
    }
    return found;
  }
  // สร้างการจองใหม่และจัดการข้อผิดพลาดที่เกิดขึ้นจาก Prisma
  async create(input: CreateBookingDto) {
    try {
      return await this.prisma.booking.create({ data: input });
    } catch (error) {
      this.handlePrismaError(error, input.bookingCode);
    }
  }
  // อัปเดตข้อมูลการจองตาม ID และตรวจสอบข้อจำกัดของเวลา
  async update(id: number, changes: UpdateBookingDto) {
    const target = await this.findOne(id);
    const nextStartHour = changes.startHour ?? target.startHour;
    const nextHours = changes.hours ?? target.hours;

    if (nextStartHour + nextHours > 20) {
      throw new ConflictException(
        'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
      );
    }

    try {
      return await this.prisma.booking.update({
        where: { id },
        data: changes,
      });
    } catch (error) {
      this.handlePrismaError(error, changes.bookingCode ?? target.bookingCode);
    }
  }
  // ลบการจองตาม ID และจัดการข้อผิดพลาดที่เกิดขึ้นจาก Prisma
  async remove(id: number): Promise<void> {
    try {
      await this.prisma.booking.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`ไม่พบข้อมูลการจองรหัส ${id}`);
      }
      throw error;
    }
  }
  // ฟังก์ชันช่วยจัดการข้อผิดพลาดที่เกิดขึ้นจาก Prisma และแปลงเป็นข้อผิดพลาดที่เหมาะสมสำหรับ API
  private handlePrismaError(error: unknown, bookingCode?: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException({
          message: `bookingCode "${bookingCode ?? ''}" ซ้ำในระบบ`,
          field: 'bookingCode',
        });
      }
      if (error.code === 'P2025') {
        throw new NotFoundException('ไม่พบข้อมูลการจองที่ต้องการ');
      }
    }
    throw error;
  }
}