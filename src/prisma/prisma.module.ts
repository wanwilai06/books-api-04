import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// โมดูลสำหรับจัดการการเชื่อมต่อกับฐานข้อมูลโดยใช้ Prisma
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
