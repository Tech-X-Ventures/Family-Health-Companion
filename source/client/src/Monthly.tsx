// The monthly family health report: one page for the whole family — for the
// current month, how many doses each member took, how many were marked
// missed, how many were never marked at all, and what's coming up next.
// Every number is counted from the family's own medicines and proof marks.

import { useMemo } from "react";
import { CalendarClock, ChevronLeft } from "lucide-react";
import { formatClock, formatDate, t, toDateStr, type Lang } from "./i18n";
import { MemberBadge } from "./ui";
import type { DoseLog, State } from "./types";

interface MemberMonth {
  memberId: number;
  taken: number;
  missed: number;
  notMarked: number;
  total: number;
}

export function MonthlyReport({
  lang,
  state,
  onBack,
}: {
  lang: Lang;
  state: State;
  onBack: () => void;
}) {
  const now = new Date();
  const today = toDateStr(now);
  const monthStart = `${today.slice(0, 8)}01`;
  const monthName = new Date(`${monthStart}T00:00:00`).toLocaleDateString(
    lang === "hi" ? "hi-IN" : "en-IN",
    { month: "long", year: "numeric" },
  );

  const logsByKey = useMemo(() => {
    const map = new Map<string, DoseLog>();
    for (const log of [...state.history, ...state.todayLogs]) {
      map.set(`${log.medicineId}|${log.doseDate}|${log.doseTime}`, log);
    }
    return map;
  }, [state.history, state.todayLogs]);

  const perMember = useMemo<MemberMonth[]>(() => {
    const rows = new Map<number, MemberMonth>();
    for (const m of state.members) {
      rows.set(m.id, { memberId: m.id, taken: 0, missed: 0, notMarked: 0, total: 0 });
    }
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    for (const med of state.medicines) {
      const row = rows.get(med.memberId);
      if (!row) continue;
      // Walk each day of the month up to today, inside the course window.
      for (let day = monthStart; day <= today; ) {
        const inCourse =
          (!med.startDate || med.startDate <= day) && (!med.endDate || med.endDate >= day);
        if (inCourse) {
          for (const time of med.times) {
            if (day === today) {
              const [h = 0, mi = 0] = time.split(":").map(Number);
              if (h * 60 + mi > nowMinutes) continue; // still to come today
            }
            row.total += 1;
            const log = logsByKey.get(`${med.id}|${day}|${time}`);
            if (!log) row.notMarked += 1;
            else if (log.status === "taken") row.taken += 1;
            else row.missed += 1;
          }
        }
        const next = new Date(`${day}T00:00:00`);
        next.setDate(next.getDate() + 1);
        day = toDateStr(next);
      }
    }
    return [...rows.values()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.medicines, state.members, logsByKey, monthStart, today]);

  const upcoming = state.appointments.filter((a) => a.date >= today && !a.done);
  const totals = perMember.reduce(
    (acc, r) => ({
      taken: acc.taken + r.taken,
      missed: acc.missed + r.missed,
      notMarked: acc.notMarked + r.notMarked,
      total: acc.total + r.total,
    }),
    { taken: 0, missed: 0, notMarked: 0, total: 0 },
  );

  return (
    <section aria-label={t(lang, "monthlyReport")} className="grid gap-4">
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-1 justify-self-start font-bold text-[var(--accent)]"
        onClick={onBack}
      >
        <ChevronLeft size={19} aria-hidden /> {t(lang, "backToToday")}
      </button>
      <h2 className="font-serif text-2xl font-bold text-[var(--text)]">
        {t(lang, "monthlyReport")} · {monthName}
      </h2>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-[var(--accent-soft)] px-2 py-3">
          <p className="text-2xl font-bold text-[var(--accent)]">{totals.taken}</p>
          <p className="text-sm font-semibold text-[var(--text)]">{t(lang, "takenCount")}</p>
        </div>
        <div className="rounded-2xl bg-[var(--bad-soft)] px-2 py-3">
          <p className="text-2xl font-bold text-[var(--bad)]">{totals.missed}</p>
          <p className="text-sm font-semibold text-[var(--text)]">{t(lang, "missedCount")}</p>
        </div>
        <div className="rounded-2xl bg-[var(--warn-soft)] px-2 py-3">
          <p className="text-2xl font-bold text-[var(--warn)]">{totals.notMarked}</p>
          <p className="text-sm font-semibold text-[var(--text)]">{t(lang, "notMarkedCount")}</p>
        </div>
      </div>

      <ul className="grid gap-3">
        {state.members.map((member) => {
          const row = perMember.find((r) => r.memberId === member.id);
          if (!row) return null;
          const pct = row.total > 0 ? Math.round((row.taken / row.total) * 100) : 0;
          return (
            <li
              key={member.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center gap-3">
                <MemberBadge name={member.name} id={member.id} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold text-[var(--text)]">
                    {member.name}
                    {member.relation ? (
                      <span className="font-normal text-[var(--dim)]"> ({member.relation})</span>
                    ) : null}
                  </p>
                  <p className="text-base text-[var(--dim)]">
                    {row.total === 0
                      ? t(lang, "noDoseToday")
                      : `${t(lang, "totalDoses")}: ${row.total} · ${t(lang, "takenCount")}: ${row.taken} · ${t(lang, "missedCount")}: ${row.missed} · ${t(lang, "notMarkedCount")}: ${row.notMarked}`}
                  </p>
                </div>
                {row.total > 0 ? (
                  <span className="stamp shrink-0 text-[var(--accent)]">{pct}%</span>
                ) : null}
              </div>
              {row.total > 0 ? (
                <div
                  className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--surface-alt)]"
                  role="img"
                  aria-label={`${member.name}: ${pct}%`}
                >
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      <h3 className="font-serif text-xl font-bold text-[var(--text)]">
        {t(lang, "upcomingAppointments")}
      </h3>
      {upcoming.length === 0 ? (
        <p className="text-base text-[var(--dim)]">{t(lang, "noUpcoming")}</p>
      ) : (
        <ul className="grid gap-2">
          {upcoming.map((appt) => {
            const member = state.members.find((m) => m.id === appt.memberId);
            return (
              <li
                key={appt.id}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5"
              >
                <CalendarClock size={19} aria-hidden className="shrink-0 text-[var(--accent)]" />
                <p className="text-base text-[var(--text)]">
                  <strong>{appt.doctor}</strong>
                  {member ? <span className="text-[var(--dim)]"> · {member.name}</span> : null}
                  <span className="block text-sm text-[var(--dim)]">
                    {formatDate(appt.date, lang)}
                    {appt.time ? ` · ${formatClock(appt.time, lang)}` : ""}
                    {appt.place ? ` · ${appt.place}` : ""}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-sm leading-relaxed text-[var(--dim)]">{t(lang, "monthNote")}</p>
    </section>
  );
}
