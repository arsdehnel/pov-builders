DROP INDEX IF EXISTS `users_did_idx`;--> statement-breakpoint
ALTER TABLE `users` RENAME COLUMN `did` TO `__old_did`;--> statement-breakpoint
ALTER TABLE `users` ADD COLUMN `did` text;--> statement-breakpoint
UPDATE `users` SET `did` = `__old_did`;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `__old_did`;--> statement-breakpoint
CREATE UNIQUE INDEX `users_did_idx` ON `users` (`did`);
