// The Vaccines tab: India's UIP schedule as a checklist for each child.
// A parent picks the child, sees what is due (from the birth date), and marks
// each vaccine with the date it was actually given. Custom vaccines the
// family adds themselves sit below the schedule.

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Syringe } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import {
UIP_SCHEDULE,
ageInYears,
formatDate,
t,
toDateStr,
uipDueDate,
type Lang,
} from "./i18n";
import { DeleteButton, Field, MemberBadge, ghostBtn, inputCls, primaryBtn } from "./ui";
import type { State } from "./types";

const FIELDS = actionFields<typeof Actions>();

export function VaccinesSection({ lang, state }: { lang: Lang; state: State }) {
  const today = toDateStr(new Date());
  const children = useMemo(
    () =>
      state.members.filter((m) => !m.birthDate || ageInYears(m.birthDate, today) < 18),
    [state.members, today],
  );
  const [memberId, setMemberId] = useState<number | null>(null);
  const member = children.find((m) => m.id === memberId) ?? children[0] ?? null;

  const queryClient = useQueryClient();
  const [dateFor, setDateFor] = useState<string | null>(null);
  const [dateValue, setDateValue] = useState(today);
  const [error, setError] = useState("");
  const [customName, setCustomName] = useState("");
  const [customDate, setCustomDate] = useState(today);
  const [customError, setCustomError] = useState("");

  const setVaccine = useMutation({
    mutationFn: async (args: {
      scheduleKey: string | null;
      name: string;
      givenDate: string | null;
    }) => await api.setVaccine({ memberId: member?.id ?? 0, ...args }),
    onSuccess: () => {
      setDateFor(null);
      setError("");
    },
    onError: () => setError(t(lang, "saveError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  const addCustom = useMutation({
    mutationFn: async () =>
      await api.setVaccine({
        memberId: member?.id ?? 0,
        scheduleKey: null,
        name: customName.trim(),
        givenDate: customDate ? customDate : null,
      }),
    onSuccess: () => {
      setCustomName("");
      setCustomError("");
    },
    onError: () => setCustomError(t(lang, "saveError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  const deleteRecord = useMutation({
    mutationFn: async (id: number) => await api.deleteVaccine({ id }),
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  if (state.members.length === 0) {
    return (
      <section aria-label={t(lang, "vaccines")} className="grid gap-4">
        <h2 className="font-serif text-2xl font-bold text-[var(--text)]">{t(lang, "vaccineTitle")}</h2>
        <p className="text-lg text-[var(--text)]">{t(lang, "noMembersYet")}</p>
      </section>
    );
  }

  const records = member ? state.vaccines.filter((v) => v.memberId === member.id) : [];
  const customRecords = records.filter((v) => !v.scheduleKey);

  return (
    <section aria-label={t(lang, "vaccines")} className="grid gap-4">
      <h2 className="font-serif text-2xl font-bold text-[var(--text)]">{t(lang, "vaccineTitle")}</h2>
      <p className="text-base leading-relaxed text-[var(--dim)]">{t(lang, "vaccineIntro")}</p>

      <div>
        <p className="mb-2 text-sm font-semibold text-[var(--text)]">{t(lang, "pickChild")}</p>
        <div className="flex flex-wrap gap-2">
          {children.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={member?.id === m.id}
              onClick={() => setMemberId(m.id)}
              className={`flex min-h-12 items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 font-semibold ${
                member?.id === m.id
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              <MemberBadge name={m.name} id={m.id} size={34} /> {m.name}
            </button>
          ))}
        </div>
      </div>

      {member ? (
        <>
          {!member.birthDate ? (
            <p className="rounded-xl bg-[var(--warn-soft)] px-3 py-2 text-base font-medium text-[var(--warn)]">
              {t(lang, "noBirthDate")}
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm font-medium text-[var(--bad)]">
              {error}
            </p>
          ) : null}
          <ul className="grid gap-2.5">
            {UIP_SCHEDULE.map((v) => {
              const record = records.find((r) => r.scheduleKey === v.key);
              const given = record?.givenDate ?? null;
              const dueDate = member.birthDate ? uipDueDate(v, member.birthDate) : null;
              const overdue = !given && dueDate != null && dueDate < today;
              const name = lang === "hi" ? v.nameHi : v.nameEn;
              return (
                <li
                  key={v.key}
                  className={`rounded-2xl border-2 bg-[var(--surface)] p-3.5 ${
                    given
                      ? "border-[var(--accent)]"
                      : overdue
                        ? "border-[var(--warn)]"
                        : "border-[var(--border)]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        given
                          ? "bg-[var(--accent)] text-[var(--on-accent)]"
                          : "bg-[var(--surface-alt)] text-[var(--dim)]"
                      }`}
                    >
                      {given ? <Check size={18} aria-hidden /> : <Syringe size={17} aria-hidden />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-base leading-snug font-bold text-[var(--text)]">{name}</p>
                      <p className="text-sm text-[var(--dim)]">
                        {t(lang, "dueBy")}: {lang === "hi" ? v.dueLabelHi : v.dueLabelEn}
                        {dueDate ? ` · ${formatDate(dueDate, lang)}` : ""}
                      </p>
                      {given ? (
                        <p className="mt-0.5 text-sm font-semibold text-[var(--accent)]">
                          ✓ {t(lang, "givenOn")} {formatDate(given, lang)}
                        </p>
                      ) : overdue ? (
                        <p className="mt-0.5 text-sm font-bold text-[var(--warn)]">{t(lang, "overdue")}</p>
                      ) : null}
                    </div>
                  </div>
                  {dateFor === v.key ? (
                    <div className="mt-3 flex flex-wrap items-end gap-2">
                      <div className="min-w-40 flex-1">
                        <Field label={t(lang, "givenDate")}>
                          <input
                            type="date"
                            className={inputCls}
                            value={dateValue}
                            max={today}
                            aria-label={t(lang, "givenDate")}
                            onChange={(e) => setDateValue(e.target.value)}
                          />
                        </Field>
                      </div>
                      <button
                        type="button"
                        className={primaryBtn}
                        disabled={setVaccine.isPending || !dateValue}
                        onClick={() =>
                          setVaccine.mutate({ scheduleKey: v.key, name, givenDate: dateValue })
                        }
                      >
                        {t(lang, "save")}
                      </button>
                      <button type="button" className={ghostBtn} onClick={() => setDateFor(null)}>
                        {t(lang, "cancel")}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2 pl-12">
                      {given ? (
                        <button
                          type="button"
                          className="inline-flex min-h-11 items-center font-semibold text-[var(--dim)]"
                          disabled={setVaccine.isPending}
                          onClick={() => setVaccine.mutate({ scheduleKey: v.key, name, givenDate: null })}
                        >
                          {t(lang, "undo")}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 font-bold text-[var(--on-accent)]"
                          onClick={() => {
                            setDateValue(today);
                            setDateFor(v.key);
                          }}
                        >
                          <Check size={17} aria-hidden /> {t(lang, "markGiven")}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {customRecords.length > 0 ? (
            <ul className="grid gap-2.5">
              {customRecords.map((record) => (
                <li
                  key={record.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
                >
                  <div>
                    <p className="text-base font-bold text-[var(--text)]">{record.name}</p>
                    <p className="text-sm text-[var(--dim)]">
                      {record.givenDate
                        ? `✓ ${t(lang, "givenOn")} ${formatDate(record.givenDate, lang)}`
                        : t(lang, "notGiven")}
                    </p>
                  </div>
                  <DeleteButton
                    lang={lang}
                    label={t(lang, "remove")}
                    warning=""
                    pending={deleteRecord.isPending}
                    onDelete={() => deleteRecord.mutate(record.id)}
                  />
                </li>
              ))}
            </ul>
          ) : null}

          <form
            className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!customName.trim()) {
                setCustomError(t(lang, "nameRequired"));
                return;
              }
              addCustom.mutate();
            }}
          >
            <h3 className="font-serif text-lg font-bold text-[var(--text)]">{t(lang, "addOwnVaccine")}</h3>
            <Field label={t(lang, "vaccineName")} error={customError || undefined}>
              <input
                {...FIELDS.setVaccine.name}
                className={inputCls}
                value={customName}
                placeholder={t(lang, "vaccineNamePlaceholder")}
                aria-label={t(lang, "vaccineName")}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </Field>
            <Field label={t(lang, "givenDate")}>
              <input
                type="date"
                className={inputCls}
                value={customDate}
                max={today}
                aria-label={t(lang, "givenDate")}
                onChange={(e) => setCustomDate(e.target.value)}
              />
            </Field>
            <button type="submit" className={primaryBtn} disabled={addCustom.isPending}>
              <Plus size={17} aria-hidden /> {t(lang, "addOwnVaccine")}
            </button>
          </form>
        </>
      ) : null}
    </section>
  );
}
