-- ขั้นที่ 1: ปรับข้อมูลเดิมให้เข้ากับชุดค่าที่กำหนดไว้ล่วงหน้า
UPDATE `equipments`
SET `category` = LOWER(TRIM(`category`));

UPDATE `equipments`
SET `category` = 'camera'
WHERE `category` IN ('cam', 'กล้อง', 'dslr');

UPDATE `equipments`
SET `category` = 'other'
WHERE `category` NOT IN ('camera', 'laptop', 'projector', 'sensor', 'other');

-- ขั้นที่ 2: เปลี่ยนชนิดคอลัมน์เป็น ENUM ให้ตรงกับ schema.prisma
ALTER TABLE `equipments`
  MODIFY COLUMN `category` ENUM('camera', 'laptop', 'projector', 'sensor', 'other') NOT NULL;