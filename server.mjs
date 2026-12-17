// Family Health Companion — localhost server (Bun).
//
// Serves the built Family Health Companion frontend from ./public and
// implements the ./actions endpoint the frontend calls, using the REAL
// bundled server actions from ./server/actions.js (the same code that
// runs in Muse).
//
// The Muse runtime normally provides `ctx` (database, viewer identity,
// blobs). Locally we shim it:
//   - ctx.db()        -> a local SQLite file (./data/family-health.db) via drizzle
//   - ctx.viewer      -> the local owner, so this copy is YOUR private family workspace
//   - ctx.blobs       -> local files under ./data/blobs, served at /blobs/…,
//     so dose-proof photos and report files (PDF/photo) you upload are
//     stored on your computer and shown back in the app.
//   - There is no AI in this app at all: voice is the browser's own
//     Web Speech APIs (speech synthesis + recognition), and no health
//     content is ever generated — everything is what the family typed in.
//   - There is no login: the app opens straight into your workspace.
//     No sign-in, no account. The app starts EMPTY on first run (no demo
//     family) — add your first member with the "Add member" button.
//
// Run:  bun install && bun run start
// Then: http://localhost:3000

import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { Actions } from "./server/actions.js";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";

const ROOT = import.meta.dir;
const PORT = Number(process.env.PORT || 3000);
const DB_PATH = join(ROOT, "data", "family-health.db");

// ---------- Local SQLite database ----------
const sqlite = new Database(DB_PATH);
sqlite.exec("PRAGMA journal_mode = WAL;");
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    relation TEXT NOT NULL DEFAULT '',
    birth_date TEXT,
    phone TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    blood_group TEXT NOT NULL DEFAULT '',
    allergies TEXT NOT NULL DEFAULT '',
    emergency_name TEXT NOT NULL DEFAULT '',
    emergency_phone TEXT NOT NULL DEFAULT '',
    doctor_name TEXT NOT NULL DEFAULT '',
    doctor_phone TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS medicines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    dose TEXT NOT NULL DEFAULT '',
    times TEXT NOT NULL DEFAULT '[]',
    start_date TEXT,
    end_date TEXT,
    stock_count INTEGER,
    expiry_date TEXT,
    notes TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS dose_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    medicine_id INTEGER NOT NULL,
    member_id INTEGER NOT NULL,
    dose_date TEXT NOT NULL,
    dose_time TEXT NOT NULL,
    status TEXT NOT NULL,
    marked_by TEXT NOT NULL DEFAULT '',
    photo_blob_key TEXT,
    photo_mime TEXT,
    photo_captured_at INTEGER,
    verify_status TEXT NOT NULL DEFAULT 'pending',
    verified_by TEXT NOT NULL DEFAULT '',
    verified_at INTEGER,
    confirmed_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS vaccine_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    schedule_key TEXT,
    name TEXT NOT NULL,
    given_date TEXT,
    notes TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    doctor TEXT NOT NULL,
    place TEXT NOT NULL DEFAULT '',
    date TEXT NOT NULL,
    time TEXT NOT NULL DEFAULT '',
    reason TEXT NOT NULL DEFAULT '',
    done INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS vitals (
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
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'lab',
    notes TEXT NOT NULL DEFAULT '',
    file_blob_key TEXT,
    file_mime TEXT,
    file_name TEXT,
    created_at INTEGER NOT NULL
  );
`);
// In case the DB was created by an older version of this package, make sure
// the columns added later exist.
for (const [table, column] of [
  ["members", "phone TEXT NOT NULL DEFAULT ''"],
  ["members", "blood_group TEXT NOT NULL DEFAULT ''"],
  ["members", "allergies TEXT NOT NULL DEFAULT ''"],
  ["members", "emergency_name TEXT NOT NULL DEFAULT ''"],
  ["members", "emergency_phone TEXT NOT NULL DEFAULT ''"],
  ["members", "doctor_name TEXT NOT NULL DEFAULT ''"],
  ["members", "doctor_phone TEXT NOT NULL DEFAULT ''"],
  ["medicines", "stock_count INTEGER"],
  ["medicines", "expiry_date TEXT"],
  ["dose_logs", "photo_captured_at INTEGER"],
  ["dose_logs", "verify_status TEXT NOT NULL DEFAULT 'pending'"],
  ["dose_logs", "verified_by TEXT NOT NULL DEFAULT ''"],
  ["dose_logs", "verified_at INTEGER"],
]) {
  try {
    sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${column};`);
  } catch {
    // Column already exists — ignore.
  }
}

const db = drizzle(sqlite);

// drizzle-orm/bun-sqlite has no db.batch() (the Muse runtime's DB does),
// but several actions use it to run a list of deletes together (delete a
// member, reset all data). Shim it: run each statement in order. Each item
// is a drizzle query builder, so awaiting it executes it.
db.batch = async (statements) => {
  const results = [];
  for (const stmt of statements) results.push(await stmt);
  return results;
};

// ---------- Local blob storage (dose-proof photos + report files) ----------
// ctx.blobs in Muse stores owned blobs; locally they are plain files
// under ./data/blobs, served back at /blobs/<key>. Keys are generated by
// the server actions (dose-proof/<medicineId>/… and reports/<memberId>/…),
// never by the client, and are sanitised here so they can never escape
// the blobs directory.
const BLOBS_DIR = join(ROOT, "data", "blobs");
function safeBlobKey(key) {
  return String(key)
    .split("/")
    .filter((p) => p && p !== "." && p !== "..")
    .join("/");
}
const localBlobs = {
  async put(key, bytes, opts) {
    const safe = safeBlobKey(key);
    const dir = join(BLOBS_DIR, safe.split("/").slice(0, -1).join("/"));
    await mkdir(dir, { recursive: true });
    const path = join(BLOBS_DIR, safe);
    await Bun.write(path, bytes);
    await Bun.write(
      path + ".meta",
      JSON.stringify({ contentType: opts?.contentType || "application/octet-stream" }),
    );
  },
  async getUrl(key) {
    return `/blobs/${safeBlobKey(key)}`;
  },
};

