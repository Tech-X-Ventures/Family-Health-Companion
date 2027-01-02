// Family Health Companion — one private workspace for the whole family's
// health: today's medicines with real proof of each dose taken, children's
// vaccination records (UIP), doctor appointments, and reports. Voice-first
// in Hindi so family members who can't read English can still use it.

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
CalendarCheck2,
FileText,
Pill,
Settings as SettingsIcon,
Stethoscope,
Syringe,
Trash2,
Users,
Volume2,
VolumeX,
X,
} from "lucide-react";
import { api } from "./api";
import { addDays, formatDate, t, toDateStr, type Lang } from "./i18n";
import { speak, stopSpeaking } from "./voice";
import { buildSlots, TodaySection } from "./Today";
import { FamilySection } from "./Family";
import { VaccinesSection } from "./Vaccines";
import { DoctorSection } from "./Doctor";
import { ReportsSection } from "./Reports";
import { MedicineForm } from "./forms";
import { MonthlyReport } from "./Monthly";
import { daysOfStock, expiryStatus, isLowStock } from "./stock";
import type { State } from "./types";

type Tab = "today" | "family" | "vaccines" | "doctor" | "reports";

const LANG_KEY = "fhc-lang";

function loadLang(): Lang {
  try {
    return window.localStorage.getItem(LANG_KEY) === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

/** Spoken summary of today, built only from the family's own records. */
function buildSummary(state: State, lang: Lang, today: string): string {
  const slots = buildSlots(state, today, new Date());
  const parts: string[] = [];
  if (lang === "hi") {
    parts.push(`आज ${formatDate(today, "hi")}।`);
    if (state.members.length === 0) {
      parts.push("अभी परिवार का कोई सदस्य नहीं जोड़ा गया है।");
      return parts.join(" ");
    }
    if (slots.length === 0) parts.push("आज के लिए कोई दवा नहीं रखी है।");
    for (const member of state.members) {
      const mine = slots.filter((s) => s.member.id === member.id);
      if (mine.length === 0) continue;
      const taken = mine.filter((s) => s.state === "taken").length;
      const missed = mine.filter((s) => s.state === "missed").length;
      const left = mine.length - taken - missed;
      let line = `${member.name} की ${mine.length} दवाओं में से ${taken} ली जा चुकी हैं`;
      if (left > 0) line += `, ${left} बाकी हैं`;
      if (missed > 0) line += `, ${missed} छूट गईं`;
      parts.push(`${line}।`);
    }
    for (const med of state.medicines) {
      const who = state.members.find((m) => m.id === med.memberId);
      if (isLowStock(med)) {
        parts.push(
          med.stockCount === 0
            ? `${who ? `${who.name} की ` : ""}${med.name} खत्म हो गई है, नई लानी है।`
            : `${who ? `${who.name} की ` : ""}${med.name} बस ${daysOfStock(med) ?? 0} दिन की बची है।`,
        );
      }
      if (expiryStatus(med, today) === "expired") {
        parts.push(`${med.name} एक्सपायर हो गई है।`);
      }
    }
    const next = state.appointments.find((a) => a.date >= today && !a.done);
    if (next) {
      const who = state.members.find((m) => m.id === next.memberId);
      parts.push(
        `अगला डॉक्टर अपॉइंटमेंट ${formatDate(next.date, "hi")} को ${next.doctor} के पास है${who ? `, ${who.name} के लिए` : ""}।`,
      );
    }
    return parts.join(" ");
  }
  parts.push(`Today is ${formatDate(today, "en")}.`);
  if (state.members.length === 0) {
    parts.push("No family members have been added yet.");
    return parts.join(" ");
  }
  if (slots.length === 0) parts.push("No medicines are set for today.");
  for (const member of state.members) {
    const mine = slots.filter((s) => s.member.id === member.id);
    if (mine.length === 0) continue;
    const taken = mine.filter((s) => s.state === "taken").length;
    const missed = mine.filter((s) => s.state === "missed").length;
    const left = mine.length - taken - missed;
    let line = `${member.name}: ${taken} of ${mine.length} medicines taken`;
    if (left > 0) line += `, ${left} still left`;
    if (missed > 0) line += `, ${missed} missed`;
    parts.push(`${line}.`);
  }
  for (const med of state.medicines) {
    const who = state.members.find((m) => m.id === med.memberId);
    if (isLowStock(med)) {
      parts.push(
        med.stockCount === 0
          ? `${med.name}${who ? ` for ${who.name}` : ""} has finished — please refill.`
          : `${med.name}${who ? ` for ${who.name}` : ""} has only ${daysOfStock(med) ?? 0} days left.`,
      );
    }
    if (expiryStatus(med, today) === "expired") {
      parts.push(`${med.name} has expired.`);
    }
  }
  const next = state.appointments.find((a) => a.date >= today && !a.done);
  if (next) {
    const who = state.members.find((m) => m.id === next.memberId);
    parts.push(
      `Next doctor appointment is on ${formatDate(next.date, "en")} with ${next.doctor}${who ? ` for ${who.name}` : ""}.`,
    );
  }
  return parts.join(" ");
}

export function App() {
  const [lang, setLang] = useState<Lang>(loadLang);
  const [tab, setTab] = useState<Tab>("today");
  const [addingMember, setAddingMember] = useState(false);
  const [quickAddMed, setQuickAddMed] = useState(false);
  const [showMonthly, setShowMonthly] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const today = toDateStr(new Date());
  const historyFrom = useMemo(() => addDays(today, -30), [today]);
  const state = useQuery({
    queryKey: ["state", today, historyFrom],
    queryFn: () => api.getState({ today, historyFrom }),
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* private mode — language just won't persist */
    }
  }, [lang]);

  useEffect(() => {
    if (!speaking) return;
    const timer = window.setInterval(() => {
      if (!window.speechSynthesis?.speaking) setSpeaking(false);
    }, 400);
    return () => window.clearInterval(timer);
  }, [speaking]);

  useEffect(() => () => stopSpeaking(), []);

  const data = state.data;
  const tabs: { key: Tab; label: string; icon: typeof Pill }[] = [
    { key: "today", label: t(lang, "today"), icon: CalendarCheck2 },
    { key: "family", label: t(lang, "family"), icon: Users },
    { key: "vaccines", label: t(lang, "vaccines"), icon: Syringe },
    { key: "doctor", label: t(lang, "doctor"), icon: Stethoscope },
    { key: "reports", label: t(lang, "reports"), icon: FileText },
  ];

  const onListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!data) return;
    if (speak(buildSummary(data, lang, today), lang)) setSpeaking(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="pt-safe sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <p className="font-serif text-lg leading-tight font-bold">
            {lang === "hi" ? "परिवार सेहत साथी" : "Family Health Companion"}
          </p>
          <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t(lang, "settingsTitle")}
            aria-pressed={showSettings}
            onClick={() => {
              setShowSettings(true);
              setQuickAddMed(false);
              setShowMonthly(false);
            }}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
          >
            <SettingsIcon size={21} aria-hidden />
          </button>
          <div
            className="flex overflow-hidden rounded-full border border-[var(--border)]"
            role="group"
            aria-label="Language / भाषा"
          >
            {(["hi", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`min-h-11 px-4 font-semibold ${
                  lang === l
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {l === "hi" ? "हिंदी" : "English"}
              </button>
            ))}
          </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-4 pb-32">
        {data && data.members.length > 0 && !showSettings ? (
          <button
            type="button"
            onClick={onListen}
            className={`mb-4 flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl px-4 text-lg font-bold ${
              speaking
                ? "bg-[var(--bad)] text-white"
                : "bg-[var(--accent)] text-[var(--on-accent)]"
            }`}
          >
            {speaking ? <VolumeX size={23} aria-hidden /> : <Volume2 size={23} aria-hidden />}
            {speaking ? t(lang, "stopListening") : t(lang, "listenSummary")}
          </button>
        ) : null}

        {state.isPending ? (
          <p className="py-10 text-center text-lg text-[var(--dim)]">{t(lang, "loading")}</p>
        ) : state.isError || !data ? (
          <div className="py-10 text-center">
            <p className="text-lg text-[var(--text)]">{t(lang, "loadError")}</p>
            <button
              type="button"
              className="mt-3 inline-flex min-h-12 items-center rounded-xl bg-[var(--accent)] px-5 font-semibold text-[var(--on-accent)]"
              onClick={() => state.refetch()}
            >
              {t(lang, "retry")}
            </button>
          </div>
        ) : showSettings ? (
          <SettingsSection
            lang={lang}
            onDone={() => {
              setShowSettings(false);
              setTab("today");
            }}
          />
        ) : data.members.length === 0 && tab !== "family" && !addingMember ? (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <p className="font-serif text-2xl leading-snug font-bold">
              {lang === "hi"
                ? "पूरे परिवार की सेहत, अब एक जगह"
                : "The whole family's health, in one place"}
            </p>
            <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-[var(--dim)]">
              {t(lang, "noMembersYet")}
            </p>
            <button
              type="button"
              className="mt-5 inline-flex min-h-13 items-center rounded-xl bg-[var(--accent)] px-6 py-3 text-lg font-bold text-[var(--on-accent)]"
              onClick={() => {
                setTab("family");
                setAddingMember(true);
              }}
            >
              {t(lang, "addFirstMember")}
            </button>
          </div>
        ) : showMonthly ? (
          <MonthlyReport lang={lang} state={data} onBack={() => setShowMonthly(false)} />
        ) : quickAddMed ? (
          <section aria-label={t(lang, "addMedicine")} className="grid gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold">{t(lang, "addMedicine")}</h2>
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--dim)]"
                onClick={() => setQuickAddMed(false)}
                aria-label={t(lang, "close")}
              >
                <X size={18} aria-hidden /> {t(lang, "cancel")}
              </button>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <MedicineForm lang={lang} members={data.members} onDone={() => setQuickAddMed(false)} />
            </div>
          </section>
        ) : tab === "today" ? (
          <TodaySection
            lang={lang}
            state={data}
            onAddMedicine={() => setQuickAddMed(true)}
            onShowMonthly={() => setShowMonthly(true)}
          />
        ) : tab === "family" ? (
          <FamilySection
            lang={lang}
            state={data}
            addingMember={addingMember}
            setAddingMember={setAddingMember}
          />
        ) : tab === "vaccines" ? (
          <VaccinesSection lang={lang} state={data} />
        ) : tab === "doctor" ? (
          <DoctorSection lang={lang} state={data} />
        ) : (
          <ReportsSection lang={lang} state={data} />
        )}
      </main>

      <nav
        aria-label="Sections"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {tabs.map(({ key, label, icon: Icon }) => {
            const active = tab === key && !quickAddMed && !showMonthly && !showSettings;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setTab(key);
                  setQuickAddMed(false);
                  setShowMonthly(false);
                  setShowSettings(false);
                }}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 py-1.5 text-[13px] font-semibold ${
                  active ? "text-[var(--accent)]" : "text-[var(--dim)]"
                }`}
              >
                <Icon size={23} aria-hidden strokeWidth={active ? 2.4 : 2} />
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/**
 * Settings: currently the one destructive control — resetting the whole
 * family workspace. It always takes two deliberate taps: the reset button
 * first opens an "are you sure" step with Cancel / Delete, so one
 * accidental tap can never wipe the family's data.
 */
function SettingsSection({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const reset = useMutation({
    mutationFn: async () => await api.resetAllData({}),
    onSuccess: () => {
      setConfirming(false);
      onDone();
    },
    onError: () => setError(t(lang, "saveError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  return (
    <section aria-label={t(lang, "settingsTitle")} className="grid gap-4">
      <h2 className="font-serif text-2xl font-bold">{t(lang, "settingsTitle")}</h2>
      <div className="grid gap-3 rounded-2xl border-2 border-[var(--bad)] bg-[var(--surface)] p-4">
        <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--bad)]">
          <Trash2 size={20} aria-hidden /> {t(lang, "resetAllData")}
        </h3>
        <p className="text-base leading-relaxed text-[var(--text)]">{t(lang, "resetWarn")}</p>
        {!confirming ? (
          <button
            type="button"
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border-2 border-[var(--bad)] px-4 py-3 text-lg font-bold text-[var(--bad)]"
            onClick={() => setConfirming(true)}
          >
            <Trash2 size={19} aria-hidden /> {t(lang, "resetAllData")}
          </button>
        ) : (
          <>
            <p role="alert" className="text-lg font-bold text-[var(--text)]">
              {t(lang, "resetConfirmQ")}
            </p>
            {error ? (
              <p role="alert" className="text-base font-medium text-[var(--bad)]">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="inline-flex min-h-13 flex-1 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-lg font-bold text-[var(--text)]"
                onClick={() => setConfirming(false)}
              >
                {t(lang, "cancel")}
              </button>
              <button
                type="button"
                className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--bad)] px-4 py-3 text-lg font-bold text-white disabled:opacity-50"
                disabled={reset.isPending}
                onClick={() => reset.mutate()}
              >
                <Trash2 size={19} aria-hidden /> {t(lang, "deleteEverything")}
              </button>
            </div>
          </>
        )}
      </div>
    <p className="mt-6 text-center text-sm text-[var(--dim)]">© 2026–2027 Tech-X-Ventures. All rights reserved.</p></section>
  );
}
