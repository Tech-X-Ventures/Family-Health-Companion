// Actions for the Family Health Companion. Everything stored here is the
// family's own record, entered by the visitor — there is no outside source.
// Dose confirmations are the "proof": each one stores the scheduled slot and
// the exact instant it was confirmed, and can carry a photo of the medicine.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, desc, eq, gte, inArray } from "drizzle-orm";
import * as schema from "./schema";

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD");
const timeStr = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "time must be HH:MM");

// Security (M1): uploaded files are served back inline from /blobs/, so
// only raster images (never SVG — it can carry script) and PDFs are
// accepted, capped at 10 MB decoded. The declared type must also match the
// file's magic bytes, so HTML/JS cannot be smuggled in under an image type.
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_BASE64_CHARS = Math.ceil(MAX_UPLOAD_BYTES / 3) * 4;
const PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
const REPORT_MIME_TYPES = [...PHOTO_MIME_TYPES, "application/pdf"] as const;
const uploadDataBase64 = z
  .string()
  .min(1)
  .max(MAX_BASE64_CHARS, "File is too large (over 10 MB)");

function decodeUpload(dataBase64: string, mimeType: string): Buffer {
  const bytes = Buffer.from(dataBase64, "base64");
  if (bytes.length === 0) throw new Error("File is empty or not valid base64");
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large (over 10 MB)");
  }
  const head = bytes.subarray(0, 12);
  const matches =
    (mimeType === "image/jpeg" &&
      head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) ||
    (mimeType === "image/png" &&
      head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) ||
    (mimeType === "image/gif" && head.toString("ascii", 0, 4) === "GIF8") ||
    (mimeType === "image/webp" &&
      head.toString("ascii", 0, 4) === "RIFF" &&
      head.toString("ascii", 8, 12) === "WEBP") ||
    (mimeType === "application/pdf" && head.toString("ascii", 0, 4) === "%PDF");
  if (!matches) throw new Error("File content does not match its type");
  return bytes;
}

const memberOut = z.object({
  id: z.number(),
  name: z.string(),
  relation: z.string(),
  birthDate: z.string().nullable(),
  phone: z.string(),
  notes: z.string(),
  bloodGroup: z.string(),
  allergies: z.string(),
  emergencyName: z.string(),
  emergencyPhone: z.string(),
  doctorName: z.string(),
  doctorPhone: z.string(),
});
const medicineOut = z.object({
  id: z.number(),
  memberId: z.number(),
  name: z.string(),
  dose: z.string(),
  times: z.array(z.string()),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  stockCount: z.number().nullable(),
  expiryDate: z.string().nullable(),
  notes: z.string(),
});
const vitalOut = z.object({
  id: z.number(),
  memberId: z.number(),
  date: z.string(),
  kind: z.enum(["bp", "sugar", "weight"]),
  systolic: z.number().nullable(),
  diastolic: z.number().nullable(),
  value: z.number().nullable(),
  context: z.string(),
});
const doseLogOut = z.object({
  id: z.number(),
  medicineId: z.number(),
  memberId: z.number(),
  doseDate: z.string(),
  doseTime: z.string(),
  status: z.enum(["taken", "missed"]),
  markedBy: z.string(),
  hasPhoto: z.boolean(),
  photoUrl: z.string().nullable(),
  photoCapturedAt: z.string().nullable(),
  verifyStatus: z.enum(["pending", "verified", "unclear"]),
  verifiedBy: z.string(),
  verifiedAt: z.string().nullable(),
  confirmedAt: z.string(),
});
const vaccineOut = z.object({
  id: z.number(),
  memberId: z.number(),
  scheduleKey: z.string().nullable(),
  name: z.string(),
  givenDate: z.string().nullable(),
  notes: z.string(),
});
const appointmentOut = z.object({
  id: z.number(),
  memberId: z.number(),
  doctor: z.string(),
  place: z.string(),
  date: z.string(),
  time: z.string(),
  reason: z.string(),
  done: z.boolean(),
});
const reportOut = z.object({
  id: z.number(),
  memberId: z.number(),
  title: z.string(),
  date: z.string(),
  kind: z.enum(["lab", "prescription", "scan", "discharge", "other"]),
  notes: z.string(),
  fileUrl: z.string().nullable(),
  fileMime: z.string().nullable(),
  fileName: z.string().nullable(),
});
const okOut = z.object({ ok: z.literal(true) });

