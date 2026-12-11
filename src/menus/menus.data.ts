export type MenuCategory = 'rice' | 'noodle' | 'drink' | 'dessert';

export interface Menu {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
}

export const menus: Menu[] = [
  { id: 1, name: 'Khao Pad Kra Pao Moo', shop: 'Pa Lek Kitchen', category: 'rice', price: 45, spicyLevel: 4 },
  { id: 2, name: 'Tom Yum Noodle', shop: 'Lung Dam Noodle', category: 'noodle', price: 50, spicyLevel: 5 },
  { id: 3, name: 'Thai Iced Tea', shop: 'Cha Yen Bar', category: 'drink', price: 25, spicyLevel: 0 },
  { id: 4, name: 'Mango Sticky Rice', shop: 'Wan Thai Dessert', category: 'dessert', price: 60, spicyLevel: 0 },
  { id: 5, name: 'Khao Man Gai', shop: 'Pa Lek Kitchen', category: 'rice', price: 40, spicyLevel: 1 },
  { id: 6, name: 'Pad See Ew', shop: 'Lung Dam Noodle', category: 'noodle', price: 45, spicyLevel: 1 },
  { id: 7, name: 'Iced Americano', shop: 'Cha Yen Bar', category: 'drink', price: 35, spicyLevel: 0 },
  { id: 8, name: 'Bua Loy Kai Wan', shop: 'Wan Thai Dessert', category: 'dessert', price: 30, spicyLevel: 0 },
  { id: 9, name: 'Khao Moo Daeng', shop: 'Pa Lek Kitchen', category: 'rice', price: 50, spicyLevel: 2 },
  { id: 10, name: 'Boat Noodle Beef', shop: 'Lung Dam Noodle', category: 'noodle', price: 55, spicyLevel: 3 },
];