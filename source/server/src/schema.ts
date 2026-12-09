// Family Health Companion — the family's own records, entered by the visitor.
// No external data lives here: every row is something the family added.

import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// One row per family member, from newborn to grandparent.
export const members = sqliteTable("members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  // Relation label the family uses, e.g. "Pitaji", "Maa", "Beta", "Dadi".
  relation: text("relation").notNull().default(""),
  // YYYY-MM-DD, optional — drives vaccination due windows for children.
  birthDate: text("birth_date"),
  // The member's own phone number, entered by the family — drives the
  // one-tap call buttons (list, member page, family proof view).
  phone: text("phone").notNull().default(""),
  notes: text("notes").notNull().default(""),
  // Emergency card: shown on the member's page with one-tap call links.
  bloodGroup: text("blood_group").notNull().default(""),
  allergies: text("allergies").notNull().default(""),
  emergencyName: text("emergency_name").notNull().default(""),
  emergencyPhone: text("emergency_phone").notNull().default(""),
  doctorName: text("doctor_name").notNull().default(""),
  doctorPhone: text("doctor_phone").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A medicine course for one member. `times` is a JSON array of "HH:MM"
// local times at which a dose is due each day.
export const medicines = sqliteTable("medicines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull(),
  name: text("name").notNull(),
  // e.g. "1 goli", "2 chamach", "5 ml" — free text as the family says it.
  dose: text("dose").notNull().default(""),
  times: text("times").notNull().default("[]"),
  // Optional course window, YYYY-MM-DD.
  startDate: text("start_date"),
  endDate: text("end_date"),
  // Doses left in the strip/box at home; null = stock not tracked. One
  // confirmed "taken" dose uses one up, so days-left = stock / doses-per-day.
  stockCount: integer("stock_count"),
  // YYYY-MM-DD printed on the strip; drives the expiry alert.
  expiryDate: text("expiry_date"),
  notes: text("notes").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// The proof. One row per confirmed dose: who took what, for which scheduled
// slot, and the exact instant it was confirmed. A photo of the strip/blister
// can be attached as extra proof (blob key only; bytes live in ctx.blobs).
export const doseLogs = sqliteTable("dose_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  medicineId: integer("medicine_id").notNull(),
  memberId: integer("member_id").notNull(),
  // The scheduled slot this confirmation belongs to, YYYY-MM-DD.
  doseDate: text("dose_date").notNull(),
  // The scheduled slot time, "HH:MM".
  doseTime: text("dose_time").notNull(),
  status: text("status", { enum: ["taken", "missed"] }).notNull(),
  // Who confirmed it — the member themselves or a family member's name.
  markedBy: text("marked_by").notNull().default(""),
  photoBlobKey: text("photo_blob_key"),
  photoMime: text("photo_mime"),
  // When the proof photo was captured live with the camera (client-reported
  // capture instant, checked against the file's own timestamp). The app
  // never judges what is inside the photo — a family member does.
  photoCapturedAt: integer("photo_captured_at", { mode: "timestamp_ms" }),
  // Family verification of the photo proof: "pending" until another family
  // member looks at it and marks it "verified" or "unclear".
  verifyStatus: text("verify_status", { enum: ["pending", "verified", "unclear"] })
    .notNull()
    .default("pending"),
  verifiedBy: text("verified_by").notNull().default(""),
  verifiedAt: integer("verified_at", { mode: "timestamp_ms" }),
  confirmedAt: integer("confirmed_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per vaccine the family records for a member. `scheduleKey` matches
// the built-in UIP reference list ("bcg", "penta1", …) or is null for a
// vaccine the family added themselves.
export const vaccineRecords = sqliteTable("vaccine_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull(),
  scheduleKey: text("schedule_key"),
  name: text("name").notNull(),
  // YYYY-MM-DD the vaccine was given; null = not given yet.
  givenDate: text("given_date"),
  notes: text("notes").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const appointments = sqliteTable("appointments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull(),
  doctor: text("doctor").notNull(),
  place: text("place").notNull().default(""),
  // YYYY-MM-DD and "HH:MM" local.
  date: text("date").notNull(),
  time: text("time").notNull().default(""),
  reason: text("reason").notNull().default(""),
  done: integer("done").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One vitals reading for a member: a BP pair, a sugar value, or a weight.
// `context` qualifies sugar readings ("fasting" / "afterFood"); empty otherwise.
export const vitals = sqliteTable("vitals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull(),
  // YYYY-MM-DD the reading was taken.
  date: text("date").notNull(),
  kind: text("kind", { enum: ["bp", "sugar", "weight"] }).notNull(),
  systolic: integer("systolic"),
  diastolic: integer("diastolic"),
  // Sugar in mg/dL or weight in kg, by kind.
  value: real("value"),
  context: text("context").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// A stored health report: a lab report, prescription photo, discharge
// summary… The file itself (when attached) lives in ctx.blobs.
export const reports = sqliteTable("reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull(),
  title: text("title").notNull(),
  // YYYY-MM-DD of the report itself.
  date: text("date").notNull(),
  kind: text("kind", {
    enum: ["lab", "prescription", "scan", "discharge", "other"],
  })
    .notNull()
    .default("lab"),
  notes: text("notes").notNull().default(""),
  fileBlobKey: text("file_blob_key"),
  fileMime: text("file_mime"),
  fileName: text("file_name"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
