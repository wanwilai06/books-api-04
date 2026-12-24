// ใช้เติมข้อมูลเริ่มต้นลงฐานข้อมูลแบบ idempotent(ไอ-เดม-โพ-เทนต์) ด้วย upsert รันซ้ำกี่รอบข้อมูลก็ไม่ซ้ำ"
import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import {
  PrismaClient,
  EquipmentCategory,
  MenuCategory,
} from '../src/generated/prisma/client.js'; import { books } from '../src/books/books.data.js';
import { equipments } from '../src/equipments/equipments.data.js';
import { menus } from '../src/menus/menus.data.js';
import { bookings } from '../src/bookings/bookings.data.js';

// ตรวจสอบว่ามี DATABASE_URL ใน environment variables หรือไม่
const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });


const EQUIPMENT_CATEGORIES = new Set([
  'camera',
  'laptop',
  'projector',
  'sensor',
  'other',
]);

const MENU_CATEGORIES = new Set([
  'drink',
  'food',
  'dessert',
  'other',
]);

// ช่วยปรับหมวดหมู่ของอุปกรณ์ให้เป็นค่าที่ยอมรับได้
function normalizeEquipmentCategory(raw: string): EquipmentCategory {
  const v = raw.trim().toLowerCase();
  if (['cam', 'กล้อง', 'dslr'].includes(v)) return EquipmentCategory.camera;
  return EQUIPMENT_CATEGORIES.has(v)
    ? (v as EquipmentCategory)
    : EquipmentCategory.other;
}
// ช่วยปรับหมวดหมู่ของเมนูให้เป็นค่าที่ยอมรับได้
function normalizeMenuCategory(raw: string): MenuCategory {
  const v = raw.trim().toLowerCase();
  return MENU_CATEGORIES.has(v)
    ? (v as MenuCategory)
    : MenuCategory.other;
}

// ใส่ข้อมูลเริ่มต้นลงฐานข้อมูล
try {
  await prisma.$transaction(
    books.map(({ id, ...book }) =>
      prisma.book.upsert({ // upsert คือ เช็กก่อนว่ามีข้อมูลไหม ถ้ามีให้อัปเดต ถ้าไม่มีค่อยสร้างใหม่
        where: { id },
        create: { id, ...book },
        update: {
          title: book.title,
          author: book.author,
          category: book.category,
          price: book.price,
          year: book.year,
        },
      }),
    ),
  );
  console.log('ข้อมูลตั้งต้นพร้อมแล้ว', books.length, 'รายการ');
  // ใส่ข้อมูลอุปกรณ์ลงฐานข้อมูล โดยใช้ upsert เพื่ออัปเดตหรือสร้างใหม่ตาม assetCode
  await prisma.$transaction(
    equipments.map((eq, index) => {
      const assetCode = `EQ-${String(index + 1).padStart(3, '0')}`;// สร้าง assetCode แบบไม่ซ้ำกัน
      const category = normalizeEquipmentCategory(String(eq.type));// ปรับหมวดหมู่ของอุปกรณ์ให้เป็นค่าที่ยอมรับได้
      const stock = eq.status === 'available' ? 1 : 0;// กำหนด stock ตามสถานะของอุปกรณ์

      return prisma.equipment.upsert({
        where: { assetCode }, // ใช้ assetCode เป็นตัวระบุที่ไม่ซ้ำกัน
        create: {
          assetCode,
          name: eq.name,
          category,
          pricePerDay: eq.pricePerDay,
          stock,
        },
        update: {
          name: eq.name,
          category,
          pricePerDay: eq.pricePerDay,
          stock,
        },
      });
    }),
  );
  console.log('ข้อมูลอุปกรณ์พร้อมแล้ว', equipments.length, 'รายการ');
  // ใส่ข้อมูลเมนูลงฐานข้อมูล โดยใช้ upsert เพื่ออัปเดตหรือสร้างใหม่ตาม sku
  await prisma.$transaction(
  menus.map((menu) => {
    const category = normalizeMenuCategory(String(menu.category));

    return prisma.menu.upsert({
      where: { sku: menu.sku },
      create: {
        sku: menu.sku,
        name: menu.name,
        shop: menu.shop,
        category,
        price: menu.price,
        spicyLevel: menu.spicyLevel,
      },
      update: {
        name: menu.name,
        shop: menu.shop,
        category,
        price: menu.price,
        spicyLevel: menu.spicyLevel,
      },
    });
  }),
);
  console.log('ข้อมูลเมนูพร้อมแล้ว', menus.length, 'รายการ');
  // ใส่ข้อมูลการจองลงฐานข้อมูล โดยใช้ upsert เพื่ออัปเดตหรือสร้างใหม่ตาม bookingCode
  await prisma.$transaction(
    bookings.map(({ id: _id, ...booking }) =>
      prisma.booking.upsert({
        where: { bookingCode: booking.bookingCode }, // ใช้ bookingCode เป็นตัวระบุที่ไม่ซ้ำกัน
        create: booking,
        update: {
          room: booking.room,
          bookedBy: booking.bookedBy,
          startHour: booking.startHour,
          hours: booking.hours,
        },
      }),
    ),
  );
  console.log('ข้อมูลการจองพร้อมแล้ว', bookings.length, 'รายการ');
} finally {
  await prisma.$disconnect(); // ปิดการเชื่อมต่อกับฐานข้อมูลเมื่อเสร็จสิ้น
}
