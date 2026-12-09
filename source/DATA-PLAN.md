# Data Plan

## Context provenance
- `Buzurg: roz ki dawa "li ya nahi" ka proof — sirf reminder nahi, asli saboot.` (verbatim build request; drives the dose-proof log: every 'taken' tap stores member, medicine, scheduled time, actual time, and who marked it, with an optional photo of the dose as proof)
- `Bachche: vaccination aur checkup ka hisaab.` (verbatim build request; drives the per-child vaccination tracker seeded from India's Universal Immunization Programme schedule as reference options the parent marks done)
- `Parents: poori family ke reports, dawaai, doctor appointments ek jagah.` (verbatim build request; drives members, medicines, appointments, and uploaded reports in one workspace)
- `Voice Hindi mein, taaki jo English nahi padh sakte wo bhi use kar sakein.` (verbatim build request; drives Hindi-first UI with an English toggle and browser text-to-speech in hi-IN reading today's summary aloud, plus speech input where the browser supports it)
- `Free, no login, har visitor ka apna private family workspace.` (verbatim build request; the artifact's own per-space database is the visitor's private workspace — no accounts, no external sync)

## Tested sources
No external runtime data source is used. All core records (family members, medicines, dose proofs, vaccinations, appointments, reports) are entered by the visitor and stored in the artifact's own database via server actions. Voice uses the browser's built-in Web Speech APIs (speechSynthesis with lang hi-IN; webkitSpeechRecognition where available, gracefully hidden otherwise) — no network call, nothing to probe.

### Reference data: India UIP vaccination schedule
**Used by**: client vaccination checklist for child members (reference options the parent marks as given, with date)
**Source**: India's Universal Immunisation Programme schedule as published by the Ministry of Health & Family Welfare / NHM — long-stable public schedule (BCG + OPV-0 + Hep-B at birth; Pentavalent/OPV/Rotavirus at 6, 10, 14 weeks; MR at 9 months and 16–24 months; DPT boosters at 16–24 months and 5–6 years; Td at 10 and 16 years). Shipped as a labeled reference list in the client, editable per child (parent can add custom vaccines and mark dates); it is presented as the standard schedule, not as the child's own record until the parent marks it.

## Six-feature expansion (2026-12-09 edit)
- `Saare 6 banao` (verbatim edit request): (1) Refill alert — per-medicine dose stock count (`medicines.stock_count`); one confirmed "taken" dose decrements it server-side, undo/missed restores it; days left = stock ÷ doses-per-day, warning at ≤3 days ("3 din ki dawa bachi hai") on Today, in the member's medicine list, and in the spoken summary. (2) Emergency Card — `members` gains blood_group, allergies, emergency contact name/phone, family doctor name/phone; shown on the member page with `tel:` one-tap call links. (3) Vitals Tracker — new `vitals` table (BP pair / sugar mg/dL with fasting-after-food context / weight kg), entered per member, judged against the usual ranges printed in the UI (BP <120/80; fasting sugar 70–99; after-food <140) and charted with Recharts from the entered readings only. (4) Family Proof View — top of the Today tab: per member, today's taken/total, left, missed, and the last proof time + who confirmed, computed from the same dose slots as the board. (5) Monthly Family Health Report — current-month page counted from the family's own schedule + proof marks: taken / marked-missed / never-marked per member (today's future slots excluded), family totals, and upcoming appointments. (6) Prescription Photo + Expiry Alert — prescription photos were already saveable in Reports (kind = prescription, photo/PDF upload); a filter chip now surfaces them, and `medicines.expiry_date` drives expired / expiring-within-30-days alerts on Today and in the spoken summary.
- No health data is invented anywhere in the expansion: stock, expiry, emergency details, and vitals are all typed in by the family; the only fixed reference values are the standard BP/sugar ranges, labelled in the UI as the usual range.

## Calling feature (2026-12-09 edit)
- `isme calling ka bhi feature add karo` (verbatim edit request): `members` gains an optional `phone` column (migration 0004) — the member's own number, entered by the family in the add/edit member form. One-tap `tel:` call links appear in the Family list, on the member page, and in the Family Proof View; in the Proof View a member with a missed dose today gets a prominent "Call to remind" button instead of the plain Call button. No number is ever invented or prefilled — the call buttons render only when the family has saved a number for that member. Emergency Card call buttons are unchanged.

## Photo proof trust fix (2026-12-09 edit)
- Verbatim complaint: photo proof could not be checked as right or wrong. Fix has three parts, all honest about the app's limits:
- (1) **Live capture only**: the proof photo is taken with the camera at confirm time. First shipped as a `capture="environment"` file input plus a 2-minute file-timestamp check — replaced 2026-12-09 (user: the live rule "is not actually enforced yet… a just-downloaded, screenshotted or freshly-saved gallery image still passes"). The dose-proof flow now has **no file input at all**: tapping the photo button opens the device camera in-page via `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })`, shows the live preview, and the shutter grabs the frame from that stream to a canvas. There is no gallery/download/screenshot pick path for dose proof anywhere in the app (the Reports tab's file upload is for reports/prescriptions, not dose proof). If the camera cannot open (permission denied / no camera), an honest error is shown and the dose can still be confirmed without a photo — no file-picker fallback is offered. The capture instant is the moment the frame was grabbed (`dose_logs.photo_captured_at`, migration 0005) and is stored and shown next to the photo ("Photo taken …"), exactly as before.
- (2) **Family verification**: `dose_logs` gains `verify_status` (pending / verified / unclear), `verified_by`, `verified_at`. A new photo starts at "pending"; any family member picks their name and marks it "Verified — sahi hai" or "Not clear — dobara lo" (new `verifyDose` action). Status shows on the dose card, in the 30-day proof history, and as per-member counts in the Family Proof View.
- (3) **Honesty in the UI**: wherever photo proof is shown (confirm panel, proof history, Family Proof View) the app states plainly that it cannot judge what is inside a photo — verification comes from the family, not the app. No image analysis or AI judgement was added, deliberately: claiming the app "detects" a correct photo would be false.

## Reset / clear data (2026-12-09 edit)
- Settings area (gear button in the header) holds a red "Reset all data" button. It never deletes on one tap: the first tap opens an explicit "Are you sure? This will delete all family data and cannot be undone" step with Cancel / "Yes, delete everything". The `resetAllData` action then deletes every row from dose_logs, vitals, vaccine_records, appointments, reports, medicines and members in one batch, and the app returns to the fresh no-members welcome state.

## Default language (2026-12-09 edit)
- `Default english karo` (verbatim edit request): the app now opens in English by default. `loadLang()` in App.tsx returns "en" unless the visitor previously saved "hi" in localStorage — a saved Hindi choice is still honoured, and the हिंदी/English toggle in the header is unchanged.

## Long-term data behavior
- **Refresh policy**: None — no external data. The page reads the family's own stored records on open.
- **Growth**: Dose-proof logs, vaccination records, appointments, and reports accumulate as the family uses the app; history views are capped with sensible limits and grouped by day/member.
- **Ordering**: Today's doses by scheduled time; proof history newest first; appointments upcoming first; reports newest first.
- **Time semantics**: Dose proof stores the scheduled slot and the actual marked instant; times render viewer-local (Asia/Kolkata for this user). Vaccination and appointment dates are plain calendar dates chosen by the user.

## Rejected approaches
- **Tried**: Considering a server-side TTS/voice service or ctx.inference for voice
  **Why rejected**: Voice must work free, instantly, and in Hindi on the visitor's phone; the browser's built-in speechSynthesis (hi-IN) and SpeechRecognition do this with no account, no cost, and no data leaving the device. Inference is reserved for nothing here — no AI-generated health content, so nothing medical is ever invented.
- **Tried**: Seeding a demo family with sample members/medicines
  **Why rejected**: The brief asks for each visitor's own private family workspace; core rows must be the user's real family, so the app starts empty with a guided first-run to add the first member.

Imagery not needed: this is a functional family health tracker whose design is typography- and stamp-led for elderly readability; no photographic subjects are depicted, and report/medicine photos are the user's own optional uploads stored as blobs.
