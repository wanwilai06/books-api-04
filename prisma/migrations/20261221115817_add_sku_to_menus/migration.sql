/*
  Warnings:

  - A unique constraint covering the columns `[sku]` on the table `menus` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `sku` to the `menus` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `menus` ADD COLUMN `sku` VARCHAR(20) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `menus_sku_key` ON `menus`(`sku`);
