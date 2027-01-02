# Family Health Companion — Run it on localhost
**Live link** - https://tech-x-ventures.github.io/Family-Health-Companion/

Tech-X-Ventures' second product, **Family Health Companion** — a family
health and medicine companion for Indian families, usable by every age
group. This folder is for running it on your own computer.

## What it can do (current version, v1.0.15)

- **Family members of all ages** — children, parents, grandparents, each
  with their own medicines, doses and health records
- **Medicine tracker with dose proof** — daily dose schedules; every dose
  is confirmed with the scheduled time, the exact time it was confirmed,
  who confirmed it, and optionally a live-camera photo of the medicine.
  The last 30 days of proof history are kept
- **Photo proof you can trust** — dose photos can only be taken live with
  the camera (no gallery upload), and any family member can mark a photo
  **Verified** or **Not clear**. The app itself never judges what is
  inside a photo — the family does
- **Refill alerts** — stock count per medicine; warns early when only a
  few days of medicine are left, and alerts on expiry dates
- **Emergency Card** — blood group, allergies, emergency contact and
  family doctor per member, with one-tap call buttons
- **Calling** — every member can have a phone number; call buttons in the
  Family list, on the member page and in the Family Proof View, plus a
  **Call to remind** button when someone misses a dose
- **Vitals Tracker** — BP, sugar (fasting / after food) and weight, with
  normal-range stamps and a trend chart
- **Children's vaccinations** — India's UIP schedule as a reference list,
  with due/overdue worked out from the child's birth date
- **Doctor appointments** — for the whole family, in one place
- **Reports** — lab reports, prescriptions, scans and discharge summaries,
  with PDF/photo upload and in-app viewing (prescription photos have
  their own filter)
- **Monthly Family Health Report** — taken / missed / not-marked counts
  and adherence per member, family totals, and upcoming appointments
- **Voice** — the day's summary read aloud in Hindi, and speak-to-type in
  forms where the browser supports it (browser Web Speech APIs — nothing
  leaves the device)
- **English by default** — with a हिंदी/English toggle in the header
- **Reset all data** — Settings (gear button) holds a red reset button;
  it asks for confirmation first and wipes the whole family workspace
- **Optional sign-in (live website)** — continue with Google, or sign in
  with a 6-digit code emailed to you, to sync your family records to
  your Tech-X-Ventures account and restore them on another device.
  A phone number is required for your account. Family Health never
  sees your Google password. Guest use keeps working without an
  account (and without a phone number), with data staying on that
  device

## What's in this folder

- `server.mjs` — local server (Bun): serves the frontend and runs the `./actions` API
- `server-node.mjs` — the same server, **for Node.js — no Bun needed at all**
- `public/` — the built Family Health Companion frontend, the same one you see in Muse
- `server/actions.js` — the real server actions (bundled): members, medicines,
  dose confirm/verify with photo proof, vitals, vaccines, appointments,
  reports, reset — everything
- `source/` — the full original source code (React client + TypeScript server)
- `drizzle/` — database migrations (SQLite tables)
- `data/` — the local database is created here (`data/family-health.db`, on first run);
  dose-proof photos and report files are saved in `data/blobs/`
- `package.json` — only the `drizzle-orm` dependency

## How to run it (Windows / Mac / Linux — same)

### With Bun (recommended)

```bash
bun install
bun run start
```

### With Node only (no Bun needed)

```bash
npm install
npm run start:node
```

Then open **http://localhost:3000** in your browser.

The app starts **empty** on first run — there is no demo family. Add your
first member with the "Add member" button and build your family's records
from there.

## If you want to put it on GitHub

This whole folder is the project — push it as the repository root. Only leave
out `node_modules/` and `data/` (your personal database and photos), plus any
`.env` file. `public/`, `server.mjs`, `server-node.mjs` and `server/actions.js`
are part of the runnable package and belong in the repo; `server/actions.js`
is built from `source/server/src/actions.ts`, so rebuild it whenever you
change the server source.

## Honest limits (same as the live app)

- **Voice** uses the browser's built-in speech APIs — it works on your phone
  and computer, not in a headless test. Hindi speech output and speech input
  depend on the browser supporting them.
- **Live-camera photo proof** needs a real camera on the device — it cannot
  be tested headlessly. On a phone it opens the rear camera in the page.
- **Calling** opens the phone dialer with a `tel:` link — it cannot place a
  call by itself, and it cannot be tested in a headless browser.
- **Local copy vs live website** — this folder copy runs only on your
  computer, with no account and no sync; export your data with the
  in-app JSON backup if you need it. On the live website, sign-in is
  optional: continue with Google or use an emailed 6-digit code to
  sync to your account (a phone number is required for your
  account), or keep using it as a guest on that device.
- **No AI, no photo judgement** — the app never decides whether a photo
  shows the right medicine. That verdict is always a family member's.


## License
Copyright (c) 2026-2027 Tech-X-Ventures.
The source code of Family Health Companion is released under the [MIT License](LICENSE).
The Tech-X-Ventures name, logo, branding and product content are not covered by the MIT License. All rights reserved.
