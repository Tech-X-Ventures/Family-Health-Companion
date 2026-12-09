// Add/edit forms for members and medicines, shared by the Today board, the
// Family tab, and the member detail views.

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Siren, X } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { t, type Lang } from "./i18n";
import { Field, VoiceInput, ghostBtn, inputCls, primaryBtn } from "./ui";
import type { Member, Medicine } from "./types";

const FIELDS = actionFields<typeof Actions>();

export function MemberForm({
  lang,
  initial,
  onDone,
}: {
  lang: Lang;
  initial?: Member;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(initial?.name ?? "");
  const [relation, setRelation] = useState(initial?.relation ?? "");
  const [birthDate, setBirthDate] = useState(initial?.birthDate ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [bloodGroup, setBloodGroup] = useState(initial?.bloodGroup ?? "");
  const [allergies, setAllergies] = useState(initial?.allergies ?? "");
  const [emergencyName, setEmergencyName] = useState(initial?.emergencyName ?? "");
  const [emergencyPhone, setEmergencyPhone] = useState(initial?.emergencyPhone ?? "");
  const [doctorName, setDoctorName] = useState(initial?.doctorName ?? "");
  const [doctorPhone, setDoctorPhone] = useState(initial?.doctorPhone ?? "");
  const hasEmergency = Boolean(
    initial &&
      (initial.bloodGroup ||
        initial.allergies ||
        initial.emergencyPhone ||
        initial.doctorPhone),
  );
  const [showEmergency, setShowEmergency] = useState(hasEmergency);
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        relation: relation.trim(),
        birthDate: birthDate ? birthDate : null,
        phone: phone.trim(),
        notes: notes.trim(),
        bloodGroup: bloodGroup.trim(),
        allergies: allergies.trim(),
        emergencyName: emergencyName.trim(),
        emergencyPhone: emergencyPhone.trim(),
        doctorName: doctorName.trim(),
        doctorPhone: doctorPhone.trim(),
      };
      return initial
        ? await api.updateMember({ id: initial.id, ...payload })
        : await api.addMember(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      onDone();
    },
    onError: () => setError(t(lang, "saveError")),
  });

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) {
          setError(t(lang, "nameRequired"));
          return;
        }
        setError("");
        save.mutate();
      }}
    >
      <Field label={`${t(lang, "name")} *`} error={error || undefined}>
        <VoiceInput
          lang={lang}
          value={name}
          onChange={setName}
          placeholder={t(lang, "namePlaceholder")}
          ariaLabel={t(lang, "name")}
          maxLength={80}
        />
      </Field>
      <Field label={t(lang, "relation")}>
        <VoiceInput
          lang={lang}
          value={relation}
          onChange={setRelation}
          placeholder={t(lang, "relationPlaceholder")}
          ariaLabel={t(lang, "relation")}
          maxLength={40}
        />
      </Field>
      <Field label={`${t(lang, "ownPhone")} ${t(lang, "optional")}`}>
        <input
          {...FIELDS.addMember.phone}
          type="tel"
          className={inputCls}
          value={phone}
          aria-label={t(lang, "ownPhone")}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Field>
      <Field label={`${t(lang, "birthDate")} ${t(lang, "optional")}`}>
        <input
          type="date"
          className={inputCls}
          value={birthDate}
          aria-label={t(lang, "birthDate")}
          onChange={(e) => setBirthDate(e.target.value)}
        />
      </Field>
      <Field label={t(lang, "notes")}>
        <input
          {...FIELDS.addMember.notes}
          className={inputCls}
          value={notes}
          aria-label={t(lang, "notes")}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Field>
      {showEmergency ? (
        <fieldset className="grid gap-3 rounded-xl border border-[var(--bad)] bg-[var(--bad-soft)] p-3">
          <legend className="px-1 text-sm font-bold text-[var(--text)]">
            {t(lang, "emergencyCard")}
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t(lang, "bloodGroup")}>
              <select
                className={inputCls}
                value={bloodGroup}
                aria-label={t(lang, "bloodGroup")}
                onChange={(e) => setBloodGroup(e.target.value)}
              >
                <option value="">—</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t(lang, "allergies")}>
              <input
                {...FIELDS.addMember.allergies}
                className={inputCls}
                value={allergies}
                placeholder={t(lang, "allergiesPlaceholder")}
                aria-label={t(lang, "allergies")}
                onChange={(e) => setAllergies(e.target.value)}
              />
            </Field>
          </div>
          <p className="text-sm font-bold text-[var(--text)]">{t(lang, "emergencyContact")}</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t(lang, "contactName")}>
              <input
                {...FIELDS.addMember.emergencyName}
                className={inputCls}
                value={emergencyName}
                aria-label={t(lang, "contactName")}
                onChange={(e) => setEmergencyName(e.target.value)}
              />
            </Field>
            <Field label={t(lang, "phoneNumber")}>
              <input
                {...FIELDS.addMember.emergencyPhone}
                type="tel"
                className={inputCls}
                value={emergencyPhone}
                aria-label={t(lang, "phoneNumber")}
                onChange={(e) => setEmergencyPhone(e.target.value)}
              />
            </Field>
          </div>
          <p className="text-sm font-bold text-[var(--text)]">{t(lang, "familyDoctor")}</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t(lang, "contactName")}>
              <input
                {...FIELDS.addMember.doctorName}
                className={inputCls}
                value={doctorName}
                aria-label={t(lang, "familyDoctor")}
                onChange={(e) => setDoctorName(e.target.value)}
              />
            </Field>
            <Field label={t(lang, "phoneNumber")}>
              <input
                {...FIELDS.addMember.doctorPhone}
                type="tel"
                className={inputCls}
                value={doctorPhone}
                aria-label={`${t(lang, "familyDoctor")} ${t(lang, "phoneNumber")}`}
                onChange={(e) => setDoctorPhone(e.target.value)}
              />
            </Field>
          </div>
        </fieldset>
      ) : (
        <button
          type="button"
          className={ghostBtn}
          onClick={() => setShowEmergency(true)}
        >
          <Siren size={17} aria-hidden /> {t(lang, "fillEmergency")}
        </button>
      )}
      <div className="flex gap-2 pt-1">
        <button type="submit" className={primaryBtn} disabled={save.isPending}>
          {t(lang, "save")}
        </button>
        <button type="button" className={ghostBtn} onClick={onDone}>
          {t(lang, "cancel")}
        </button>
      </div>
    </form>
  );
}

