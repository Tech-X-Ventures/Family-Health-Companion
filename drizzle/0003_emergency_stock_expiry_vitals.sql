ALTER TABLE members ADD COLUMN blood_group TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE members ADD COLUMN allergies TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE members ADD COLUMN emergency_name TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE members ADD COLUMN emergency_phone TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE members ADD COLUMN doctor_name TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE members ADD COLUMN doctor_phone TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE medicines ADD COLUMN stock_count INTEGER;
--> statement-breakpoint
ALTER TABLE medicines ADD COLUMN expiry_date TEXT;
--> statement-breakpoint
CREATE TABLE vitals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  kind TEXT NOT NULL,
  systolic INTEGER,
  diastolic INTEGER,
  value REAL,
  context TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
