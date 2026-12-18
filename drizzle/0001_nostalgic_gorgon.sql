CREATE TABLE `components` (
	`id` int AUTO_INCREMENT NOT NULL,
	`manufacturerId` int NOT NULL,
	`systemId` int,
	`componentType` enum('larguero','montante','conector','placa_base','anclaje','arriostramiento','otro') NOT NULL,
	`reference` varchar(160) NOT NULL,
	`revision` varchar(80) NOT NULL,
	`geometry` text NOT NULL,
	`material` varchar(160),
	`mechanicalProperties` text NOT NULL,
	`sourceReference` varchar(220),
	`sourceRevision` varchar(80),
	`sourcePage` varchar(40),
	`verificationStatus` enum('pendiente','en_revision','verificado','rechazado') NOT NULL DEFAULT 'pendiente',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `components_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `manufacturers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`brandName` varchar(160) NOT NULL,
	`legalName` varchar(220),
	`country` varchar(80),
	`website` varchar(500),
	`contact` varchar(320),
	`verificationStatus` enum('pendiente','en_revision','verificado','rechazado') NOT NULL DEFAULT 'pendiente',
	`notes` text,
	`isDemo` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `manufacturers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `storageSystems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`manufacturerId` int NOT NULL,
	`familyId` int NOT NULL,
	`commercialName` varchar(180) NOT NULL,
	`modelSeries` varchar(160),
	`status` enum('pendiente','en_revision','verificado','descatalogado') NOT NULL DEFAULT 'pendiente',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `storageSystems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `systemFamilies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(32) NOT NULL,
	`name` varchar(180) NOT NULL,
	`description` text NOT NULL,
	`loadMethod` text NOT NULL,
	`calculationAdapter` varchar(80),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `systemFamilies_id` PRIMARY KEY(`id`),
	CONSTRAINT `systemFamilies_code_unique` UNIQUE(`code`)
);
