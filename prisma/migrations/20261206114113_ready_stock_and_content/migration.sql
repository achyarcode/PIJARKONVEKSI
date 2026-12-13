-- AlterTable
ALTER TABLE `page_contents` ADD COLUMN `isVisible` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `sortOrder` INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `products` ADD COLUMN `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `marketplaceName` VARCHAR(60) NULL,
    ADD COLUMN `marketplaceUrl` VARCHAR(500) NULL,
    ADD COLUMN `saleMode` ENUM('CUSTOM_ORDER', 'READY_STOCK') NOT NULL DEFAULT 'CUSTOM_ORDER',
    ADD COLUMN `stockStatus` ENUM('AVAILABLE', 'OUT_OF_STOCK') NOT NULL DEFAULT 'AVAILABLE';

-- CreateIndex
CREATE INDEX `page_contents_pageKey_idx` ON `page_contents`(`pageKey`);

-- CreateIndex
CREATE INDEX `products_saleMode_idx` ON `products`(`saleMode`);
