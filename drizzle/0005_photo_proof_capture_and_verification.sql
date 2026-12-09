ALTER TABLE `dose_logs` ADD COLUMN `photo_captured_at` integer;
--> statement-breakpoint
ALTER TABLE `dose_logs` ADD COLUMN `verify_status` text DEFAULT 'pending' NOT NULL;
--> statement-breakpoint
ALTER TABLE `dose_logs` ADD COLUMN `verified_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `dose_logs` ADD COLUMN `verified_at` integer;
