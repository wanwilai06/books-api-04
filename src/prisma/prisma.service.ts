import 'dotenv/config';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
 
// Service สำหรับเชื่อมต่อกับฐานข้อมูลโดยใช้ Prisma
@Injectable()
export class PrismaService extends PrismaClient //(พริส-มา ไคล-แอนต์)
  implements OnModuleInit, OnModuleDestroy {
  constructor() {
    // ตรวจสอบว่ามี DATABASE_URL ใน environment variables หรือไม่
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
    super({ adapter: new PrismaMariaDb(url) });
  }
  
  async onModuleInit() {
    await this.$connect();// เชื่อมต่อกับฐานข้อมูลเมื่อโมดูลถูกสร้างขึ้น
  }
  
  async onModuleDestroy() {
    await this.$disconnect();// ปิดการเชื่อมต่อกับฐานข้อมูลเมื่อโมดูลถูกทำลาย
  }
}