type Db = ReturnType<Ctx["db"]>;

function parseTimes(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (Array.isArray(value)) return value.filter((v): v is string => typeof v === "string");
  } catch {
    /* fall through */
  }
  return [];
}

async function memberRow(db: Db, id: number) {
  const [row] = await db.select().from(schema.members).where(eq(schema.members.id, id));
  return row ?? null;
}

async function toDoseLog(ctx: Ctx, row: typeof schema.doseLogs.$inferSelect) {
  return {
    id: row.id,
    medicineId: row.medicineId,
    memberId: row.memberId,
    doseDate: row.doseDate,
    doseTime: row.doseTime,
    status: row.status,
    markedBy: row.markedBy,
    hasPhoto: row.photoBlobKey != null,
    photoUrl: row.photoBlobKey ? await ctx.blobs.getUrl(row.photoBlobKey) : null,
    photoCapturedAt: row.photoCapturedAt ? row.photoCapturedAt.toISOString() : null,
    verifyStatus: row.verifyStatus,
    verifiedBy: row.verifiedBy,
    verifiedAt: row.verifiedAt ? row.verifiedAt.toISOString() : null,
    confirmedAt: row.confirmedAt.toISOString(),
  };
}

async function toReport(ctx: Ctx, row: typeof schema.reports.$inferSelect) {
  return {
    id: row.id,
    memberId: row.memberId,
    title: row.title,
    date: row.date,
    kind: row.kind,
    notes: row.notes,
    fileUrl: row.fileBlobKey ? await ctx.blobs.getUrl(row.fileBlobKey) : null,
    fileMime: row.fileMime,
    fileName: row.fileName,
  };
}

