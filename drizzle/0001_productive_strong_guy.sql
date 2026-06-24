CREATE TABLE `barcodes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`barcode` varchar(255) NOT NULL,
	`barcodeType` varchar(50) DEFAULT 'CODE128',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `barcodes_id` PRIMARY KEY(`id`),
	CONSTRAINT `barcodes_barcode_unique` UNIQUE(`barcode`)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('customer','supplier') NOT NULL,
	`email` varchar(255),
	`phone` varchar(20),
	`address` text,
	`taxId` varchar(50),
	`balance` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `productImages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`imageUrl` text NOT NULL,
	`imageKey` varchar(255) NOT NULL,
	`isPrimary` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `productImages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`sku` varchar(100),
	`barcode` varchar(255),
	`category` varchar(100),
	`unit` varchar(50) DEFAULT 'Adet',
	`currentStock` int DEFAULT 0,
	`minStock` int DEFAULT 0,
	`maxStock` int,
	`unitPrice` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_sku_unique` UNIQUE(`sku`),
	CONSTRAINT `products_barcode_unique` UNIQUE(`barcode`)
);
--> statement-breakpoint
CREATE TABLE `stockTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`customerId` int,
	`type` enum('in','out','adjustment') NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` int DEFAULT 0,
	`totalPrice` int DEFAULT 0,
	`notes` text,
	`referenceNumber` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stockTransactions_id` PRIMARY KEY(`id`)
);
