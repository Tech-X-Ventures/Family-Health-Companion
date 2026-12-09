// The "Aaj ki Dawaai" board: every dose due today, for every member, as one
// big tappable card. Marking a dose writes the proof — scheduled slot, exact
// confirmation instant, who confirmed, and an optional photo of the medicine.

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
AlertTriangle,
Camera,
Check,
ChevronDown,
ChevronUp,
ClipboardList,
History,
Phone,
Undo2,
X,
} from "lucide-react";
import { api } from "./api";
import {
formatClock,
formatDate,
formatTime,
t,
toDateStr,
type Lang,
} from "./i18n";
import { MemberBadge, ghostBtn } from "./ui";
import { StockSetter, daysOfStock, expiryStatus, isLowStock } from "./stock";
import type { DoseLog, Medicine, Member, State } from "./types";

interface Slot {
  medicine: Medicine;
  member: Member;
  time: string;
  log?: DoseLog;
  state: "taken" | "missed" | "due" | "upcoming";
}

export function buildSlots(state: State, today: string, now: Date): Slot[] {
  const memberById = new Map(state.members.map((m) => [m.id, m]));
  const slots: Slot[] = [];
  for (const med of state.medicines) {
    if (med.startDate && med.startDate > today) continue;
    if (med.endDate && med.endDate < today) continue;
    const member = memberById.get(med.memberId);
    if (!member) continue;
    for (const time of med.times) {
      const log = state.todayLogs.find(
        (l) => l.medicineId === med.id && l.doseTime === time && l.doseDate === today,
      );
      let slotState: Slot["state"];
      if (log) {
        slotState = log.status;
      } else {
        const [h = 0, mi = 0] = time.split(":").map(Number);
        const due = new Date(now);
        due.setHours(h, mi, 0, 0);
        slotState = due.getTime() <= now.getTime() ? "due" : "upcoming";
      }
      slots.push({ medicine: med, member, time, log, state: slotState });
    }
  }
  const order = { due: 0, upcoming: 1, taken: 2, missed: 3 };
  return slots.sort(
    (a, b) => order[a.state] - order[b.state] || a.time.localeCompare(b.time),
  );
}

/**
 * Family verification for one photo proof. The app never judges what is
 * inside the photo — another family member looks at it and marks it
 * "sahi hai" (verified) or "saaf nahi — dobara lo" (not clear).
 */
