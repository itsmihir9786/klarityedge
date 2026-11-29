-- DropIndex
DROP INDEX `Lead_email_key` ON `Lead`;

-- AlterTable
ALTER TABLE `Lead` ADD COLUMN `partnerEmailSent` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `userEmailSent` BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX `Lead_email_idx` ON `Lead`(`email`);
