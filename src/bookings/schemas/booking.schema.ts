import { z } from 'zod';

const BookingBaseObject = z.object({
  room: z
    .string({ error: 'ต้องระบุห้องประชุม' })
    .trim()
    .min(1, 'room ห้ามว่าง')
    .max(20, 'room ต้องไม่เกิน 20 อักขระ'),
  bookingCode: z
    .string({ error: 'ต้องระบุ bookingCode' })
    .trim()
    .min(1, 'bookingCode ห้ามว่าง')
    .max(20, 'bookingCode ต้องไม่เกิน 20 อักขระ'),
  bookedBy: z
    .string({ error: 'ต้องระบุชื่อผู้จอง' })
    .trim()
    .min(1, 'ต้องระบุชื่อผู้จอง')
    .max(100, 'ชื่อผู้จองต้องไม่เกิน 100 อักขระ'),
  startHour: z.coerce
    .number({ error: 'startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 20' })
    .int('startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 20')
    .min(8, 'startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 20')
    .max(20, 'startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 20'),
  hours: z.coerce
    .number({ error: 'hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4' })
    .int('hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4')
    .min(1, 'hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4')
    .max(4, 'hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4'),
});

const isEndHourExceeded = (startHour?: number, hours?: number) =>
  startHour !== undefined && hours !== undefined && startHour + hours > 20;

export const CreateBookingSchema = BookingBaseObject.refine(
  (data) => !isEndHourExceeded(data.startHour, data.hours),
  {
    message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
    path: ['hours'],
  },
);

export const UpdateBookingSchema = BookingBaseObject.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine((data) => !isEndHourExceeded(data.startHour, data.hours), {
    message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
    path: ['hours'],
  });

export const QueryBookingsSchema = z.object({
  room: z.string().trim().min(1).max(20).optional(),
  bookingCode: z.string().trim().min(1).max(20).optional(),
  page: z.coerce
    .number()
    .int('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number()
    .int('limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .min(1, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .max(50, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .default(10),
});

export const SearchBookingsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;