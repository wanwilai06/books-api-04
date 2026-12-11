export type RoomCode = 'R301' | 'R302' | 'R401' | 'R402';

export interface Booking {
  id: number;
  room: RoomCode;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'Somchai Prasert', date: '2026-12-10', startHour: 9, hours: 2 },
  { id: 2, room: 'R302', bookedBy: 'Nattapong Jaidee', date: '2026-12-10', startHour: 13, hours: 3 },
  { id: 3, room: 'R401', bookedBy: 'Siriporn Sukjai', date: '2026-12-11', startHour: 10, hours: 2 },
  { id: 4, room: 'R402', bookedBy: 'Anucha Wattana', date: '2026-12-11', startHour: 14, hours: 1 },
  { id: 5, room: 'R301', bookedBy: 'Kamonwan Thongdee', date: '2026-12-12', startHour: 8, hours: 4 },
  { id: 6, room: 'R302', bookedBy: 'Pongsakorn Meeสุข', date: '2026-12-12', startHour: 11, hours: 2 },
  { id: 7, room: 'R401', bookedBy: 'Patchara Sriwan', date: '2026-12-13', startHour: 15, hours: 2 },
  { id: 8, room: 'R402', bookedBy: 'Thanawat Klongkaew', date: '2026-12-13', startHour: 9, hours: 3 },
  { id: 9, room: 'R301', bookedBy: 'Waraporn Chansiri', date: '2026-12-14', startHour: 16, hours: 2 },
  { id: 10, room: 'R302', bookedBy: 'Jirayu Boonma', date: '2026-12-14', startHour: 10, hours: 1 },
];