export const Actions = {
  getState: defineAction({
    description:
      "Returns the whole family workspace: members (with emergency cards), medicines (with stock and expiry), today's dose proofs, the last 30 days of dose history, vaccine records, appointments, reports, and vitals readings.",
    request: z.object({
      today: dateStr,
      historyFrom: dateStr,
    }),
    response: z.object({
      members: z.array(memberOut),
      medicines: z.array(medicineOut),
      todayLogs: z.array(doseLogOut),
      history: z.array(doseLogOut),
      vaccines: z.array(vaccineOut),
      appointments: z.array(appointmentOut),
      reports: z.array(reportOut),
      vitals: z.array(vitalOut),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [
        memberRows,
        medicineRows,
        todayRows,
        historyRows,
        vaccineRows,
        apptRows,
        reportRows,
        vitalRows,
      ] = await Promise.all([
          db.select().from(schema.members).orderBy(asc(schema.members.id)),
          db.select().from(schema.medicines).orderBy(asc(schema.medicines.id)),
          db.select().from(schema.doseLogs).where(eq(schema.doseLogs.doseDate, args.today)),
          db
            .select()
            .from(schema.doseLogs)
            .where(gte(schema.doseLogs.doseDate, args.historyFrom))
            .orderBy(desc(schema.doseLogs.confirmedAt))
            .limit(400),
          db.select().from(schema.vaccineRecords).orderBy(asc(schema.vaccineRecords.id)),
          db
            .select()
            .from(schema.appointments)
            .orderBy(asc(schema.appointments.date), asc(schema.appointments.time)),
          db.select().from(schema.reports).orderBy(desc(schema.reports.date), desc(schema.reports.id)),
          db
            .select()
            .from(schema.vitals)
            .orderBy(desc(schema.vitals.date), desc(schema.vitals.id))
            .limit(600),
        ]);
      const [todayLogs, history, reports] = await Promise.all([
        Promise.all(todayRows.map((r) => toDoseLog(ctx, r))),
        Promise.all(historyRows.map((r) => toDoseLog(ctx, r))),
        Promise.all(reportRows.map((r) => toReport(ctx, r))),
      ]);
      return {
        members: memberRows.map((m) => ({
          id: m.id,
          name: m.name,
          relation: m.relation,
          birthDate: m.birthDate,
          phone: m.phone,
          notes: m.notes,
          bloodGroup: m.bloodGroup,
          allergies: m.allergies,
          emergencyName: m.emergencyName,
          emergencyPhone: m.emergencyPhone,
          doctorName: m.doctorName,
          doctorPhone: m.doctorPhone,
        })),
        medicines: medicineRows.map((m) => ({
          id: m.id,
          memberId: m.memberId,
          name: m.name,
          dose: m.dose,
          times: parseTimes(m.times),
          startDate: m.startDate,
          endDate: m.endDate,
          stockCount: m.stockCount,
          expiryDate: m.expiryDate,
          notes: m.notes,
        })),
        todayLogs,
        history,
        vaccines: vaccineRows.map((v) => ({
          id: v.id,
          memberId: v.memberId,
          scheduleKey: v.scheduleKey,
          name: v.name,
          givenDate: v.givenDate,
          notes: v.notes,
        })),
        appointments: apptRows.map((a) => ({
          id: a.id,
          memberId: a.memberId,
          doctor: a.doctor,
          place: a.place,
          date: a.date,
          time: a.time,
          reason: a.reason,
          done: a.done === 1,
        })),
        reports,
        vitals: vitalRows.map((v) => ({
          id: v.id,
          memberId: v.memberId,
          date: v.date,
          kind: v.kind,
          systolic: v.systolic,
          diastolic: v.diastolic,
          value: v.value,
          context: v.context,
        })),
      };
    },
  }),

  addMember: defineAction({
    description: "Adds a family member to the workspace.",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      relation: z.string().trim().max(40).default(""),
      birthDate: dateStr.nullable().default(null),
      phone: z.string().trim().max(20).default(""),
      notes: z.string().trim().max(500).default(""),
      bloodGroup: z.string().trim().max(10).default(""),
      allergies: z.string().trim().max(300).default(""),
      emergencyName: z.string().trim().max(80).default(""),
      emergencyPhone: z.string().trim().max(20).default(""),
      doctorName: z.string().trim().max(120).default(""),
      doctorPhone: z.string().trim().max(20).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .insert(schema.members)
        .values({
          name: args.name,
          relation: args.relation,
          birthDate: args.birthDate,
          phone: args.phone,
          notes: args.notes,
          bloodGroup: args.bloodGroup,
          allergies: args.allergies,
          emergencyName: args.emergencyName,
          emergencyPhone: args.emergencyPhone,
          doctorName: args.doctorName,
          doctorPhone: args.doctorPhone,
        })
        .returning();
      if (!row) throw new Error("addMember: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  updateMember: defineAction({
    description: "Edits a family member's details, including their emergency card fields.",
    request: z.object({
      id: z.number().int().positive(),
      name: z.string().trim().min(1).max(80),
      relation: z.string().trim().max(40).default(""),
      birthDate: dateStr.nullable().default(null),
      phone: z.string().trim().max(20).default(""),
      notes: z.string().trim().max(500).default(""),
      bloodGroup: z.string().trim().max(10).default(""),
      allergies: z.string().trim().max(300).default(""),
      emergencyName: z.string().trim().max(80).default(""),
      emergencyPhone: z.string().trim().max(20).default(""),
      doctorName: z.string().trim().max(120).default(""),
      doctorPhone: z.string().trim().max(20).default(""),
    }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      if (!(await memberRow(db, args.id))) throw new Error("Member not found");
      await db
        .update(schema.members)
        .set({
          name: args.name,
          relation: args.relation,
          birthDate: args.birthDate,
          phone: args.phone,
          notes: args.notes,
          bloodGroup: args.bloodGroup,
          allergies: args.allergies,
          emergencyName: args.emergencyName,
          emergencyPhone: args.emergencyPhone,
          doctorName: args.doctorName,
          doctorPhone: args.doctorPhone,
        })
        .where(eq(schema.members.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteMember: defineAction({
    description:
      "Deletes a family member and everything recorded for them: medicines, dose proofs, vaccine records, appointments, and reports.",
    request: z.object({ id: z.number().int().positive() }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      const meds = await db
        .select({ id: schema.medicines.id })
        .from(schema.medicines)
        .where(eq(schema.medicines.memberId, args.id));
      const medIds = meds.map((m) => m.id);
      const statements = [
        db.delete(schema.doseLogs).where(eq(schema.doseLogs.memberId, args.id)),
        db.delete(schema.vitals).where(eq(schema.vitals.memberId, args.id)),
        db.delete(schema.vaccineRecords).where(eq(schema.vaccineRecords.memberId, args.id)),
        db.delete(schema.appointments).where(eq(schema.appointments.memberId, args.id)),
        db.delete(schema.reports).where(eq(schema.reports.memberId, args.id)),
        db.delete(schema.medicines).where(eq(schema.medicines.memberId, args.id)),
        db.delete(schema.members).where(eq(schema.members.id, args.id)),
      ];
      if (medIds.length > 0) {
        statements.unshift(
          db.delete(schema.doseLogs).where(inArray(schema.doseLogs.medicineId, medIds)),
        );
      }
      const [first, ...rest] = statements;
      if (first) await db.batch([first, ...rest]);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addMedicine: defineAction({
    description: "Adds a medicine for a family member with its daily dose times.",
    request: z.object({
      memberId: z.number().int().positive(),
      name: z.string().trim().min(1).max(120),
      dose: z.string().trim().max(60).default(""),
      times: z.array(timeStr).min(1).max(6),
      startDate: dateStr.nullable().default(null),
      endDate: dateStr.nullable().default(null),
      stockCount: z.number().int().min(0).max(100000).nullable().default(null),
      expiryDate: dateStr.nullable().default(null),
      notes: z.string().trim().max(500).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (!(await memberRow(db, args.memberId))) throw new Error("Member not found");
      const [row] = await db
        .insert(schema.medicines)
        .values({
          memberId: args.memberId,
          name: args.name,
          dose: args.dose,
          times: JSON.stringify([...new Set(args.times)].sort()),
          startDate: args.startDate,
          endDate: args.endDate,
          stockCount: args.stockCount,
          expiryDate: args.expiryDate,
          notes: args.notes,
        })
        .returning();
      if (!row) throw new Error("addMedicine: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  updateMedicine: defineAction({
    description: "Edits a medicine's name, dose, daily times, course dates, stock, expiry, or notes.",
    request: z.object({
      id: z.number().int().positive(),
      name: z.string().trim().min(1).max(120),
      dose: z.string().trim().max(60).default(""),
      times: z.array(timeStr).min(1).max(6),
      startDate: dateStr.nullable().default(null),
      endDate: dateStr.nullable().default(null),
      stockCount: z.number().int().min(0).max(100000).nullable().default(null),
      expiryDate: dateStr.nullable().default(null),
      notes: z.string().trim().max(500).default(""),
    }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.medicines)
        .set({
          name: args.name,
          dose: args.dose,
          times: JSON.stringify([...new Set(args.times)].sort()),
          startDate: args.startDate,
          endDate: args.endDate,
          stockCount: args.stockCount,
          expiryDate: args.expiryDate,
          notes: args.notes,
        })
        .where(eq(schema.medicines.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setStock: defineAction({
    description:
      "Sets how many doses of a medicine are left at home (after a refill or a recount); null stops tracking stock.",
    request: z.object({
      id: z.number().int().positive(),
      stockCount: z.number().int().min(0).max(100000).nullable(),
    }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.medicines)
        .set({ stockCount: args.stockCount })
        .where(eq(schema.medicines.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteMedicine: defineAction({
    description: "Deletes a medicine and its dose-proof history.",
    request: z.object({ id: z.number().int().positive() }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db.batch([
        db.delete(schema.doseLogs).where(eq(schema.doseLogs.medicineId, args.id)),
        db.delete(schema.medicines).where(eq(schema.medicines.id, args.id)),
      ]);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  confirmDose: defineAction({
    description:
      "Records the proof for one scheduled dose: taken or missed, who confirmed it, and optionally a photo of the medicine. Replaces any earlier mark for the same slot.",
    request: z.object({
      medicineId: z.number().int().positive(),
      doseDate: dateStr,
      doseTime: timeStr,
      status: z.enum(["taken", "missed"]),
      markedBy: z.string().trim().max(80).default(""),
      photo: z
        .object({
          dataBase64: uploadDataBase64,
          mimeType: z.enum(PHOTO_MIME_TYPES),
          // ISO instant the photo was captured live with the camera on the
          // phone (the file's own timestamp); null only for very old clients.
          capturedAt: z.string().nullable().default(null),
        })
        .nullable()
        .default(null),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [med] = await db
        .select()
        .from(schema.medicines)
        .where(eq(schema.medicines.id, args.medicineId));
      if (!med) throw new Error("Medicine not found");
      let photoBlobKey: string | null = null;
      let photoMime: string | null = null;
      let photoCapturedAt: Date | null = null;
      if (args.photo) {
        const bytes = decodeUpload(args.photo.dataBase64, args.photo.mimeType);
        photoBlobKey = `dose-proof/${args.medicineId}/${args.doseDate}T${args.doseTime.replace(":", "")}-${Date.now()}`;
        await ctx.blobs.put(photoBlobKey, bytes, { contentType: args.photo.mimeType });
        photoMime = args.photo.mimeType;
        // The capture instant comes from the photo file itself; an unusable
        // value falls back to the moment the proof was saved.
        const parsed = args.photo.capturedAt ? new Date(args.photo.capturedAt) : null;
        photoCapturedAt = parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date();
      }
      const [existing] = await db
        .select()
        .from(schema.doseLogs)
        .where(
          and(
            eq(schema.doseLogs.medicineId, args.medicineId),
            eq(schema.doseLogs.doseDate, args.doseDate),
            eq(schema.doseLogs.doseTime, args.doseTime),
          ),
        );
      // Stock follows the proof: a dose newly marked taken uses one dose up;
      // changing taken → missed (or undoing, in clearDose) puts it back.
      if (med.stockCount != null) {
        const wasTaken = existing?.status === "taken";
        const isTaken = args.status === "taken";
        if (wasTaken !== isTaken) {
          const next = Math.max(0, med.stockCount + (wasTaken ? 1 : 0) - (isTaken ? 1 : 0));
          await db
            .update(schema.medicines)
            .set({ stockCount: next })
            .where(eq(schema.medicines.id, med.id));
        }
      }
      // A freshly captured photo is a new proof: it goes back to "pending"
      // until a family member checks it. Keeping the old photo (no new one
      // sent) keeps its existing verification.
      const newPhoto = photoBlobKey != null;
      const values = {
        medicineId: args.medicineId,
        memberId: med.memberId,
        doseDate: args.doseDate,
        doseTime: args.doseTime,
        status: args.status,
        markedBy: args.markedBy,
        photoBlobKey: photoBlobKey ?? existing?.photoBlobKey ?? null,
        photoMime: photoMime ?? existing?.photoMime ?? null,
        photoCapturedAt: newPhoto ? photoCapturedAt : (existing?.photoCapturedAt ?? null),
        verifyStatus: newPhoto
          ? ("pending" as const)
          : (existing?.verifyStatus ?? ("pending" as const)),
        verifiedBy: newPhoto ? "" : (existing?.verifiedBy ?? ""),
        verifiedAt: newPhoto ? null : (existing?.verifiedAt ?? null),
        confirmedAt: new Date(),
      };
      let id: number;
      if (existing) {
        await db.update(schema.doseLogs).set(values).where(eq(schema.doseLogs.id, existing.id));
        id = existing.id;
      } else {
        const [row] = await db.insert(schema.doseLogs).values(values).returning();
        if (!row) throw new Error("confirmDose: insert returned no rows");
        id = row.id;
      }
      ctx.invalidateQueries();
      return { id };
    },
  }),

  clearDose: defineAction({
    description: "Removes a dose confirmation, returning that slot to unmarked.",
    request: z.object({
      medicineId: z.number().int().positive(),
      doseDate: dateStr,
      doseTime: timeStr,
    }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      const [existing] = await db
        .select()
        .from(schema.doseLogs)
        .where(
          and(
            eq(schema.doseLogs.medicineId, args.medicineId),
            eq(schema.doseLogs.doseDate, args.doseDate),
            eq(schema.doseLogs.doseTime, args.doseTime),
          ),
        );
      if (existing?.status === "taken") {
        const [med] = await db
          .select()
          .from(schema.medicines)
          .where(eq(schema.medicines.id, args.medicineId));
        if (med && med.stockCount != null) {
          await db
            .update(schema.medicines)
            .set({ stockCount: med.stockCount + 1 })
            .where(eq(schema.medicines.id, med.id));
        }
      }
      await db
        .delete(schema.doseLogs)
        .where(
          and(
            eq(schema.doseLogs.medicineId, args.medicineId),
            eq(schema.doseLogs.doseDate, args.doseDate),
            eq(schema.doseLogs.doseTime, args.doseTime),
          ),
        );
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  verifyDose: defineAction({
    description:
      "Records a family member's verdict on a dose's photo proof: \"verified\" (looks right) or \"unclear\" (photo not clear, take it again). The app itself never judges the photo — this verdict is the family's.",
    request: z.object({
      doseLogId: z.number().int().positive(),
      verdict: z.enum(["verified", "unclear"]),
      verifiedBy: z.string().trim().min(1).max(80),
    }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      const [log] = await db
        .select()
        .from(schema.doseLogs)
        .where(eq(schema.doseLogs.id, args.doseLogId));
      if (!log) throw new Error("Dose proof not found");
      if (!log.photoBlobKey) throw new Error("This dose has no photo proof to verify");
      await db
        .update(schema.doseLogs)
        .set({
          verifyStatus: args.verdict,
          verifiedBy: args.verifiedBy,
          verifiedAt: new Date(),
        })
        .where(eq(schema.doseLogs.id, args.doseLogId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addVital: defineAction({
    description:
      "Records one vitals reading for a member: a BP pair, a sugar value (with fasting/after-food context), or a weight.",
    request: z.object({
      memberId: z.number().int().positive(),
      date: dateStr,
      kind: z.enum(["bp", "sugar", "weight"]),
      systolic: z.number().int().min(40).max(300).nullable().default(null),
      diastolic: z.number().int().min(20).max(200).nullable().default(null),
      value: z.number().min(1).max(1000).nullable().default(null),
      context: z.enum(["", "fasting", "afterFood"]).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (!(await memberRow(db, args.memberId))) throw new Error("Member not found");
      if (args.kind === "bp" && (args.systolic == null || args.diastolic == null)) {
        throw new Error("BP needs both numbers");
      }
      if (args.kind !== "bp" && args.value == null) throw new Error("A value is needed");
      const [row] = await db
        .insert(schema.vitals)
        .values({
          memberId: args.memberId,
          date: args.date,
          kind: args.kind,
          systolic: args.kind === "bp" ? args.systolic : null,
          diastolic: args.kind === "bp" ? args.diastolic : null,
          value: args.kind === "bp" ? null : args.value,
          context: args.kind === "sugar" ? args.context : "",
        })
        .returning();
      if (!row) throw new Error("addVital: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteVital: defineAction({
    description: "Deletes one vitals reading.",
    request: z.object({ id: z.number().int().positive() }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.vitals).where(eq(schema.vitals.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setVaccine: defineAction({
    description:
      "Records a vaccine as given (with its date) or not given for a member, from the UIP schedule or a custom vaccine.",
    request: z.object({
      memberId: z.number().int().positive(),
      scheduleKey: z.string().trim().max(40).nullable().default(null),
      name: z.string().trim().min(1).max(120),
      givenDate: dateStr.nullable().default(null),
      notes: z.string().trim().max(500).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (!(await memberRow(db, args.memberId))) throw new Error("Member not found");
      if (args.scheduleKey) {
        const [existing] = await db
          .select()
          .from(schema.vaccineRecords)
          .where(
            and(
              eq(schema.vaccineRecords.memberId, args.memberId),
              eq(schema.vaccineRecords.scheduleKey, args.scheduleKey),
            ),
          );
        if (existing) {
          await db
            .update(schema.vaccineRecords)
            .set({ givenDate: args.givenDate, notes: args.notes, name: args.name })
            .where(eq(schema.vaccineRecords.id, existing.id));
          ctx.invalidateQueries();
          return { id: existing.id };
        }
      }
      const [row] = await db
        .insert(schema.vaccineRecords)
        .values({
          memberId: args.memberId,
          scheduleKey: args.scheduleKey,
          name: args.name,
          givenDate: args.givenDate,
          notes: args.notes,
        })
        .returning();
      if (!row) throw new Error("setVaccine: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteVaccine: defineAction({
    description: "Deletes a vaccine record the family added.",
    request: z.object({ id: z.number().int().positive() }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.vaccineRecords).where(eq(schema.vaccineRecords.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addAppointment: defineAction({
    description: "Adds a doctor appointment for a family member.",
    request: z.object({
      memberId: z.number().int().positive(),
      doctor: z.string().trim().min(1).max(120),
      place: z.string().trim().max(120).default(""),
      date: dateStr,
      time: timeStr.or(z.literal("")).default(""),
      reason: z.string().trim().max(300).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (!(await memberRow(db, args.memberId))) throw new Error("Member not found");
      const [row] = await db
        .insert(schema.appointments)
        .values({
          memberId: args.memberId,
          doctor: args.doctor,
          place: args.place,
          date: args.date,
          time: args.time,
          reason: args.reason,
        })
        .returning();
      if (!row) throw new Error("addAppointment: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  setAppointmentDone: defineAction({
    description: "Marks a doctor appointment as done or not done.",
    request: z.object({ id: z.number().int().positive(), done: z.boolean() }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.appointments)
        .set({ done: args.done ? 1 : 0 })
        .where(eq(schema.appointments.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteAppointment: defineAction({
    description: "Deletes a doctor appointment.",
    request: z.object({ id: z.number().int().positive() }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.appointments).where(eq(schema.appointments.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addReport: defineAction({
    description:
      "Saves a health report for a member, with an optional attached file (PDF or photo) stored in the workspace.",
    request: z.object({
      memberId: z.number().int().positive(),
      title: z.string().trim().min(1).max(160),
      date: dateStr,
      kind: z.enum(["lab", "prescription", "scan", "discharge", "other"]).default("lab"),
      notes: z.string().trim().max(1000).default(""),
      file: z
        .object({
          dataBase64: uploadDataBase64,
          mimeType: z.enum(REPORT_MIME_TYPES),
          fileName: z.string().trim().max(200).default(""),
        })
        .nullable()
        .default(null),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (!(await memberRow(db, args.memberId))) throw new Error("Member not found");
      let fileBlobKey: string | null = null;
      if (args.file) {
        const bytes = decodeUpload(args.file.dataBase64, args.file.mimeType);
        fileBlobKey = `reports/${args.memberId}/${Date.now()}`;
        await ctx.blobs.put(fileBlobKey, bytes, { contentType: args.file.mimeType });
      }
      const [row] = await db
        .insert(schema.reports)
        .values({
          memberId: args.memberId,
          title: args.title,
          date: args.date,
          kind: args.kind,
          notes: args.notes,
          fileBlobKey,
          fileMime: args.file?.mimeType ?? null,
          fileName: args.file?.fileName || null,
        })
        .returning();
      if (!row) throw new Error("addReport: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteReport: defineAction({
    description: "Deletes a stored health report.",
    request: z.object({ id: z.number().int().positive() }),
    response: okOut,
    handler: async (ctx, args): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.reports).where(eq(schema.reports.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  resetAllData: defineAction({
    description:
      "Wipes the whole family workspace — every member, medicine, dose proof, vitals reading, vaccine record, appointment and report. Used by the Settings reset button, which asks for an explicit confirmation first.",
    request: z.object({}),
    response: okOut,
    handler: async (ctx): Promise<z.infer<typeof okOut>> => {
      const db = ctx.db<typeof schema>();
      await db.batch([
        db.delete(schema.doseLogs),
        db.delete(schema.vitals),
        db.delete(schema.vaccineRecords),
        db.delete(schema.appointments),
        db.delete(schema.reports),
        db.delete(schema.medicines),
        db.delete(schema.members),
      ]);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
