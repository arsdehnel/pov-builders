PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_views` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`topic_id` text NOT NULL,
	`label` text NOT NULL,
	`overall_stance_id` text,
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
	CONSTRAINT `fk_views_overall_stance_id_stances_id_fk` FOREIGN KEY (`overall_stance_id`) REFERENCES `stances`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_views_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_views_updated_by_users_id_fk` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_views_deleted_by_users_id_fk` FOREIGN KEY (`deleted_by`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_views`(`id`, `user_id`, `topic_id`, `label`, `overall_stance_id`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by`) SELECT `id`, `user_id`, `topic_id`, `label`, `overall_stance_id`, `atp_uri`, `atp_cid`, `created_at`, `created_by`, `updated_at`, `updated_by`, `deleted_at`, `deleted_by` FROM `views`;--> statement-breakpoint
DROP TABLE `views`;--> statement-breakpoint
ALTER TABLE `__new_views` RENAME TO `views`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `views_user_id_topic_id_label_unique` ON `views` (`user_id`,`topic_id`,`label`);