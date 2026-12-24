import { z } from 'zod';

const TwoDecimalNumberSchema = z
  .number()
  .finite('pricePerDay ต้องเป็นตัวเลขที่ถูกต้อง')
  .min(0, 'pricePerDay ต้องไม่ติดลบ')
  .refine(
    (val) => Number.isInteger(val * 100),
    'pricePerDay ต้องมีทศนิยมไม่เกิน 2 ตำแหน่ง',
  );

const EquipmentBaseObject = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่ออุปกรณ์')
    .max(120, 'ชื่ออุปกรณ์ต้องไม่เกิน 120 อักขระ'),
  assetCode: z
    .string()
    .trim()
    .min(1, 'ต้องระบุรหัสครุภัณฑ์ (assetCode)')
    .max(20, 'assetCode ต้องไม่เกิน 20 อักขระ'),
  category: z
    .string()
    .trim()
    .min(1, 'ต้องระบุหมวดหมู่อุปกรณ์')
    .max(30, 'category ต้องไม่เกิน 30 อักขระ'),
  pricePerDay: TwoDecimalNumberSchema,
  stock: z
    .number()
    .int('stock ต้องเป็นจำนวนเต็ม')
    .min(0, 'stock ต้องไม่ติดลบ'),
});

export const CreateEquipmentSchema = EquipmentBaseObject.strict();

export const UpdateEquipmentSchema = EquipmentBaseObject.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  });

export const QueryEquipmentsSchema = z.object({
  category: z.string().trim().min(1).max(30).optional(),
  page: z.coerce
    .number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .max(50, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .default(10),
});

export const SearchEquipmentsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;