const QUICK_TIMES = ["06:00", "08:00", "13:00", "20:00", "22:00"];

export function MedicineForm({
  lang,
  members,
  memberId,
  initial,
  onDone,
}: {
  lang: Lang;
  members: Member[];
  memberId?: number;
  initial?: Medicine;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const [forMember, setForMember] = useState<number>(
    initial?.memberId ?? memberId ?? members[0]?.id ?? 0,
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [dose, setDose] = useState(initial?.dose ?? "");
  const [times, setTimes] = useState<string[]>(initial?.times ?? ["08:00"]);
  const [customTime, setCustomTime] = useState("");
  const [startDate, setStartDate] = useState(initial?.startDate ?? "");
  const [endDate, setEndDate] = useState(initial?.endDate ?? "");
  const [stock, setStock] = useState(
    initial?.stockCount != null ? String(initial.stockCount) : "",
  );
  const [expiryDate, setExpiryDate] = useState(initial?.expiryDate ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        dose: dose.trim(),
        times: [...times].sort(),
        startDate: startDate ? startDate : null,
        endDate: endDate ? endDate : null,
        stockCount: stock.trim() === "" ? null : Number(stock),
        expiryDate: expiryDate ? expiryDate : null,
        notes: notes.trim(),
      };
      return initial
        ? await api.updateMedicine({ id: initial.id, ...payload })
        : await api.addMedicine({ memberId: forMember, ...payload });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      onDone();
    },
    onError: () => setError(t(lang, "saveError")),
  });

  const toggleTime = (value: string) =>
    setTimes((prev) => (prev.includes(value) ? prev.filter((x) => x !== value) : [...prev, value]));

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) {
          setError(t(lang, "nameRequired"));
          return;
        }
        if (times.length === 0) {
          setError(t(lang, "timeRequired"));
          return;
        }
        if (stock.trim() !== "" && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) {
          setError(t(lang, "stockCountLabel"));
          return;
        }
        setError("");
        save.mutate();
      }}
    >
      {!initial && !memberId ? (
        <Field label={t(lang, "forWhom")}>
          <select
            className={inputCls}
            value={forMember}
            aria-label={t(lang, "forWhom")}
            onChange={(e) => setForMember(Number(e.target.value))}
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
                {m.relation ? ` (${m.relation})` : ""}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <Field label={`${t(lang, "medicineName")} *`} error={error || undefined}>
        <VoiceInput
          lang={lang}
          value={name}
          onChange={setName}
          placeholder={t(lang, "medicinePlaceholder")}
          ariaLabel={t(lang, "medicineName")}
          maxLength={120}
        />
      </Field>
      <Field label={t(lang, "doseAmount")}>
        <VoiceInput
          lang={lang}
          value={dose}
          onChange={setDose}
          placeholder={t(lang, "dosePlaceholder")}
          ariaLabel={t(lang, "doseAmount")}
          maxLength={60}
        />
      </Field>
      <Field label={`${t(lang, "doseTimes")} *`}>
        <div className="flex flex-wrap gap-2">
          {QUICK_TIMES.map((value) => {
            const active = times.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTime(value)}
                className={`min-h-11 rounded-full px-4 py-2 text-base font-semibold ${
                  active
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {value}
              </button>
            );
          })}
          {times
            .filter((value) => !QUICK_TIMES.includes(value))
            .map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed
                onClick={() => toggleTime(value)}
                className="flex min-h-11 items-center gap-1 rounded-full bg-[var(--accent)] px-4 py-2 text-base font-semibold text-[var(--on-accent)]"
              >
                {value} <X size={15} aria-hidden />
              </button>
            ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="time"
            className={inputCls}
            value={customTime}
            aria-label={t(lang, "addTime")}
            onChange={(e) => setCustomTime(e.target.value)}
          />
          <button
            type="button"
            className={ghostBtn}
            disabled={!customTime}
            onClick={() => {
              if (customTime && !times.includes(customTime)) setTimes((p) => [...p, customTime]);
              setCustomTime("");
            }}
          >
            <Plus size={17} aria-hidden /> {t(lang, "addTime")}
          </button>
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={`${t(lang, "courseStart")} ${t(lang, "optional")}`}>
          <input
            type="date"
            className={inputCls}
            value={startDate}
            aria-label={t(lang, "courseStart")}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </Field>
        <Field label={`${t(lang, "courseEnd")} ${t(lang, "optional")}`}>
          <input
            type="date"
            className={inputCls}
            value={endDate}
            aria-label={t(lang, "courseEnd")}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={`${t(lang, "stockCountLabel")} ${t(lang, "optional")}`}>
          <input
            {...FIELDS.addMedicine.stockCount}
            type="number"
            inputMode="numeric"
            className={inputCls}
            value={stock}
            aria-label={t(lang, "stockCountLabel")}
            onChange={(e) => setStock(e.target.value)}
          />
        </Field>
        <Field label={`${t(lang, "expiryDate")} ${t(lang, "optional")}`}>
          <input
            type="date"
            className={inputCls}
            value={expiryDate}
            aria-label={t(lang, "expiryDate")}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </Field>
      </div>
      <p className="-mt-1 text-sm text-[var(--dim)]">{t(lang, "stockHint")}</p>
      <Field label={t(lang, "notes")}>
        <input
          {...FIELDS.addMedicine.notes}
          className={inputCls}
          value={notes}
          aria-label={t(lang, "notes")}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Field>
      <div className="flex gap-2 pt-1">
        <button type="submit" className={primaryBtn} disabled={save.isPending}>
          {t(lang, "save")}
        </button>
        <button type="button" className={ghostBtn} onClick={onDone}>
          {t(lang, "cancel")}
        </button>
      </div>
    </form>
  );
}
