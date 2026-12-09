// Shared building blocks: labelled fields, voice-typed inputs, and the
// two-step delete used across the app (no confirm() dialogs in the shell).

import { useState, type ReactNode } from "react";
import { Mic, Trash2 } from "lucide-react";
import { t, type Lang } from "./i18n";
import { listenOnce, speechInputSupported } from "./voice";

export const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)] outline-none focus:border-[var(--accent)]";
export const labelCls = "block text-sm font-semibold text-[var(--text)] mb-1";
export const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 font-semibold text-[var(--on-accent)] disabled:opacity-50 min-h-12";
export const ghostBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-semibold text-[var(--text)] disabled:opacity-50 min-h-12";
export const dangerBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--bad)] px-4 py-2 font-semibold text-white disabled:opacity-50 min-h-12";

export function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactNode;
  error?: string;
}) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {children}
      {error ? (
        <p role="alert" className="mt-1 text-sm font-medium text-[var(--bad)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** A text input with a mic button that fills it by speaking (where supported). */
export function VoiceInput({
  lang,
  value,
  onChange,
  placeholder,
  ariaLabel,
  maxLength,
}: {
  lang: Lang;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  maxLength?: number;
}) {
  const [listening, setListening] = useState(false);
  const supported = speechInputSupported();
  return (
    <div className="flex items-stretch gap-2">
      <input
        className={inputCls}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
      />
      {supported ? (
        <button
          type="button"
          aria-label={listening ? t(lang, "listening") : t(lang, "speak")}
          title={listening ? t(lang, "listening") : t(lang, "speak")}
          className={`flex w-12 shrink-0 items-center justify-center rounded-xl border ${
            listening
              ? "border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]"
              : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--accent)]"
          }`}
          onClick={async () => {
            setListening(true);
            const heard = await listenOnce(lang);
            setListening(false);
            if (heard) onChange(heard);
          }}
        >
          <Mic size={20} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

/** Delete button that turns into an inline confirm — big and unmissable. */
export function DeleteButton({
  lang,
  label,
  warning,
  onDelete,
  pending,
}: {
  lang: Lang;
  label: string;
  warning: string;
  onDelete: () => void;
  pending?: boolean;
}) {
  const [arming, setArming] = useState(false);
  if (!arming) {
    return (
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-[var(--bad)]"
        onClick={() => setArming(true)}
      >
        <Trash2 size={17} aria-hidden /> {label}
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-[var(--bad)]">
        {t(lang, "areYouSure")} {warning}
      </span>
      <button type="button" className={dangerBtn} disabled={pending} onClick={onDelete}>
        {t(lang, "remove")}
      </button>
      <button type="button" className={ghostBtn} onClick={() => setArming(false)}>
        {t(lang, "cancel")}
      </button>
    </span>
  );
}

/** Round initial badge for a member, tinted by id so people are recognisable. */
const MEMBER_TINTS = ["#14532d", "#9a3412", "#1e40af", "#7c2d12", "#065f46", "#86198f", "#854d0e", "#155e75"];
export function MemberBadge({ name, id, size = 44 }: { name: string; id: number; size?: number }) {
  const color = MEMBER_TINTS[id % MEMBER_TINTS.length];
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.45 }}
    >
      {initial}
    </span>
  );
}
