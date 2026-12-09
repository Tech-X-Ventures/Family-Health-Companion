// Vitals for one member: BP, sugar and weight readings the family enters,
// each judged against the usual range, with a simple trend chart per kind.
// Nothing here is measured or guessed — every point is a typed-in reading.

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Plus } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { formatDate, t, toDateStr, type Lang } from "./i18n";
import { DeleteButton, Field, ghostBtn, inputCls, primaryBtn } from "./ui";
import type { State, Vital } from "./types";

const FIELDS = actionFields<typeof Actions>();

type Kind = Vital["kind"];
type Range = "normal" | "high" | "low";

/** Judge one reading against the usual range; weight has no single range, so none. */
export function rangeOf(v: {
  kind: Kind;
  systolic: number | null;
  diastolic: number | null;
  value: number | null;
  context: string;
}): Range | null {
  if (v.kind === "bp") {
    if (v.systolic == null || v.diastolic == null) return null;
    if (v.systolic < 90 || v.diastolic < 60) return "low";
    if (v.systolic < 120 && v.diastolic < 80) return "normal";
    return "high";
  }
  if (v.kind === "sugar") {
    if (v.value == null) return null;
    if (v.value < 70) return "low";
    const limit = v.context === "fasting" ? 99 : 140;
    return v.value <= limit ? "normal" : "high";
  }
  return null;
}

function RangeBadge({ lang, range }: { lang: Lang; range: Range }) {
  const cls =
    range === "normal"
      ? "text-[var(--accent)]"
      : range === "high"
        ? "text-[var(--bad)]"
        : "text-[var(--warn)]";
  const label =
    range === "normal"
      ? t(lang, "rangeNormal")
      : range === "high"
        ? t(lang, "rangeHigh")
        : t(lang, "rangeLow");
  return <span className={`stamp text-sm ${cls}`}>{label}</span>;
}

export function vitalText(lang: Lang, v: Vital): string {
  if (v.kind === "bp") return `BP ${v.systolic ?? "—"}/${v.diastolic ?? "—"}`;
  if (v.kind === "sugar") {
    return `${t(lang, "sugarLabel")} ${v.value ?? "—"} mg/dL${
      v.context === "fasting"
        ? ` · ${t(lang, "fasting")}`
        : v.context === "afterFood"
          ? ` · ${t(lang, "afterFood")}`
          : ""
    }`;
  }
  return `${t(lang, "weightLabel")} ${v.value ?? "—"} kg`;
}

function shortDate(dateStr: string, lang: Lang): string {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString(
    lang === "hi" ? "hi-IN" : "en-IN",
    { day: "numeric", month: "short" },
  );
}

/** Recharts paints via SVG attributes, where CSS var() does not resolve —
 *  read the theme tokens once (and on color-scheme change) as real colors. */
function useChartColors() {
  const read = () => {
    if (typeof window === "undefined") {
      return { accent: "#14532d", bad: "#b91c1c", dim: "#5c6a60", border: "#dce5d8", surface: "#ffffff", text: "#1c2420" };
    }
    const cs = getComputedStyle(document.documentElement);
    return {
      accent: cs.getPropertyValue("--accent").trim() || "#14532d",
      bad: cs.getPropertyValue("--bad").trim() || "#b91c1c",
      dim: cs.getPropertyValue("--dim").trim() || "#5c6a60",
      border: cs.getPropertyValue("--border").trim() || "#dce5d8",
      surface: cs.getPropertyValue("--surface").trim() || "#ffffff",
      text: cs.getPropertyValue("--text").trim() || "#1c2420",
    };
  };
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setColors(read());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return colors;
}

function VitalChart({
  lang,
  kind,
  readings,
}: {
  lang: Lang;
  kind: Kind;
  readings: Vital[];
}) {
  const colors = useChartColors();
  const data = useMemo(
    () =>
      [...readings]
        .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id)
        .map((v) => ({
          date: shortDate(v.date, lang),
          systolic: v.systolic,
          diastolic: v.diastolic,
          value: v.value,
        })),
    [readings, lang],
  );
  if (data.length < 2) return null;
  return (
    <div className="mt-2" aria-hidden>
      <ResponsiveContainer width="100%" height={170}>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: colors.dim }} stroke={colors.dim} />
          <YAxis tick={{ fontSize: 12, fill: colors.dim }} stroke={colors.dim} />
          <Tooltip
            contentStyle={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              color: colors.text,
            }}
          />
          {kind === "bp"
            ? [
                <Line
                  key="systolic"
                  type="monotone"
                  dataKey="systolic"
                  name={t(lang, "systolic")}
                  stroke={colors.bad}
                  strokeWidth={2.5}
                  isAnimationActive={false}
                />,
                <Line
                  key="diastolic"
                  type="monotone"
                  dataKey="diastolic"
                  name={t(lang, "diastolic")}
                  stroke={colors.accent}
                  strokeWidth={2.5}
                  isAnimationActive={false}
                />,
              ]
            : [
                <Line
                  key="value"
                  type="monotone"
                  dataKey="value"
                  name={kind === "sugar" ? t(lang, "sugarLabel") : t(lang, "weightLabel")}
                  stroke={colors.accent}
                  strokeWidth={2.5}
                  isAnimationActive={false}
                />,
              ]}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const KIND_LABEL: Record<Kind, "bpLabel" | "sugarLabel" | "weightLabel"> = {
  bp: "bpLabel",
  sugar: "sugarLabel",
  weight: "weightLabel",
};

