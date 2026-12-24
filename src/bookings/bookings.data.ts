export interface Booking {
  id: number;
  room: string;
  bookingCode: string;
  bookedBy: string;
  startHour: number;
  hours: number;
}

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookingCode: 'BK-001', bookedBy: 'Somchai Prasert', startHour: 9, hours: 2 },
  { id: 2, room: 'R302', bookingCode: 'BK-002', bookedBy: 'Nattapong Jaidee', startHour: 13, hours: 3 },
  { id: 3, room: 'R401', bookingCode: 'BK-003', bookedBy: 'Siriporn Sukjai', startHour: 10, hours: 2 },
  { id: 4, room: 'R402', bookingCode: 'BK-004', bookedBy: 'Anucha Wattana', startHour: 14, hours: 1 },
  { id: 5, room: 'R301', bookingCode: 'BK-005', bookedBy: 'Kamonwan Thongdee', startHour: 8, hours: 4 },
  { id: 6, room: 'R302', bookingCode: 'BK-006', bookedBy: 'Pongsakorn Meesuk', startHour: 11, hours: 2 },
  { id: 7, room: 'R401', bookingCode: 'BK-007', bookedBy: 'Patchara Sriwan', startHour: 15, hours: 2 },
  { id: 8, room: 'R402', bookingCode: 'BK-008', bookedBy: 'Thanawat Klongkaew', startHour: 9, hours: 3 },
  { id: 9, room: 'R301', bookingCode: 'BK-009', bookedBy: 'Waraporn Chansiri', startHour: 16, hours: 2 },
  { id: 10, room: 'R302', bookingCode: 'BK-010', bookedBy: 'Jirayu Boonma', startHour: 10, hours: 1 },
];