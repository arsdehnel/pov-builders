ALTER TABLE `scenarios` ADD `title` text NOT NULL;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_scenarios` (
	`id` text PRIMARY KEY,
	`value_id` text NOT NULL,
	`title` text NOT NULL,
	`text` text NOT NULL,
	`order` integer NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_scenarios_value_id_values_id_fk` FOREIGN KEY (`value_id`) REFERENCES `values`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenarios_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenarios_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenarios_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_scenarios`(`id`, `value_id`, `text`, `order`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `value_id`, `text`, `order`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `scenarios`;--> statement-breakpoint
DROP TABLE `scenarios`;--> statement-breakpoint
ALTER TABLE `__new_scenarios` RENAME TO `scenarios`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX IF EXISTS `scenarios_topic_id_order_idx`;--> statement-breakpoint
DROP INDEX IF EXISTS `scenarios_topic_id_value_id_idx`;--> statement-breakpoint
CREATE UNIQUE INDEX `scenarios_value_id_order_unique` ON `scenarios` (`value_id`,`order`);