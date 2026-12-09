// The Doctor tab: upcoming appointments for the whole family, with past ones
// kept below, and a simple add form.

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Check, MapPin } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { formatClock, formatDate, t, toDateStr, type Lang } from "./i18n";
import { DeleteButton, Field, MemberBadge, VoiceInput, ghostBtn, inputCls, primaryBtn } from "./ui";
import type { Appointment, State } from "./types";

const FIELDS = actionFields<typeof Actions>();

function AppointmentRow({
  lang,
  state,
  appt,
  past,
}: {
  lang: Lang;
  state: State;
  appt: Appointment;
  past: boolean;
}) {
  const queryClient = useQueryClient();
  const member = state.members.find((m) => m.id === appt.memberId);
  const toggle = useMutation({
    mutationFn: async () => await api.setAppointmentDone({ id: appt.id, done: !appt.done }),
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  const del = useMutation({
    mutationFn: async () => await api.deleteAppointment({ id: appt.id }),
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  return (
    <li
      className={`rounded-2xl border bg-[var(--surface)] p-4 ${
        appt.done ? "border-[var(--border)] opacity-70" : "border-[var(--border)]"
      }`}
    >
      <div className="flex items-start gap-3">
        {member ? <MemberBadge name={member.name} id={member.id} size={46} /> : null}
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold text-[var(--text)]">{appt.doctor}</p>
          <p className="text-base text-[var(--dim)]">
            {member?.name}
            {member?.relation ? ` (${member.relation})` : ""} · {formatDate(appt.date, lang)}
            {appt.time ? ` · ${formatClock(appt.time, lang)}` : ""}
          </p>
          {appt.place ? (
            <p className="mt-0.5 flex items-center gap-1 text-sm text-[var(--dim)]">
              <MapPin size={14} aria-hidden /> {appt.place}
            </p>
          ) : null}
          {appt.reason ? <p className="mt-0.5 text-sm text-[var(--dim)]">{appt.reason}</p> : null}
        </div>
        {appt.done ? (
          <span className="stamp shrink-0 text-sm text-[var(--accent)]">
            <Check size={14} aria-hidden /> {t(lang, "done")}
          </span>
        ) : null}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1">
        {!past || !appt.done ? (
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 font-semibold text-[var(--accent)]"
            disabled={toggle.isPending}
            onClick={() => toggle.mutate()}
          >
            <Check size={16} aria-hidden /> {appt.done ? t(lang, "undo") : t(lang, "done")}
          </button>
        ) : null}
        <DeleteButton
          lang={lang}
          label={t(lang, "remove")}
          warning=""
          pending={del.isPending}
          onDelete={() => del.mutate()}
        />
      </div>
    </li>
  );
}

export function DoctorSection({ lang, state }: { lang: Lang; state: State }) {
  const queryClient = useQueryClient();
  const today = toDateStr(new Date());
  const [adding, setAdding] = useState(false);
  const [memberId, setMemberId] = useState(state.members[0]?.id ?? 0);
  const [doctor, setDoctor] = useState("");
  const [place, setPlace] = useState("");
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const add = useMutation({
    mutationFn: async () =>
      await api.addAppointment({
        memberId,
        doctor: doctor.trim(),
        place: place.trim(),
        date,
        time,
        reason: reason.trim(),
      }),
    onSuccess: () => {
      setAdding(false);
      setDoctor("");
      setPlace("");
      setTime("");
      setReason("");
      setError("");
    },
    onError: () => setError(t(lang, "saveError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  const upcoming = state.appointments.filter((a) => a.date >= today);
  const past = state.appointments.filter((a) => a.date < today).reverse();

  return (
    <section aria-label={t(lang, "appointments")} className="grid gap-4">
      <h2 className="font-serif text-2xl font-bold text-[var(--text)]">{t(lang, "appointments")}</h2>

      {state.members.length === 0 ? (
        <p className="text-lg text-[var(--text)]">{t(lang, "noMembersYet")}</p>
      ) : (
        <>
          {upcoming.length === 0 && !adding ? (
            <p className="text-base text-[var(--dim)]">{t(lang, "noAppointments")}</p>
          ) : null}
          <ul className="grid gap-3">
            {upcoming.map((appt) => (
              <AppointmentRow key={appt.id} lang={lang} state={state} appt={appt} past={false} />
            ))}
          </ul>

          {adding ? (
            <form
              className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!doctor.trim()) {
                  setError(t(lang, "nameRequired"));
                  return;
                }
                if (!date) {
                  setError(t(lang, "saveError"));
                  return;
                }
                add.mutate();
              }}
            >
              <Field label={t(lang, "forWhom")}>
                <select
                  className={inputCls}
                  value={memberId}
                  aria-label={t(lang, "forWhom")}
                  onChange={(e) => setMemberId(Number(e.target.value))}
                >
                  {state.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                      {m.relation ? ` (${m.relation})` : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={`${t(lang, "doctorName")} *`} error={error || undefined}>
                <VoiceInput
                  lang={lang}
                  value={doctor}
                  onChange={setDoctor}
                  placeholder={t(lang, "doctorPlaceholder")}
                  ariaLabel={t(lang, "doctorName")}
                  maxLength={120}
                />
              </Field>
              <Field label={t(lang, "place")}>
                <input
                  {...FIELDS.addAppointment.place}
                  className={inputCls}
                  value={place}
                  aria-label={t(lang, "place")}
                  onChange={(e) => setPlace(e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={`${t(lang, "date")} *`}>
                  <input
                    type="date"
                    className={inputCls}
                    value={date}
                    aria-label={t(lang, "date")}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </Field>
                <Field label={t(lang, "time")}>
                  <input
                    type="time"
                    className={inputCls}
                    value={time}
                    aria-label={t(lang, "time")}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </Field>
              </div>
              <Field label={t(lang, "reason")}>
                <VoiceInput
                  lang={lang}
                  value={reason}
                  onChange={setReason}
                  placeholder={t(lang, "reasonPlaceholder")}
                  ariaLabel={t(lang, "reason")}
                  maxLength={300}
                />
              </Field>
              <div className="flex gap-2 pt-1">
                <button type="submit" className={primaryBtn} disabled={add.isPending}>
                  {t(lang, "save")}
                </button>
                <button type="button" className={ghostBtn} onClick={() => setAdding(false)}>
                  {t(lang, "cancel")}
                </button>
              </div>
            </form>
          ) : (
            <button type="button" className={primaryBtn} onClick={() => setAdding(true)}>
              <CalendarPlus size={18} aria-hidden /> {t(lang, "addAppointment")}
            </button>
          )}

          {past.length > 0 ? (
            <>
              <h3 className="mt-2 font-serif text-xl font-bold text-[var(--text)]">
                {t(lang, "pastAppointments")}
              </h3>
              <ul className="grid gap-3">
                {past.map((appt) => (
                  <AppointmentRow key={appt.id} lang={lang} state={state} appt={appt} past />
                ))}
              </ul>
            </>
          ) : null}
        </>
      )}
    </section>
  );
}
