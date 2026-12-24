-- CreateTable
CREATE TABLE `bookings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `room` VARCHAR(20) NOT NULL,
    `booking_code` VARCHAR(20) NOT NULL,
    `booked_by` VARCHAR(100) NOT NULL,
    `start_hour` INTEGER NOT NULL,
    `hours` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `bookings_booking_code_key`(`booking_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
