CREATE TABLE `activity_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`action_type` enum('product_created','product_updated','product_deleted','match_calculated','pet_profile_submitted') NOT NULL,
	`description` varchar(500) NOT NULL,
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activity_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `match_scores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pet_profile_id` int NOT NULL,
	`product_id` int NOT NULL,
	`score` int NOT NULL,
	`calculated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `match_scores_id` PRIMARY KEY(`id`),
	CONSTRAINT `match_scores_pet_profile_id_product_id_unique` UNIQUE(`pet_profile_id`,`product_id`)
);
--> statement-breakpoint
CREATE TABLE `pet_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopify_customer_id` varchar(64),
	`pet_name` varchar(64),
	`pet_type` enum('dog','cat') NOT NULL,
	`age_group` enum('puppy_kitten','adult','senior') NOT NULL,
	`size` enum('small','medium','large') NOT NULL,
	`activity_level` enum('low','medium','high') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pet_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopify_product_id` varchar(64) NOT NULL,
	`category` enum('dog_food','cat_food','toys','grooming','beds') NOT NULL,
	`pet_type` enum('dog','cat') NOT NULL,
	`age_group` enum('puppy_kitten','adult','senior') NOT NULL,
	`size` enum('small','medium','large') NOT NULL,
	`activity_level` enum('low','medium','high') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_shopify_product_id_unique` UNIQUE(`shopify_product_id`)
);
--> statement-breakpoint
ALTER TABLE `match_scores` ADD CONSTRAINT `match_scores_pet_profile_id_pet_profiles_id_fk` FOREIGN KEY (`pet_profile_id`) REFERENCES `pet_profiles`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `match_scores` ADD CONSTRAINT `match_scores_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;