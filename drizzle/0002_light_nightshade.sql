CREATE TABLE `customerTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`customerId` int NOT NULL,
	`type` enum('debit','credit') NOT NULL,
	`amount` int NOT NULL,
	`description` text,
	`referenceId` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `customerTransactions_id` PRIMARY KEY(`id`)
);
