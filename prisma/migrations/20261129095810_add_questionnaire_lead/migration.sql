-- AlterTable
ALTER TABLE `Lead` ADD COLUMN `intent` VARCHAR(100) NULL,
    ADD COLUMN `message` TEXT NULL,
    ADD COLUMN `source` VARCHAR(100) NOT NULL DEFAULT 'questionnaire';