function ProofVerify({
  lang,
  log,
  members,
}: {
  lang: Lang;
  log: DoseLog;
  members: Member[];
}) {
  const queryClient = useQueryClient();
  const [verifier, setVerifier] = useState(
    () => members.find((m) => m.name !== log.markedBy)?.name ?? members[0]?.name ?? "",
  );
  const [error, setError] = useState("");
  const verify = useMutation({
    mutationFn: async (verdict: "verified" | "unclear") =>
      await api.verifyDose({ doseLogId: log.id, verdict, verifiedBy: verifier.trim() }),
    onError: () => setError(t(lang, "saveError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  if (!log.hasPhoto) return null;
  return (
    <div className="mt-2 grid gap-2">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {log.verifyStatus === "verified" ? (
          <span className="stamp text-[var(--accent)]">
            <Check size={14} aria-hidden /> {t(lang, "verifyVerified")}
          </span>
        ) : log.verifyStatus === "unclear" ? (
          <span className="stamp text-[var(--bad)]">
            <X size={14} aria-hidden /> {t(lang, "verifyUnclear")}
          </span>
        ) : (
          <span className="stamp text-[var(--warn)]">{t(lang, "verifyPending")}</span>
        )}
        {log.verifyStatus !== "pending" && log.verifiedBy ? (
          <span className="text-sm text-[var(--dim)]">
            {t(lang, "verifiedByLabel")}: <strong>{log.verifiedBy}</strong>
            {log.verifiedAt ? ` · ${formatTime(log.verifiedAt, lang)}` : ""}
          </span>
        ) : null}
      </p>
      {log.verifyStatus !== "verified" ? (
        <>
          <div>
            <p className="mb-1.5 text-sm font-semibold text-[var(--text)]">
              {t(lang, "whoVerifies")}
            </p>
            <div className="flex flex-wrap gap-2">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={verifier === m.name}
                  onClick={() => setVerifier(m.name)}
                  className={`min-h-11 rounded-full px-4 py-2 font-semibold ${
                    verifier === m.name
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>
          {error ? (
            <p role="alert" className="text-sm font-medium text-[var(--bad)]">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 font-bold text-[var(--on-accent)] disabled:opacity-50"
              disabled={verify.isPending || !verifier.trim()}
              onClick={() => verify.mutate("verified")}
            >
              <Check size={18} aria-hidden /> {t(lang, "verifyBtn")}
            </button>
            <button
              type="button"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--bad)] px-4 py-2 font-bold text-[var(--bad)] disabled:opacity-50"
              disabled={verify.isPending || !verifier.trim()}
              onClick={() => verify.mutate("unclear")}
            >
              <X size={17} aria-hidden /> {t(lang, "unclearBtn")}
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

function DoseCard({
  lang,
  slot,
  members,
  today,
}: {
  lang: Lang;
  slot: Slot;
  members: Member[];
  today: string;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [markedBy, setMarkedBy] = useState(slot.member.name);
  const [photo, setPhoto] = useState<{
    dataBase64: string;
    mimeType: string;
    capturedAt: string | null;
  } | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [error, setError] = useState("");
  // Live camera proof: the photo can only come from the device's camera
  // stream, opened in this panel at confirm time. There is deliberately no
  // file input anywhere in this flow, so no gallery/downloaded/screenshot
  // image can ever be picked as dose proof.
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const closeCamera = () => {
    stopCamera();
    setCameraOpen(false);
  };

  const openCamera = async () => {
    setError("");
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(t(lang, "cameraError"));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError(t(lang, "cameraError"));
    }
  };

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  // Never leave the camera running after the card unmounts.
  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    },
    [],
  );

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;
    ctx2d.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    const dataBase64 = dataUrl.split(",")[1] ?? "";
    if (!dataBase64) return;
    // The capture instant is the moment this frame was grabbed from the
    // live camera stream — stored and shown exactly as before.
    setPhoto({
      dataBase64,
      mimeType: "image/jpeg",
      capturedAt: new Date().toISOString(),
    });
    setPhotoPreview(dataUrl);
    closeCamera();
  };

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const confirm = useMutation({
    mutationFn: async (status: "taken" | "missed") =>
      await api.confirmDose({
        medicineId: slot.medicine.id,
        doseDate: today,
        doseTime: slot.time,
        status,
        markedBy: markedBy.trim(),
        photo,
      }),
    onSuccess: () => {
      closeCamera();
      setOpen(false);
      setPhoto(null);
      setPhotoPreview("");
    },
    onError: () => setError(t(lang, "saveError")),
    onSettled: invalidate,
  });
  const clear = useMutation({
    mutationFn: async () =>
      await api.clearDose({ medicineId: slot.medicine.id, doseDate: today, doseTime: slot.time }),
    onError: () => setError(t(lang, "saveError")),
    onSettled: invalidate,
  });

  const { medicine: med, member } = slot;
  const border =
    slot.state === "taken"
      ? "border-[var(--accent)]"
      : slot.state === "missed"
        ? "border-[var(--bad)]"
        : slot.state === "due"
          ? "border-[var(--warn)]"
          : "border-[var(--border)]";

  return (
    <article className={`rounded-2xl border-2 bg-[var(--surface)] p-4 ${border}`}>
      <div className="flex items-start gap-3">
        <MemberBadge name={member.name} id={member.id} size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-snug font-bold text-[var(--text)]">
            {med.name}
            {med.dose ? <span className="font-semibold text-[var(--dim)]"> · {med.dose}</span> : null}
          </p>
          <p className="text-base text-[var(--dim)]">
            {member.name}
            {member.relation ? ` (${member.relation})` : ""} · {formatClock(slot.time, lang)}
          </p>
          {med.notes ? <p className="mt-0.5 text-sm text-[var(--dim)]">{med.notes}</p> : null}
          {med.stockCount != null ? (
            <p
              className={`mt-0.5 text-sm font-semibold ${
                isLowStock(med) ? "text-[var(--warn)]" : "text-[var(--dim)]"
              }`}
            >
              {med.stockCount} {t(lang, "stockLeft")}
              {daysOfStock(med) != null ? ` · ${daysOfStock(med)} ${t(lang, "daysOfMedicine")}` : ""}
            </p>
          ) : null}
        </div>
        <div className="shrink-0 text-right">
          {slot.state === "taken" && slot.log ? (
            <span className="stamp text-[var(--accent)]">
              <Check size={16} aria-hidden /> {t(lang, "taken")}
            </span>
          ) : slot.state === "missed" ? (
            <span className="stamp text-[var(--bad)]">
              <X size={16} aria-hidden /> {t(lang, "missed")}
            </span>
          ) : slot.state === "due" ? (
            <span className="stamp text-[var(--warn)]">{t(lang, "dueNow")}</span>
          ) : (
            <span className="text-sm font-semibold text-[var(--dim)]">{t(lang, "upcoming")}</span>
          )}
        </div>
      </div>

      {slot.log ? (
        <div className="mt-3 rounded-xl bg-[var(--surface-alt)] px-3 py-2 text-base text-[var(--text)]">
          <p>
            {slot.log.status === "taken" ? "✓" : "✗"}{" "}
            {formatTime(slot.log.confirmedAt, lang)}
            {slot.log.markedBy ? (
              <>
                {" "}· {t(lang, "confirmedBy")}: <strong>{slot.log.markedBy}</strong>
              </>
            ) : null}
          </p>
          {slot.log.photoUrl ? (
            <>
              <a
                href={slot.log.photoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--accent)] underline"
              >
                <Camera size={16} aria-hidden /> {t(lang, "viewPhoto")}
              </a>
              {slot.log.photoCapturedAt ? (
                <p className="text-sm text-[var(--dim)]">
                  {t(lang, "photoTakenAt")}: {formatTime(slot.log.photoCapturedAt, lang)}
                </p>
              ) : null}
              <ProofVerify lang={lang} log={slot.log} members={members} />
            </>
          ) : null}
          <div>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--dim)]"
              disabled={clear.isPending}
              onClick={() => clear.mutate()}
            >
              <Undo2 size={16} aria-hidden /> {t(lang, "undo")}
            </button>
          </div>
        </div>
      ) : !open ? (
        <button
          type="button"
          className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-lg font-bold text-[var(--on-accent)]"
          onClick={() => setOpen(true)}
        >
          <Check size={22} aria-hidden /> {t(lang, "markTaken")}
        </button>
      ) : (
        <div className="mt-3 grid gap-3 rounded-xl bg-[var(--surface-alt)] p-3">
          <div>
            <p className="mb-1.5 text-sm font-semibold text-[var(--text)]">{t(lang, "whoConfirmed")}</p>
            <div className="flex flex-wrap gap-2">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={markedBy === m.name}
                  onClick={() => setMarkedBy(m.name)}
                  className={`min-h-11 rounded-full px-4 py-2 font-semibold ${
                    markedBy === m.name
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  {m.id === member.id ? `${m.name} (${t(lang, "self")})` : m.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            {cameraOpen ? (
              <div className="grid gap-2">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  aria-label={t(lang, "photoProof")}
                  className="aspect-[4/3] w-full rounded-xl bg-black object-cover"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-[var(--on-accent)]"
                    onClick={capturePhoto}
                  >
                    <Camera size={20} aria-hidden /> {t(lang, "takePhotoNow")}
                  </button>
                  <button type="button" className={ghostBtn} onClick={closeCamera}>
                    {t(lang, "cancel")}
                  </button>
                </div>
              </div>
            ) : photo ? (
              <div className="grid gap-2">
                <img
                  src={photoPreview}
                  alt={t(lang, "photoProof")}
                  className="max-h-56 w-full rounded-xl object-cover"
                />
                <p className="text-sm font-semibold text-[var(--accent)]">
                  {t(lang, "photoAttached")}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={ghostBtn} onClick={() => void openCamera()}>
                    <Camera size={18} aria-hidden /> {t(lang, "retakePhoto")}
                  </button>
                  <button
                    type="button"
                    className={ghostBtn}
                    onClick={() => {
                      setPhoto(null);
                      setPhotoPreview("");
                    }}
                  >
                    {t(lang, "removePhoto")}
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className={ghostBtn} onClick={() => void openCamera()}>
                <Camera size={18} aria-hidden /> {t(lang, "photoProof")}
              </button>
            )}
            {cameraError ? (
              <p role="alert" className="mt-1.5 text-sm font-medium text-[var(--bad)]">
                {cameraError}
              </p>
            ) : null}
            <p className="mt-1.5 text-sm text-[var(--dim)]">{t(lang, "photoLiveOnly")}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">{t(lang, "photoHonestNote")}</p>
          </div>
          {error ? (
            <p role="alert" className="text-sm font-medium text-[var(--bad)]">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-[var(--on-accent)] disabled:opacity-50"
              disabled={confirm.isPending}
              onClick={() => confirm.mutate("taken")}
            >
              <Check size={20} aria-hidden /> {t(lang, "taken")}
            </button>
            <button
              type="button"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border border-[var(--bad)] px-4 py-3 font-bold text-[var(--bad)] disabled:opacity-50"
              disabled={confirm.isPending}
              onClick={() => confirm.mutate("missed")}
            >
              <X size={19} aria-hidden /> {t(lang, "markMissed")}
            </button>
            <button
              type="button"
              className={ghostBtn}
              onClick={() => {
                closeCamera();
                setOpen(false);
              }}
            >
              {t(lang, "cancel")}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

/** Refill + expiry warnings, computed from the family's own stock counts and expiry dates. */
function AlertsBanner({ lang, state, today }: { lang: Lang; state: State; today: string }) {
  const memberById = new Map(state.members.map((m) => [m.id, m]));
  const alerts: { med: Medicine; kind: "stock" | "expired" | "expirySoon" }[] = [];
  for (const med of state.medicines) {
    if (med.endDate && med.endDate < today) continue;
    if (isLowStock(med)) alerts.push({ med, kind: "stock" });
    const exp = expiryStatus(med, today);
    if (exp === "expired") alerts.push({ med, kind: "expired" });
    else if (exp === "soon") alerts.push({ med, kind: "expirySoon" });
  }
  if (alerts.length === 0) return null;
  return (
    <section
      aria-label={t(lang, "alertsTitle")}
      className="grid gap-3 rounded-2xl border-2 border-[var(--warn)] bg-[var(--warn-soft)] p-4"
    >
      <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--text)]">
        <AlertTriangle size={20} aria-hidden className="text-[var(--warn)]" />
        {t(lang, "alertsTitle")}
      </h3>
      {alerts.map(({ med, kind }) => {
        const member = memberById.get(med.memberId);
        const days = daysOfStock(med);
        return (
          <div key={`${med.id}-${kind}`} className="grid gap-2">
            <p className="text-base leading-snug text-[var(--text)]">
              <strong>{med.name}</strong>
              {member ? <span className="text-[var(--dim)]"> · {member.name}</span> : null}
              {" — "}
              {kind === "stock"
                ? med.stockCount === 0
                  ? t(lang, "medicineFinished")
                  : `${days ?? 0} ${t(lang, "daysOfMedicine")} (${med.stockCount} ${t(lang, "stockLeft")})`
                : kind === "expired"
                  ? `${t(lang, "expiredOn")} ${med.expiryDate ? formatDate(med.expiryDate, lang) : ""}`
                  : `${t(lang, "expiresOn")} ${med.expiryDate ? formatDate(med.expiryDate, lang) : ""}`}
            </p>
            {kind === "stock" ? <StockSetter lang={lang} medicine={med} /> : null}
          </div>
        );
      })}
    </section>
  );
}

/** The trust view: at a glance, has each member taken today's medicine or not? */
function FamilyProofView({
  lang,
  state,
  slots,
}: {
  lang: Lang;
  state: State;
  slots: Slot[];
}) {
  return (
    <section aria-label={t(lang, "familyProofTitle")} className="grid gap-2">
      <h3 className="font-serif text-xl font-bold text-[var(--text)]">
        {t(lang, "familyProofTitle")}
      </h3>
      <ul className="grid gap-2">
        {state.members.map((member) => {
          const mine = slots.filter((s) => s.member.id === member.id);
          const taken = mine.filter((s) => s.state === "taken").length;
          const missed = mine.filter((s) => s.state === "missed").length;
          const left = mine.length - taken - missed;
          const lastLog = mine
            .filter((s) => s.log)
            .map((s) => s.log!)
            .sort((a, b) => b.confirmedAt.localeCompare(a.confirmedAt))[0];
          const photoLogs = mine
            .map((s) => s.log)
            .filter((l): l is DoseLog => !!l?.hasPhoto);
          const photoPending = photoLogs.filter((l) => l.verifyStatus === "pending").length;
          const photoVerified = photoLogs.filter((l) => l.verifyStatus === "verified").length;
          const photoUnclear = photoLogs.filter((l) => l.verifyStatus === "unclear").length;
          const allTaken = mine.length > 0 && left === 0 && missed === 0;
          return (
            <li
              key={member.id}
              className={`rounded-2xl border-2 bg-[var(--surface)] px-3 py-2.5 ${
                allTaken
                  ? "border-[var(--accent)]"
                  : missed > 0
                    ? "border-[var(--bad)]"
                    : "border-[var(--border)]"
              }`}
            >
              <div className="flex items-center gap-3">
                <MemberBadge name={member.name} id={member.id} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="text-lg leading-tight font-bold text-[var(--text)]">
                    {member.name}
                    {member.relation ? (
                      <span className="font-normal text-[var(--dim)]"> ({member.relation})</span>
                    ) : null}
                  </p>
                  <p className="text-sm text-[var(--dim)]">
                    {mine.length === 0
                      ? t(lang, "noDoseToday")
                      : `${taken}/${mine.length} ${t(lang, "takenCount")}${
                          left > 0 ? ` · ${left} ${t(lang, "someLeft")}` : ""
                        }${missed > 0 ? ` · ${missed} ${t(lang, "dosesMissedWord")}` : ""}`}
                    {lastLog
                      ? ` · ${t(lang, "lastProof")}: ${formatTime(lastLog.confirmedAt, lang)}${lastLog.markedBy ? ` (${lastLog.markedBy})` : ""}`
                      : ""}
                  </p>
                  {photoLogs.length > 0 ? (
                    <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm font-semibold">
                      {photoPending > 0 ? (
                        <span className="text-[var(--warn)]">
                          {photoPending} {t(lang, "photoPendingCount")}
                        </span>
                      ) : null}
                      {photoVerified > 0 ? (
                        <span className="text-[var(--accent)]">
                          {photoVerified} {t(lang, "photoVerifiedWord")}
                        </span>
                      ) : null}
                      {photoUnclear > 0 ? (
                        <span className="text-[var(--bad)]">
                          {photoUnclear} {t(lang, "photoUnclearWord")}
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                </div>
                {mine.length > 0 ? (
                  allTaken ? (
                    <span className="stamp shrink-0 text-[var(--accent)]">
                      <Check size={15} aria-hidden /> {t(lang, "allTaken")}
                    </span>
                  ) : missed > 0 && left === 0 ? (
                    <span className="stamp shrink-0 text-[var(--bad)]">
                      <X size={15} aria-hidden /> {t(lang, "missed")}
                    </span>
                  ) : (
                    <span className="stamp shrink-0 text-[var(--warn)]">{t(lang, "someLeft")}</span>
                  )
                ) : null}
              </div>
              {member.phone ? (
                missed > 0 ? (
                  <a
                    href={`tel:${member.phone.replace(/[^+\d]/g, "")}`}
                    className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--bad)] px-4 py-2 text-base font-bold text-white"
                    aria-label={`${t(lang, "callToRemind")} — ${member.name}`}
                  >
                    <Phone size={18} aria-hidden /> {t(lang, "callToRemind")}
                  </a>
                ) : (
                  <a
                    href={`tel:${member.phone.replace(/[^+\d]/g, "")}`}
                    className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-bold text-[var(--accent)]"
                    aria-label={`${t(lang, "callNow")} — ${member.name}`}
                  >
                    <Phone size={17} aria-hidden /> {t(lang, "callNow")}
                  </a>
                )
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-[var(--dim)]">{t(lang, "photoHonestNote")}</p>
    </section>
  );
}

export function TodaySection({
  lang,
  state,
  onAddMedicine,
  onShowMonthly,
}: {
  lang: Lang;
  state: State;
  onAddMedicine: () => void;
  onShowMonthly: () => void;
}) {
  const today = toDateStr(new Date());
  const now = new Date();
  const slots = useMemo(() => buildSlots(state, today, now), [state, today]);
  const [showHistory, setShowHistory] = useState(false);

  const medById = useMemo(() => new Map(state.medicines.map((m) => [m.id, m])), [state.medicines]);
  const memberById = useMemo(() => new Map(state.members.map((m) => [m.id, m])), [state.members]);
  const historyByDay = useMemo(() => {
    const groups = new Map<string, DoseLog[]>();
    for (const log of state.history) {
      const list = groups.get(log.doseDate) ?? [];
      list.push(log);
      groups.set(log.doseDate, list);
    }
    return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [state.history]);

  const allDone = slots.length > 0 && slots.every((s) => s.state === "taken" || s.state === "missed");

  return (
    <section aria-label={t(lang, "todaysMedicines")} className="grid gap-4">
      <h2 className="font-serif text-2xl font-bold text-[var(--text)]">
        {t(lang, "todaysMedicines")} · {formatDate(today, lang)}
      </h2>

      <FamilyProofView lang={lang} state={state} slots={slots} />
      <AlertsBanner lang={lang} state={state} today={today} />

      {slots.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-lg text-[var(--text)]">{t(lang, "noMedicinesToday")}</p>
          <button
            type="button"
            className="mt-3 inline-flex min-h-12 items-center rounded-xl bg-[var(--accent)] px-5 font-semibold text-[var(--on-accent)]"
            onClick={onAddMedicine}
          >
            {t(lang, "addMedicine")}
          </button>
        </div>
      ) : (
        <>
          {allDone ? (
            <p className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-lg font-semibold text-[var(--accent)]">
              {t(lang, "allDoneToday")}
            </p>
          ) : null}
          <div className="grid gap-3">
            {slots.map((slot) => (
              <DoseCard
                key={`${slot.medicine.id}-${slot.time}`}
                lang={lang}
                slot={slot}
                members={state.members}
                today={today}
              />
            ))}
          </div>
        </>
      )}

      <button
        type="button"
        className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-[var(--on-accent)]"
        onClick={onShowMonthly}
      >
        <ClipboardList size={21} aria-hidden /> {t(lang, "viewMonthlyReport")}
      </button>

      <div className="mt-2">
        <button
          type="button"
          className="flex min-h-12 w-full items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 font-bold text-[var(--text)]"
          aria-expanded={showHistory}
          onClick={() => setShowHistory((v) => !v)}
        >
          <span className="inline-flex items-center gap-2">
            <History size={19} aria-hidden /> {t(lang, "proofHistory")}
          </span>
          {showHistory ? <ChevronUp size={19} aria-hidden /> : <ChevronDown size={19} aria-hidden />}
        </button>
        {showHistory ? (
          <div className="mt-3 grid gap-4">
            <p className="text-sm text-[var(--dim)]">{t(lang, "photoHonestNote")}</p>
            {historyByDay.length === 0 ? (
              <p className="text-base text-[var(--dim)]">{t(lang, "noProofYet")}</p>
            ) : (
              historyByDay.map(([day, logs]) => (
                <div key={day}>
                  <h3 className="mb-2 font-serif text-lg font-bold text-[var(--text)]">
                    {formatDate(day, lang)}
                  </h3>
                  <ul className="grid gap-2">
                    {logs.map((log) => {
                      const med = medById.get(log.medicineId);
                      const member = memberById.get(log.memberId);
                      return (
                        <li
                          key={log.id}
                          className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5"
                        >
                          <span
                            className={`stamp mt-0.5 shrink-0 text-sm ${
                              log.status === "taken" ? "text-[var(--accent)]" : "text-[var(--bad)]"
                            }`}
                          >
                            {log.status === "taken" ? <Check size={14} aria-hidden /> : <X size={14} aria-hidden />}
                            {log.status === "taken" ? t(lang, "taken") : t(lang, "missed")}
                          </span>
                          <div className="min-w-0 text-base text-[var(--text)]">
                            <p className="font-semibold">
                              {med?.name ?? "—"}
                              {member ? <span className="font-normal text-[var(--dim)]"> · {member.name}</span> : null}
                            </p>
                            <p className="text-sm text-[var(--dim)]">
                              {t(lang, "scheduled")} {formatClock(log.doseTime, lang)} ·{" "}
                              {formatTime(log.confirmedAt, lang)}
                              {log.markedBy ? ` · ${t(lang, "confirmedBy")}: ${log.markedBy}` : ""}
                            </p>
                            {log.photoUrl ? (
                              <>
                                <a
                                  href={log.photoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--accent)] underline"
                                >
                                  <Camera size={15} aria-hidden /> {t(lang, "viewPhoto")}
                                </a>
                                {log.photoCapturedAt ? (
                                  <p className="text-sm text-[var(--dim)]">
                                    {t(lang, "photoTakenAt")}:{" "}
                                    {formatTime(log.photoCapturedAt, lang)}
                                  </p>
                                ) : null}
                                <ProofVerify lang={lang} log={log} members={state.members} />
                              </>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
