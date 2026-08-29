/*
  Warnings:

  - You are about to drop the column `name` on the `Lead` table. All the data in the column will be lost.
  - Added the required column `fullname` to the `Lead` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Lead` DROP COLUMN `name`,
    ADD COLUMN `fullname` VARCHAR(255) NOT NULL,
    ADD COLUMN `status` VARCHAR(50) NOT NULL DEFAULT 'New';

-- CreateTable
CREATE TABLE `Inquiry` (
    `id` VARCHAR(36) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'Received',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Fund` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `schemeCode` VARCHAR(50) NOT NULL,
    `schemeName` VARCHAR(500) NOT NULL,
    `amcName` VARCHAR(255) NOT NULL,
    `category` ENUM('LargeCap', 'MidCap', 'SmallCap', 'MultiCap', 'FlexiCap', 'ELSS', 'Debt', 'Hybrid', 'Sectoral', 'Index', 'Other') NOT NULL,
    `subCategory` VARCHAR(255) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Fund_schemeCode_key`(`schemeCode`),
    INDEX `Fund_category_idx`(`category`),
    INDEX `Fund_amcName_idx`(`amcName`),
    INDEX `Fund_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FundNav` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fundId` INTEGER NOT NULL,
    `date` DATE NOT NULL,
    `nav` DECIMAL(10, 4) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `FundNav_fundId_date_idx`(`fundId`, `date`),
    UNIQUE INDEX `FundNav_fundId_date_key`(`fundId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BenchmarkNav` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `date` DATE NOT NULL,
    `nav` DECIMAL(10, 4) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `BenchmarkNav_name_date_idx`(`name`, `date`),
    UNIQUE INDEX `BenchmarkNav_name_date_key`(`name`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FundMetrics` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fundId` INTEGER NOT NULL,
    `lastCalculated` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `return1M` DOUBLE NULL,
    `return3M` DOUBLE NULL,
    `return6M` DOUBLE NULL,
    `return1Y` DOUBLE NULL,
    `return3Y` DOUBLE NULL,
    `return5Y` DOUBLE NULL,
    `return10Y` DOUBLE NULL,
    `returnSinceInception` DOUBLE NULL,
    `volatility` DOUBLE NULL,
    `beta` DOUBLE NULL,
    `sharpeRatio` DOUBLE NULL,
    `sortinoRatio` DOUBLE NULL,
    `treynorRatio` DOUBLE NULL,
    `jensensAlpha` DOUBLE NULL,
    `informationRatio` DOUBLE NULL,
    `upsideCaptureRatio` DOUBLE NULL,
    `downsideCaptureRatio` DOUBLE NULL,
    `navLatest` DECIMAL(10, 4) NULL,
    `navLatestDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `FundMetrics_fundId_key`(`fundId`),
    INDEX `FundMetrics_lastCalculated_idx`(`lastCalculated`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `FundNav` ADD CONSTRAINT `FundNav_fundId_fkey` FOREIGN KEY (`fundId`) REFERENCES `Fund`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FundMetrics` ADD CONSTRAINT `FundMetrics_fundId_fkey` FOREIGN KEY (`fundId`) REFERENCES `Fund`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
