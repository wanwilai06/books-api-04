import { Injectable, NotFoundException } from '@nestjs/common';
import {Equipment,EquipmentStatus,EquipmentType,equipments,} from './equipments.data.js';

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = [...equipments];// ทำสำเนาข้อมูล สามารถแก้ไขข้อมูลได้
  private nextId = 11;// กำหนดรหัสถัดไปสำหรับการสร้าง Equipment ใหม่

  findAll(
    type: EquipmentType | undefined,
    status: EquipmentStatus | undefined,
    page: number,
    limit: number,
  ) {
    // กรองข้อมูลตาม type และ status
    const filtered = this.items.filter((item) => {
      if (type && item.type !== type) return false;
      if (status && item.status !== status) return false;
      return true;
    });
    // คำนวณ index เริ่มต้นของข้อมูลที่จะแสดงในหน้าปัจจุบัน
    const start = (page - 1) * limit;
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
      item.name.toLowerCase().includes(keyword),
    );
  }
  // การค้นหาข้อมูลตาม id
  findOne(id: number): Equipment {
    const found = this.items.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return found;
  }
  // การสร้างข้อมูล
  create(input: Omit<Equipment, 'id'>): Equipment {
    const created: Equipment = { id: this.nextId++, ...input };
    this.items.push(created);
    return created;
  }
  // การแก้ไขข้อมูลบางส่วน
  update(id: number, changes: Partial<Omit<Equipment, 'id'>>): Equipment {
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