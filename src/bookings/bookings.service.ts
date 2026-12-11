import { Injectable, NotFoundException } from '@nestjs/common';
import { Booking, bookings, RoomCode } from './bookings.data.js';

@Injectable()
export class BookingsService {
  private items: Booking[] = [...bookings]; // ทำสำเนาข้อมูลจาก bookings.data.ts เพื่อให้สามารถแก้ไขข้อมูลได้
  private nextId = 11;// กำหนดรหัสถัดไปสำหรับการสร้าง Booking ใหม่
  
  findAll(
    room: RoomCode | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter((item) => {
      if (room && item.room !== room) return false;
      if (date && item.date !== date) return false;
      return true;
    });

    const start = (page - 1) * limit;// คำนวณ index เริ่มต้นของข้อมูลที่จะแสดงในหน้าปัจจุบัน
    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }
  // การค้นหาข้อมูลตามคำค้น q
  search(q: string) {
    const keyword = q.toLowerCase();
    return this.items.filter((item) =>
      item.bookedBy.toLowerCase().includes(keyword),
    );
  }
  // การค้นหาข้อมูลตาม id
  findOne(id: number): Booking {
    const found = this.items.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบข้อมูลการจองรหัส ${id}`);
    }
    return found;
  }
  // การสร้างข้อมูล
  create(input: Omit<Booking, 'id'>): Booking {
    const created: Booking = { id: this.nextId++, ...input };
    this.items.push(created);
    return created;
  }
  // การแก้ไขข้อมูลบางส่วน
  update(id: number, changes: Partial<Omit<Booking, 'id'>>): Booking {
    const target = this.findOne(id);
    Object.assign(target, changes);
    return target;
  }
  // การลบข้อมูล
  remove(id: number): void {
    const target = this.findOne(id);
    this.items.splice(this.items.indexOf(target), 1);
  }
}