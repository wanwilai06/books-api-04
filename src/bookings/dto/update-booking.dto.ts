import { RoomCode } from '../bookings.data.js';

export class UpdateBookingDto {
  room?: RoomCode;
  bookedBy?: string;
  date?: string;
  startHour?: number;
  hours?: number;
}
// ? คือ optional property สามารถสร้าง object ของ UpdateBookingDto
// โดยไม่ต้องกำหนดค่าให้กับ property