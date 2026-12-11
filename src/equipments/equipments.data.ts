export type EquipmentType = 'camera' | 'laptop' | 'sensor' | 'projector';
export type EquipmentStatus = 'available' | 'borrowed' | 'repair';

export interface Equipment {
  id: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
}

export const equipments: Equipment[] = [
  { id: 1, name: 'Canon EOS R50', type: 'camera', status: 'available', pricePerDay: 450, year: 2566 },
  { id: 2, name: 'MacBook Air M2', type: 'laptop', status: 'borrowed', pricePerDay: 800, year: 2566 },
  { id: 3, name: 'Epson EB-X51', type: 'projector', status: 'available', pricePerDay: 350, year: 2565 },
  { id: 4, name: 'DHT22 Sensor Kit', type: 'sensor', status: 'available', pricePerDay: 50, year: 2567 },
  { id: 5, name: 'Sony Alpha A6400', type: 'camera', status: 'repair', pricePerDay: 500, year: 2565 },
  { id: 6, name: 'ThinkPad X1 Carbon', type: 'laptop', status: 'available', pricePerDay: 750, year: 2567 },
  { id: 7, name: 'BenQ MH560', type: 'projector', status: 'borrowed', pricePerDay: 300, year: 2564 },
  { id: 8, name: 'Raspberry Pi Lidar Sensor', type: 'sensor', status: 'available', pricePerDay: 150, year: 2568 },
  { id: 9, name: 'GoPro Hero 12', type: 'camera', status: 'available', pricePerDay: 350, year: 2567 },
  { id: 10, name: 'Dell Latitude 5440', type: 'laptop', status: 'available', pricePerDay: 650, year: 2566 },
];