// ---------- ctx shim (what the Muse runtime normally provides) ----------
const ctx = {
  viewer: { isOwner: true, source: "local", userId: "local" },
  db: () => db,
  blobs: localBlobs,
  invalidateQueries: () => {},
};

// ---------- HTTP server ----------
const PUBLIC = join(ROOT, "public");

// Security (M1, 17 Dec 2026): cap request bodies (a 10 MB upload is about
// 13.4 MB of base64 JSON, so 15 MB leaves headroom), serve blobs sandboxed
// so an uploaded file can never run script on this origin, and never leak
// internal error messages to the client. Validation issue messages and the
// known user-facing action errors below are safe to show as they are.
const MAX_BODY_BYTES = 15 * 1024 * 1024;
const BLOB_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);
const SAFE_ERROR_MESSAGES = new Set([
  "Member not found",
  "Medicine not found",
  "File is empty or not valid base64",
  "File is too large (over 10 MB)",
  "File content does not match its type",
]);
function blobHeaders(type) {
  return {
    "content-type": type,
    "content-disposition": "inline",
    "x-content-type-options": "nosniff",
    "content-security-policy": "sandbox",
    "cache-control": "private, no-store",
  };
}
function actionError(err) {
  if (Array.isArray(err?.issues) && err.issues.length) {
    return {
      status: 400,
      message: err.issues.map((i) => `${i.path?.join(".")}: ${i.message}`).join("; "),
    };
  }
  if (SAFE_ERROR_MESSAGES.has(err?.message)) {
    return { status: 400, message: err.message };
  }
  console.error(err);
  return { status: 500, message: "Something went wrong. Please try again." };
}

// Read the request body as text, refusing anything over the cap instead of
// buffering it all into memory. Returns null when the body is too large.
async function readBodyText(req) {
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return null;
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      try {
        await reader.cancel();
      } catch {
        // Already closed — nothing to cancel.
      }
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function handleActions(req) {
  const contentType = String(req.headers.get("content-type") || "").toLowerCase();
  if (!contentType.startsWith("application/json")) {
    return Response.json({ error: "Expected application/json" }, { status: 415 });
  }
  const text = await readBodyText(req);
  if (text === null) {
    return Response.json({ error: "Request body too large" }, { status: 413 });
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const def = Actions[body?.action];
  if (!def) {
    return Response.json({ error: "Unknown action" }, { status: 404 });
  }
  try {
    const args = def.request.parse(body.args ?? {});
    const result = await def.handler(ctx, args);
    const data = def.response.parse(result);
    return Response.json({ data });
  } catch (err) {
    const { status, message } = actionError(err);
    return Response.json({ error: message }, { status });
  }
}


// Security (H1, 17 Dec 2026): this server has no login and full access to
// the user's data, so it must only ever answer this computer itself.
// Binding to 127.0.0.1 (below) stops the LAN; these checks stop other
// websites in the user's browser (CSRF / DNS rebinding) from calling it.
function isLocalHostHeader(host) {
  if (!host) return false;
  const name = String(host).toLowerCase().replace(/:\d+$/, "").replace(/^\[|\]$/g, "");
  return name === "localhost" || name === "127.0.0.1" || name === "::1";
}
function localRequestError(req) {
  if (!isLocalHostHeader(req.headers.get("host"))) return "Forbidden host";
  const origin = req.headers.get("origin");
  if (origin) {
    let ok = false;
    try { ok = isLocalHostHeader(new URL(origin).host); } catch { ok = false; }
    if (!ok) return "Forbidden origin";
  }
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return "Forbidden site";
  return null;
}

Bun.serve({
  port: PORT,
  hostname: "127.0.0.1",
  maxRequestBodySize: MAX_BODY_BYTES,
  async fetch(req) {
    const localError = localRequestError(req);
    if (localError) return Response.json({ error: localError }, { status: 403 });
    const url = new URL(req.url);
    if (url.pathname === "/actions" && req.method === "POST") {
      return handleActions(req);
    }
    if (url.pathname === "/health") {
      return Response.json({ ok: true, app: "Family Health Companion localhost" });
    }
    if (url.pathname.startsWith("/blobs/")) {
      const safe = url.pathname
        .slice("/blobs/".length)
        .split("/")
        .filter((p) => p && p !== "." && p !== "..")
        .join("/");
      const filePath = join(BLOBS_DIR, safe);
      if (!filePath.startsWith(BLOBS_DIR)) return new Response("Forbidden", { status: 403 });
      const file = Bun.file(filePath);
      if (!(await file.exists())) return new Response("Not found", { status: 404 });
      let type = "application/octet-stream";
      try {
        const meta = JSON.parse(await Bun.file(filePath + ".meta").text());
        // Only ever serve the allowlisted upload types inline; anything
        // stored by an older version (e.g. SVG) downloads as generic data.
        if (BLOB_CONTENT_TYPES.has(meta.contentType)) type = meta.contentType;
      } catch {
        // No meta file — serve with a generic type.
      }
      return new Response(file, { headers: blobHeaders(type) });
    }
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    const file = Bun.file(join(PUBLIC, path));
    if (await file.exists()) return new Response(file);
    return new Response("Not found", { status: 404 });
  },
});

console.log(`Family Health Companion running at http://localhost:${PORT}`);
console.log(`Data file: ${DB_PATH}`);
