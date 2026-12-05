CREATE TABLE `scenario_choices` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`stance_id` text NOT NULL,
	`text` text NOT NULL,
	`order` integer NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_scenario_choices_scenario_id_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `scenarios`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenario_choices_stance_id_stances_id_fk` FOREIGN KEY (`stance_id`) REFERENCES `stances`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenario_choices_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenario_choices_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenario_choices_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
CREATE TABLE `scenario_responses` (
	`id` text PRIMARY KEY,
	`view_id` text NOT NULL,
	`scenario_id` text NOT NULL,
	`scenario_choice_id` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_scenario_responses_view_id_views_id_fk` FOREIGN KEY (`view_id`) REFERENCES `views`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenario_responses_scenario_id_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `scenarios`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenario_responses_scenario_choice_id_scenario_choices_id_fk` FOREIGN KEY (`scenario_choice_id`) REFERENCES `scenario_choices`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenario_responses_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenario_responses_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenario_responses_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
CREATE TABLE `scenarios` (
	`id` text PRIMARY KEY,
	`topic_id` text NOT NULL,
	`value_id` text,
	`type` text NOT NULL,
	`text` text NOT NULL,
	`order` integer NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_scenarios_topic_id_topics_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenarios_value_id_values_id_fk` FOREIGN KEY (`value_id`) REFERENCES `values`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_scenarios_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenarios_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_scenarios_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
ALTER TABLE `view_values` ADD `confirmed_at` text;--> statement-breakpoint
CREATE INDEX `scenario_choices_scenario_id_order_idx` ON `scenario_choices` (`scenario_id`,`order`);--> statement-breakpoint
CREATE UNIQUE INDEX `scenario_responses_view_id_scenario_id_unique` ON `scenario_responses` (`view_id`,`scenario_id`);--> statement-breakpoint
CREATE INDEX `scenarios_topic_id_order_idx` ON `scenarios` (`topic_id`,`order`);--> statement-breakpoint
CREATE INDEX `scenarios_topic_id_value_id_idx` ON `scenarios` (`topic_id`,`value_id`);