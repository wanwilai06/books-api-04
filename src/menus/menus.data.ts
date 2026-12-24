export type MenuCategory = 'rice' | 'noodle' | 'drink' | 'dessert';

export interface Menu {
  id: number;
  name: string;
  sku: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
}

export const menus: Menu[] = [
  { id: 1, name: 'Khao Pad Kra Pao Moo', sku: 'MN-001', shop: 'Pa Lek Kitchen', category: 'rice', price: 45, spicyLevel: 4 },
  { id: 2, name: 'Tom Yum Noodle', sku: 'MN-002', shop: 'Lung Dam Noodle', category: 'noodle', price: 50, spicyLevel: 5 },
  { id: 3, name: 'Thai Iced Tea', sku: 'MN-003', shop: 'Cha Yen Bar', category: 'drink', price: 25, spicyLevel: 0 },
  { id: 4, name: 'Mango Sticky Rice', sku: 'MN-004', shop: 'Wan Thai Dessert', category: 'dessert', price: 60, spicyLevel: 0 },
  { id: 5, name: 'Khao Man Gai', sku: 'MN-005', shop: 'Pa Lek Kitchen', category: 'rice', price: 40, spicyLevel: 1 },
  { id: 6, name: 'Pad See Ew', sku: 'MN-006', shop: 'Lung Dam Noodle', category: 'noodle', price: 45, spicyLevel: 1 },
  { id: 7, name: 'Iced Americano', sku: 'MN-007', shop: 'Cha Yen Bar', category: 'drink', price: 35, spicyLevel: 0 },
  { id: 8, name: 'Bua Loy Kai Wan', sku: 'MN-008', shop: 'Wan Thai Dessert', category: 'dessert', price: 30, spicyLevel: 0 },
  { id: 9, name: 'Khao Moo Daeng', sku: 'MN-009', shop: 'Pa Lek Kitchen', category: 'rice', price: 50, spicyLevel: 2 },
  { id: 10, name: 'Boat Noodle Beef', sku: 'MN-010', shop: 'Lung Dam Noodle', category: 'noodle', price: 55, spicyLevel: 3 },
];