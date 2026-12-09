// Refill and expiry maths, shared by the Today alerts, the Family medicine
// rows, and the spoken summary. Stock is counted in doses: one confirmed
// "taken" mark uses one dose up (handled server-side in confirmDose).

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PackagePlus } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { addDays, t, type Lang } from "./i18n";
import { ghostBtn, inputCls, primaryBtn } from "./ui";
import type { Medicine } from "./types";

const FIELDS = actionFields<typeof Actions>();

/** Whole days of doses left, or null when stock isn't tracked for this medicine. */
export function daysOfStock(med: Medicine): number | null {
  if (med.stockCount == null || med.times.length === 0) return null;
  return Math.floor(med.stockCount / med.times.length);
}

/** Low stock = three days or fewer left (the "3 din ki dawa bachi hai" warning). */
export function isLowStock(med: Medicine): boolean {
  const days = daysOfStock(med);
  return days != null && days <= 3;
}

/** "expired" / "soon" (within 30 days) / null, for medicines still in their course. */
export function expiryStatus(med: Medicine, today: string): "expired" | "soon" | null {
  if (!med.expiryDate) return null;
  if (med.endDate && med.endDate < today) return null;
  if (med.expiryDate < today) return "expired";
  if (med.expiryDate <= addDays(today, 30)) return "soon";
  return null;
}

/** Inline editor: set how many doses are left after a refill or a recount. */
export function StockSetter({
  lang,
  medicine,
  onDone,
}: {
  lang: Lang;
  medicine: Medicine;
  onDone?: () => void;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(
    medicine.stockCount != null ? String(medicine.stockCount) : "",
  );
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: async (stockCount: number | null) =>
      await api.setStock({ id: medicine.id, stockCount }),
    onSuccess: () => {
      setOpen(false);
      setError("");
      onDone?.();
    },
    onError: () => setError(t(lang, "saveError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  if (!open) {
    return (
      <button type="button" className={ghostBtn} onClick={() => setOpen(true)}>
        <PackagePlus size={17} aria-hidden /> {t(lang, "refillNow")}
      </button>
    );
  }
  return (
    <div className="grid gap-2 rounded-xl bg-[var(--surface-alt)] p-3">
      <label className="text-sm font-semibold text-[var(--text)]" htmlFor={`stock-${medicine.id}`}>
        {t(lang, "stockCountLabel")}
      </label>
      <p className="text-sm text-[var(--dim)]">{t(lang, "stockHint")}</p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          {...FIELDS.setStock.stockCount}
          id={`stock-${medicine.id}`}
          type="number"
          inputMode="numeric"
          className={`${inputCls} w-32`}
          value={value}
          aria-label={t(lang, "stockCountLabel")}
          onChange={(e) => setValue(e.target.value)}
        />
        <button
          type="button"
          className={primaryBtn}
          disabled={save.isPending}
          onClick={() => {
            const n = Number(value);
            if (value.trim() === "" || !Number.isInteger(n) || n < 0) {
              setError(t(lang, "stockCountLabel"));
              return;
            }
            save.mutate(n);
          }}
        >
          {t(lang, "save")}
        </button>
        <button type="button" className={ghostBtn} onClick={() => setOpen(false)}>
          {t(lang, "cancel")}
        </button>
        {medicine.stockCount != null ? (
          <button
            type="button"
            className="inline-flex min-h-11 items-center px-2 font-semibold text-[var(--bad)]"
            disabled={save.isPending}
            onClick={() => save.mutate(null)}
          >
            {t(lang, "stopTrackingStock")}
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium text-[var(--bad)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
