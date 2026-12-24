export class CreateBookingDto {
  room!: string;
  bookingCode!: string;
  bookedBy!: string;
  startHour!: number;
  hours!: number;
}