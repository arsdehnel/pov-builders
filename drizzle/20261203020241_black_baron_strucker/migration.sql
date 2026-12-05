PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_api_keys` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`permissions` text DEFAULT '[]' NOT NULL,
	`revoke_at` text NOT NULL,
	`api_key` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_api_keys_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_api_keys_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_api_keys_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_api_keys_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_api_keys`(`id`, `user_id`, `name`, `permissions`, `revoke_at`, `api_key`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `user_id`, `name`, `permissions`, `revoke_at`, `api_key`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `api_keys`;--> statement-breakpoint
DROP TABLE `api_keys`;--> statement-breakpoint
ALTER TABLE `__new_api_keys` RENAME TO `api_keys`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_scenario_choices` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`stance_id` text NOT NULL,
	`text` text NOT NULL,
	`order` integer NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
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
INSERT INTO `__new_scenario_choices`(`id`, `scenario_id`, `stance_id`, `text`, `order`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `scenario_id`, `stance_id`, `text`, `order`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `scenario_choices`;--> statement-breakpoint
DROP TABLE `scenario_choices`;--> statement-breakpoint
ALTER TABLE `__new_scenario_choices` RENAME TO `scenario_choices`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_scenario_responses` (
	`id` text PRIMARY KEY,
	`view_id` text NOT NULL,
	`scenario_id` text NOT NULL,
	`scenario_choice_id` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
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
INSERT INTO `__new_scenario_responses`(`id`, `view_id`, `scenario_id`, `scenario_choice_id`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `view_id`, `scenario_id`, `scenario_choice_id`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `scenario_responses`;--> statement-breakpoint
DROP TABLE `scenario_responses`;--> statement-breakpoint
ALTER TABLE `__new_scenario_responses` RENAME TO `scenario_responses`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_scenarios` (
	`id` text PRIMARY KEY,
	`topic_id` text NOT NULL,
	`value_id` text,
	`type` text NOT NULL,
	`text` text NOT NULL,
	`order` integer NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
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
INSERT INTO `__new_scenarios`(`id`, `topic_id`, `value_id`, `type`, `text`, `order`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `topic_id`, `value_id`, `type`, `text`, `order`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `scenarios`;--> statement-breakpoint
DROP TABLE `scenarios`;--> statement-breakpoint
ALTER TABLE `__new_scenarios` RENAME TO `scenarios`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_stances` (
	`id` text PRIMARY KEY,
	`topic_id` text NOT NULL,
	`slug` text NOT NULL,
	`label` text NOT NULL,
	`icon` text NOT NULL,
	`color` text NOT NULL,
	`description` text NOT NULL,
	`example` text NOT NULL,
	`character_name` text NOT NULL,
	`character_tagline` text NOT NULL,
	`character_bio` text NOT NULL,
	`order` integer NOT NULL,
	`atp_uri` text,
	`atp_cid` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_stances_topic_id_topics_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_stances_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_stances_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_stances_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_stances`(`id`, `topic_id`, `slug`, `label`, `icon`, `color`, `description`, `example`, `character_name`, `character_tagline`, `character_bio`, `order`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `topic_id`, `slug`, `label`, `icon`, `color`, `description`, `example`, `character_name`, `character_tagline`, `character_bio`, `order`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `stances`;--> statement-breakpoint
DROP TABLE `stances`;--> statement-breakpoint
ALTER TABLE `__new_stances` RENAME TO `stances`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_topics` (
	`id` text PRIMARY KEY,
	`subdomain` text NOT NULL,
	`title` text NOT NULL,
	`atp_uri` text,
	`atp_cid` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_topics_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_topics_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_topics_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_topics`(`id`, `subdomain`, `title`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `subdomain`, `title`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `topics`;--> statement-breakpoint
DROP TABLE `topics`;--> statement-breakpoint
ALTER TABLE `__new_topics` RENAME TO `topics`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_values` (
	`id` text PRIMARY KEY,
	`topic_id` text NOT NULL,
	`slug` text NOT NULL,
	`label` text NOT NULL,
	`description` text NOT NULL,
	`order` integer NOT NULL,
	`atp_uri` text,
	`atp_cid` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_values_topic_id_topics_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_values_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_values_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_values_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_values`(`id`, `topic_id`, `slug`, `label`, `description`, `order`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `topic_id`, `slug`, `label`, `description`, `order`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `values`;--> statement-breakpoint
DROP TABLE `values`;--> statement-breakpoint
ALTER TABLE `__new_values` RENAME TO `values`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_view_values` (
	`id` text PRIMARY KEY,
	`view_id` text NOT NULL,
	`value_id` text NOT NULL,
	`stance_id` text NOT NULL,
	`confirmed_at` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_view_values_view_id_views_id_fk` FOREIGN KEY (`view_id`) REFERENCES `views`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_view_values_value_id_values_id_fk` FOREIGN KEY (`value_id`) REFERENCES `values`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_view_values_stance_id_stances_id_fk` FOREIGN KEY (`stance_id`) REFERENCES `stances`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_view_values_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_view_values_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_view_values_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_view_values`(`id`, `view_id`, `value_id`, `stance_id`, `confirmed_at`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `view_id`, `value_id`, `stance_id`, `confirmed_at`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `view_values`;--> statement-breakpoint
DROP TABLE `view_values`;--> statement-breakpoint
ALTER TABLE `__new_view_values` RENAME TO `view_values`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_views` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`topic_id` text NOT NULL,
	`label` text NOT NULL,
	`overall_stance_id` text NOT NULL,
	`atp_uri` text,
	`atp_cid` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`created_by` text NOT NULL,
	`updated_at` text,
	`updated_by` text,
	`deleted_at` text,
	`deleted_by` text,
	CONSTRAINT `fk_views_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_views_topic_id_topics_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_views_overall_stance_id_stances_id_fk` FOREIGN KEY (`overall_stance_id`) REFERENCES `stances`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_views_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_views_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_views_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_views`(`id`, `user_id`, `topic_id`, `label`, `overall_stance_id`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `user_id`, `topic_id`, `label`, `overall_stance_id`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `views`;--> statement-breakpoint
DROP TABLE `views`;--> statement-breakpoint
ALTER TABLE `__new_views` RENAME TO `views`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `api_keys_user_id_idx` ON `api_keys` (`user_id`);--> statement-breakpoint
CREATE INDEX `scenario_choices_scenario_id_order_idx` ON `scenario_choices` (`scenario_id`,`order`);--> statement-breakpoint
CREATE UNIQUE INDEX `scenario_responses_view_id_scenario_id_unique` ON `scenario_responses` (`view_id`,`scenario_id`);--> statement-breakpoint
CREATE INDEX `scenarios_topic_id_order_idx` ON `scenarios` (`topic_id`,`order`);--> statement-breakpoint
CREATE INDEX `scenarios_topic_id_value_id_idx` ON `scenarios` (`topic_id`,`value_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `stances_topic_id_slug_unique` ON `stances` (`topic_id`,`slug`);--> statement-breakpoint
CREATE INDEX `stances_topic_id_order_idx` ON `stances` (`topic_id`,`order`);--> statement-breakpoint
CREATE UNIQUE INDEX `topics_subdomain_unique` ON `topics` (`subdomain`);--> statement-breakpoint
CREATE UNIQUE INDEX `values_topic_id_slug_unique` ON `values` (`topic_id`,`slug`);--> statement-breakpoint
CREATE INDEX `values_topic_id_order_idx` ON `values` (`topic_id`,`order`);--> statement-breakpoint
CREATE UNIQUE INDEX `view_values_view_id_value_id_unique` ON `view_values` (`view_id`,`value_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `views_user_id_topic_id_label_unique` ON `views` (`user_id`,`topic_id`,`label`);