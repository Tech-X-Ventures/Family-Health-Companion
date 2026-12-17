// Family Health Companion — localhost server (Node.js, no Bun needed).
//
// Same idea as server.mjs, but for plain Node:
//   - Serves the built Family Health Companion frontend from ./public
//   - Implements the ./actions endpoint using the REAL bundled server
//     actions from ./server/actions.js (the same code that runs in Muse)
//   - Database is a local SQLite file (./data/family-health.db) via Node's
//     built-in node:sqlite + drizzle-orm/sqlite-proxy (no native addons)
//
// Needs Node 22.5+ (Node 24 LTS recommended). On Node 22, if you get an
// error about node:sqlite, run with:  node --experimental-sqlite server-node.mjs
//
// Run:  npm install && npm run start:node
// Then: http://localhost:3000
//
// Differences vs the Muse version (same as the Bun version):
//   - ctx.blobs is local files under ./data/blobs, served at /blobs/…,
//     so dose-proof photos and report files (PDF/photo) you upload are
//     stored on your computer and shown back in the app.
//   - There is no AI in this app at all: voice is the browser's own
//     Web Speech APIs, and no health content is ever generated.
//   - There is no login: the app opens straight into your own private
//     family workspace. The app starts EMPTY on first run — add your
//     first member with the "Add member" button.

import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import { readFile, stat, mkdir, writeFile } from "node:fs/promises";
import { join, dirname, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import { Actions } from "./server/actions.js";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DB_PATH = join(ROOT, "data", "family-health.db");

// ---------- Local SQLite database ----------
const sqlite = new DatabaseSync(DB_PATH);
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

// Run one drizzle query against node:sqlite.
// IMPORTANT: drizzle-orm/sqlite-proxy expects rows in ARRAY mode — each
// row as an array of values in column order, NOT as an object. Its
// mapResultRow reads row[columnIndex]. Returning objects gives empty
// rows (every field undefined), so convert with Object.values().
async function runQuery(sql, params, method) {
  const stmt = sqlite.prepare(sql);
  if (method === "run") {
    stmt.run(...params);
    return { rows: [] };
  }
  if (method === "get") {
    const row = stmt.get(...params);
    return { rows: row ? Object.values(row) : undefined };
  }
  if (method === "values") {
    const rows = stmt.all(...params);
    return { rows: rows.map((r) => Object.values(r)) };
  }
  return { rows: stmt.all(...params).map((r) => Object.values(r)) };
}

const db = drizzle(runQuery, async (batch) => {
  const out = [];
  for (const q of batch) out.push(await runQuery(q.sql, q.params, q.method));
  return out;
});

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
    await writeFile(path, bytes);
    await writeFile(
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
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".bcmap": "application/octet-stream",
  ".pfb": "application/octet-stream",
  ".ttf": "font/ttf",
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { "content-type": "application/json", "content-length": Buffer.byteLength(body) });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleActions(req, res) {
  const contentType = String(req.headers["content-type"] || "").toLowerCase();
  if (!contentType.startsWith("application/json")) {
    return sendJson(res, 415, { error: "Expected application/json" });
  }
  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch {
    return sendJson(res, 400, { error: "Invalid JSON body" });
  }
  const def = Actions[body?.action];
  if (!def) return sendJson(res, 404, { error: `Unknown action: ${body?.action}` });
  try {
    const args = def.request.parse(body.args ?? {});
    const result = await def.handler(ctx, args);
    const data = def.response.parse(result);
    return sendJson(res, 200, { data });
  } catch (err) {
    const message =
      err?.issues?.map?.((i) => `${i.path?.join(".")}: ${i.message}`).join("; ") ||
      err?.message ||
      String(err);
    return sendJson(res, 400, { error: message });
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
  if (!isLocalHostHeader(req.headers.host)) return "Forbidden host";
  const origin = req.headers.origin;
  if (origin) {
    let ok = false;
    try { ok = isLocalHostHeader(new URL(origin).host); } catch { ok = false; }
    if (!ok) return "Forbidden origin";
  }
  const site = req.headers["sec-fetch-site"];
  if (site && site !== "same-origin" && site !== "none") return "Forbidden site";
  return null;
}

const server = createServer(async (req, res) => {
  try {
    const localError = localRequestError(req);
    if (localError) return sendJson(res, 403, { error: localError });
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/actions" && req.method === "POST") return handleActions(req, res);
    if (url.pathname === "/health") return sendJson(res, 200, { ok: true, app: "Family Health Companion localhost" });
    if (url.pathname.startsWith("/blobs/")) {
      const safe = url.pathname
        .slice("/blobs/".length)
        .split("/")
        .filter((p) => p && p !== "." && p !== "..")
        .join("/");
      const filePath = join(BLOBS_DIR, safe);
      if (!filePath.startsWith(BLOBS_DIR)) {
        res.writeHead(403);
        return res.end("Forbidden");
      }
      try {
        const data = await readFile(filePath);
        let type = "application/octet-stream";
        try {
          const meta = JSON.parse(await readFile(filePath + ".meta", "utf8"));
          if (meta.contentType) type = meta.contentType;
        } catch {
          // No meta file — serve with a generic type.
        }
        res.writeHead(200, { "content-type": type });
        return res.end(data);
      } catch {
        res.writeHead(404);
        return res.end("Not found");
      }
    }
    const rel = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = join(PUBLIC, normalize(rel).replace(/^(\.\.[/\\])+/, ""));
    if (!filePath.startsWith(PUBLIC)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    try {
      await stat(filePath);
      const data = await readFile(filePath);
      res.writeHead(200, { "content-type": MIME[extname(filePath)] || "application/octet-stream" });
      return res.end(data);
    } catch {
      res.writeHead(404);
      return res.end("Not found");
    }
  } catch (err) {
    return sendJson(res, 500, { error: err?.message || String(err) });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Family Health Companion running at http://localhost:${PORT}`);
  console.log(`Data file: ${DB_PATH}`);
});
