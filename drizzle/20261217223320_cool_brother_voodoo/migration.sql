CREATE TABLE `attribute_group_snippets` (
	`id` text PRIMARY KEY,
	`attribute_group_id` text NOT NULL,
	`stance_id` text NOT NULL,
	`text` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_attribute_group_snippets_attribute_group_id_attribute_groups_id_fk` FOREIGN KEY (`attribute_group_id`) REFERENCES `attribute_groups`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_attribute_group_snippets_stance_id_stances_id_fk` FOREIGN KEY (`stance_id`) REFERENCES `stances`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_attribute_group_snippets_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_attribute_group_snippets_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_attribute_group_snippets_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
CREATE TABLE `attribute_group_values` (
	`id` text PRIMARY KEY,
	`attribute_group_id` text NOT NULL,
	`value_id` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_attribute_group_values_attribute_group_id_attribute_groups_id_fk` FOREIGN KEY (`attribute_group_id`) REFERENCES `attribute_groups`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_attribute_group_values_value_id_values_id_fk` FOREIGN KEY (`value_id`) REFERENCES `values`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_attribute_group_values_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_attribute_group_values_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_attribute_group_values_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
CREATE TABLE `attribute_groups` (
	`id` text PRIMARY KEY,
	`topic_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`order` integer NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_attribute_groups_topic_id_topics_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_attribute_groups_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_attribute_groups_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_attribute_groups_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `attribute_group_snippets_group_id_stance_id_unique` ON `attribute_group_snippets` (`attribute_group_id`,`stance_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `attribute_group_values_value_id_unique` ON `attribute_group_values` (`value_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `attribute_groups_topic_id_slug_unique` ON `attribute_groups` (`topic_id`,`slug`);--> statement-breakpoint
CREATE INDEX `attribute_groups_topic_id_order_idx` ON `attribute_groups` (`topic_id`,`order`);