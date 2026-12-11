import { Injectable, NotFoundException } from '@nestjs/common';
import { Menu, menus } from './menus.data.js';

@Injectable()
export class MenusService {
  private items: Menu[] = [...menus];
  private nextId = 11;
  // ฟังก์ชันค้นหาข้อมูลเมนูทั้งหมด โดยสามารถกรองตามร้านค้าและราคาสูงสุดได้
  findAll(
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter((item) => {
      if (shop && item.shop.toLowerCase() !== shop.toLowerCase()) return false;
      if (maxPrice !== undefined && item.price > maxPrice) return false;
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
  // ฟังก์ชันค้นหาข้อมูลเมนูตามคำค้น q
  search(q: string) {
    const keyword = q.toLowerCase();
    return this.items.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.shop.toLowerCase().includes(keyword),
    );
  }
  // ฟังก์ชันค้นหาข้อมูลเมนูตาม id
  findOne(id: number): Menu {
    const found = this.items.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบเมนูอาหารรหัส ${id}`);
    }
    return found;
  }
  // ฟังก์ชันสร้างข้อมูลเมนูใหม่
  create(input: Omit<Menu, 'id'>): Menu {
    const created: Menu = { id: this.nextId++, ...input };
    this.items.push(created);
    return created;
  }
  // ฟังก์ชันแก้ไขข้อมูลเมนูบางส่วน
  update(id: number, changes: Partial<Omit<Menu, 'id'>>): Menu {
    const target = this.findOne(id);
    Object.assign(target, changes);
    return target;
  }
  // ฟังก์ชันลบข้อมูลเมนูตาม id
  remove(id: number): void {
    const target = this.findOne(id);
    this.items.splice(this.items.indexOf(target), 1);
  }
}