export function VitalsSection({
  lang,
  state,
  memberId,
}: {
  lang: Lang;
  state: State;
  memberId: number;
}) {
  const queryClient = useQueryClient();
  const today = toDateStr(new Date());
  const mine = useMemo(
    () => state.vitals.filter((v) => v.memberId === memberId),
    [state.vitals, memberId],
  );
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<Kind>("bp");
  const [date, setDate] = useState(today);
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [value, setValue] = useState("");
  const [context, setContext] = useState<"fasting" | "afterFood">("fasting");
  const [error, setError] = useState("");

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const add = useMutation({
    mutationFn: async () =>
      await api.addVital({
        memberId,
        date,
        kind,
        systolic: kind === "bp" ? Number(systolic) : null,
        diastolic: kind === "bp" ? Number(diastolic) : null,
        value: kind === "bp" ? null : Number(value),
        context: kind === "sugar" ? context : "",
      }),
    onSuccess: () => {
      setAdding(false);
      setSystolic("");
      setDiastolic("");
      setValue("");
      setError("");
    },
    onError: () => setError(t(lang, "saveError")),
    onSettled: invalidate,
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteVital({ id }),
    onError: () => {},
    onSettled: invalidate,
  });

  const kinds: Kind[] = ["bp", "sugar", "weight"];
  const latest = (k: Kind) => mine.find((v) => v.kind === k) ?? null;

  return (
    <div className="grid gap-3">
      <p className="text-sm text-[var(--dim)]">{t(lang, "normalRangeNote")}</p>

      {mine.length === 0 && !adding ? (
        <p className="text-base text-[var(--dim)]">{t(lang, "noVitalsYet")}</p>
      ) : null}

      {kinds.map((k) => {
        const readings = mine.filter((v) => v.kind === k);
        const last = latest(k);
        if (!last) return null;
        const range = rangeOf(last);
        return (
          <div
            key={k}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-base font-bold text-[var(--text)]">
                {t(lang, "latest")} · {t(lang, KIND_LABEL[k])}
              </p>
              {range ? <RangeBadge lang={lang} range={range} /> : null}
            </div>
            <p className="mt-1 text-xl font-bold text-[var(--text)]">
              {vitalText(lang, last)}
              <span className="ml-2 text-base font-normal text-[var(--dim)]">
                {formatDate(last.date, lang)}
              </span>
            </p>
            <VitalChart lang={lang} kind={k} readings={readings} />
          </div>
        );
      })}

      {adding ? (
        <form
          className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!date) {
              setError(t(lang, "saveError"));
              return;
            }
            if (kind === "bp" && (!systolic || !diastolic)) {
              setError(t(lang, "bpLabel"));
              return;
            }
            if (kind !== "bp" && !value) {
              setError(t(lang, "saveError"));
              return;
            }
            setError("");
            add.mutate();
          }}
        >
          <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, "vitalsTitle")}>
            {kinds.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={`min-h-11 rounded-full px-4 py-2 font-semibold ${
                  kind === k
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {t(lang, KIND_LABEL[k])}
              </button>
            ))}
          </div>
          <Field label={t(lang, "date")}>
            <input
              type="date"
              className={inputCls}
              value={date}
              max={today}
              aria-label={t(lang, "date")}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          {kind === "bp" ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label={t(lang, "systolic")} error={error || undefined}>
                <input
                  {...FIELDS.addVital.systolic}
                  type="number"
                  inputMode="numeric"
                  className={inputCls}
                  value={systolic}
                  aria-label={t(lang, "systolic")}
                  onChange={(e) => setSystolic(e.target.value)}
                />
              </Field>
              <Field label={t(lang, "diastolic")}>
                <input
                  {...FIELDS.addVital.diastolic}
                  type="number"
                  inputMode="numeric"
                  className={inputCls}
                  value={diastolic}
                  aria-label={t(lang, "diastolic")}
                  onChange={(e) => setDiastolic(e.target.value)}
                />
              </Field>
            </div>
          ) : (
            <Field
              label={kind === "sugar" ? t(lang, "sugarUnit") : t(lang, "weightUnit")}
              error={error || undefined}
            >
              <input
                {...FIELDS.addVital.value}
                type="number"
                inputMode="decimal"
                step={kind === "weight" ? "0.1" : "1"}
                className={inputCls}
                value={value}
                aria-label={kind === "sugar" ? t(lang, "sugarUnit") : t(lang, "weightUnit")}
                onChange={(e) => setValue(e.target.value)}
              />
            </Field>
          )}
          {kind === "sugar" ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, "sugarLabel")}>
              {(["fasting", "afterFood"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={context === c}
                  onClick={() => setContext(c)}
                  className={`min-h-11 rounded-full px-4 py-2 font-semibold ${
                    context === c
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  {t(lang, c)}
                </button>
              ))}
            </div>
          ) : null}
          <div className="flex gap-2">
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
          <Plus size={18} aria-hidden /> {t(lang, "addReading")}
        </button>
      )}

      {mine.length > 0 ? (
        <ul className="grid gap-2">
          {mine.slice(0, 12).map((v) => {
            const range = rangeOf(v);
            return (
              <li
                key={v.id}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
              >
                <Activity size={17} aria-hidden className="shrink-0 text-[var(--dim)]" />
                <span className="min-w-0 flex-1 text-base text-[var(--text)]">
                  <strong>{vitalText(lang, v)}</strong>{" "}
                  <span className="text-sm text-[var(--dim)]">{formatDate(v.date, lang)}</span>
                </span>
                {range ? <RangeBadge lang={lang} range={range} /> : null}
                <DeleteButton
                  lang={lang}
                  label={t(lang, "remove")}
                  warning=""
                  pending={del.isPending}
                  onDelete={() => del.mutate(v.id)}
                />
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
