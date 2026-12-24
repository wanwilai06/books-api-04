-- ขั้นที่ 1: ปรับข้อมูลเดิมของ menus ให้ตรงกับชุดค่าที่กำหนด
UPDATE `menus`
SET `category` = LOWER(TRIM(`category`));

UPDATE `menus`
SET `category` = 'other'
WHERE `category` NOT IN ('drink', 'food', 'dessert', 'other');

-- ขั้นที่ 2: เปลี่ยนชนิดคอลัมน์เป็น ENUM
ALTER TABLE `menus`
  MODIFY COLUMN `category` ENUM('drink', 'food', 'dessert', 'other') NOT NULL;