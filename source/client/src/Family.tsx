// The Family tab: everyone in the household, and tapping a member opens
// their medicines (add / edit / delete) alongside their details.

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, Pencil, Phone, Pill, Plus, Siren } from "lucide-react";
import { api } from "./api";
import { ageLabel, formatClock, formatDate, t, toDateStr, type Lang } from "./i18n";
import { DeleteButton, MemberBadge, ghostBtn, primaryBtn } from "./ui";
import { MemberForm, MedicineForm } from "./forms";
import { StockSetter, daysOfStock, expiryStatus, isLowStock } from "./stock";
import { VitalsSection } from "./Vitals";
import type { Medicine, Member, State } from "./types";

function MedicineRow({
  lang,
  medicine,
  members,
  onChanged,
}: {
  lang: Lang;
  medicine: Medicine;
  members: Member[];
  onChanged: () => void;
}) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const del = useMutation({
    mutationFn: async () => await api.deleteMedicine({ id: medicine.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      onChanged();
    },
    onError: () => {},
  });
  if (editing) {
    return (
      <li className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <MedicineForm lang={lang} members={members} initial={medicine} onDone={() => setEditing(false)} />
      </li>
    );
  }
  return (
    <li className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-bold text-[var(--text)]">
            {medicine.name}
            {medicine.dose ? <span className="font-semibold text-[var(--dim)]"> · {medicine.dose}</span> : null}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-base text-[var(--dim)]">
            <Pill size={15} aria-hidden />
            {medicine.times.map((time) => formatClock(time, lang)).join(" · ")}
          </p>
          {medicine.startDate || medicine.endDate ? (
            <p className="mt-0.5 text-sm text-[var(--dim)]">
              {medicine.startDate ? formatDate(medicine.startDate, lang) : "…"} —{" "}
              {medicine.endDate ? formatDate(medicine.endDate, lang) : "…"}
            </p>
          ) : null}
          {medicine.stockCount != null ? (
            <p
              className={`mt-0.5 text-sm font-semibold ${
                isLowStock(medicine) ? "text-[var(--warn)]" : "text-[var(--dim)]"
              }`}
            >
              {medicine.stockCount} {t(lang, "stockLeft")}
              {daysOfStock(medicine) != null
                ? ` · ${daysOfStock(medicine)} ${t(lang, "daysOfMedicine")}`
                : ""}
            </p>
          ) : null}
          {medicine.expiryDate ? (
            <p
              className={`mt-0.5 text-sm font-semibold ${
                expiryStatus(medicine, toDateStr(new Date())) ? "text-[var(--bad)]" : "text-[var(--dim)]"
              }`}
            >
              {expiryStatus(medicine, toDateStr(new Date())) === "expired"
                ? t(lang, "expiredOn")
                : t(lang, "expiresOn")}{" "}
              {formatDate(medicine.expiryDate, lang)}
            </p>
          ) : null}
          {medicine.notes ? <p className="mt-0.5 text-sm text-[var(--dim)]">{medicine.notes}</p> : null}
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 font-semibold text-[var(--accent)]"
          onClick={() => setEditing(true)}
        >
          <Pencil size={16} aria-hidden /> {t(lang, "edit")}
        </button>
      </div>
      {medicine.stockCount != null ? (
        <div className="mt-2">
          <StockSetter lang={lang} medicine={medicine} />
        </div>
      ) : null}
      <div className="mt-1">
        <DeleteButton
          lang={lang}
          label={t(lang, "remove")}
          warning={t(lang, "deleteMedicineWarn")}
          pending={del.isPending}
          onDelete={() => del.mutate()}
        />
      </div>
    </li>
  );
}

/** The emergency card: blood group, allergies, and one-tap call numbers. */
function EmergencyCard({ lang, member }: { lang: Lang; member: Member }) {
  const hasAny = Boolean(
    member.bloodGroup ||
      member.allergies ||
      member.emergencyName ||
      member.emergencyPhone ||
      member.doctorName ||
      member.doctorPhone,
  );
  const callBtn =
    "inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--bad)] px-4 py-2 font-bold text-white";
  return (
    <div className="rounded-2xl border-2 border-[var(--bad)] bg-[var(--surface)] p-4">
      <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-[var(--text)]">
        <Siren size={21} aria-hidden className="text-[var(--bad)]" />
        {t(lang, "emergencyCard")}
      </h3>
      {!hasAny ? (
        <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
          {t(lang, "emergencyEmpty")} {t(lang, "edit")} → {t(lang, "fillEmergency")}
        </p>
      ) : (
        <div className="mt-2 grid gap-2 text-base text-[var(--text)]">
          {member.bloodGroup ? (
            <p>
              <strong>{t(lang, "bloodGroup")}:</strong>{" "}
              <span className="text-lg font-bold text-[var(--bad)]">{member.bloodGroup}</span>
            </p>
          ) : null}
          {member.allergies ? (
            <p>
              <strong>{t(lang, "allergies")}:</strong> {member.allergies}
            </p>
          ) : null}
          {member.emergencyPhone ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>
                <strong>{t(lang, "emergencyContact")}:</strong> {member.emergencyName}{" "}
                <span className="text-[var(--dim)]">{member.emergencyPhone}</span>
              </p>
              <a
                href={`tel:${member.emergencyPhone.replace(/[^+\d]/g, "")}`}
                className={callBtn}
                aria-label={`${t(lang, "callNow")} — ${member.emergencyName || member.emergencyPhone}`}
              >
                <Phone size={18} aria-hidden /> {t(lang, "callNow")}
              </a>
            </div>
          ) : null}
          {member.doctorPhone ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>
                <strong>{t(lang, "familyDoctor")}:</strong> {member.doctorName}{" "}
                <span className="text-[var(--dim)]">{member.doctorPhone}</span>
              </p>
              <a
                href={`tel:${member.doctorPhone.replace(/[^+\d]/g, "")}`}
                className={callBtn}
                aria-label={`${t(lang, "callNow")} — ${member.doctorName || member.doctorPhone}`}
              >
                <Phone size={18} aria-hidden /> {t(lang, "callNow")}
              </a>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function MemberDetail({
  lang,
  state,
  member,
  onBack,
}: {
  lang: Lang;
  state: State;
  member: Member;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [addingMed, setAddingMed] = useState(false);
  const today = toDateStr(new Date());
  const meds = state.medicines.filter((m) => m.memberId === member.id);
  const del = useMutation({
    mutationFn: async () => await api.deleteMember({ id: member.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      onBack();
    },
    onError: () => {},
  });

  return (
    <section aria-label={member.name} className="grid gap-4">
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-1 justify-self-start font-bold text-[var(--accent)]"
        onClick={onBack}
      >
        <ChevronLeft size={19} aria-hidden /> {t(lang, "family")}
      </button>
      <div className="flex items-center gap-3">
        <MemberBadge name={member.name} id={member.id} size={60} />
        <div>
          <h2 className="font-serif text-2xl font-bold text-[var(--text)]">{member.name}</h2>
          <p className="text-base text-[var(--dim)]">
            {member.relation}
            {member.birthDate
              ? `${member.relation ? " · " : ""}${ageLabel(member.birthDate, lang, today)} · ${formatDate(member.birthDate, lang)}`
              : ""}
          </p>
          {member.notes ? <p className="text-base text-[var(--dim)]">{member.notes}</p> : null}
          {member.phone ? (
            <p className="flex items-center gap-1.5 text-base text-[var(--dim)]">
              <Phone size={15} aria-hidden /> {member.phone}
            </p>
          ) : null}
        </div>
      </div>

      {editing ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <MemberForm lang={lang} initial={member} onDone={() => setEditing(false)} />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {member.phone ? (
            <a
              href={`tel:${member.phone.replace(/[^+\d]/g, "")}`}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 font-bold text-[var(--on-accent)]"
              aria-label={`${t(lang, "callNow")} — ${member.name}`}
            >
              <Phone size={18} aria-hidden /> {t(lang, "callNow")}
            </a>
          ) : null}
          <button type="button" className={ghostBtn} onClick={() => setEditing(true)}>
            <Pencil size={16} aria-hidden /> {t(lang, "edit")}
          </button>
          <DeleteButton
            lang={lang}
            label={t(lang, "remove")}
            warning={t(lang, "deleteMemberWarn")}
            pending={del.isPending}
            onDelete={() => del.mutate()}
          />
        </div>
      )}

      <EmergencyCard lang={lang} member={member} />

      <h3 className="font-serif text-xl font-bold text-[var(--text)]">{t(lang, "memberMedicines")}</h3>
      {meds.length === 0 && !addingMed ? (
        <p className="text-base text-[var(--dim)]">{t(lang, "noMedicines")}</p>
      ) : null}
      <ul className="grid gap-3">
        {meds.map((med) => (
          <MedicineRow key={med.id} lang={lang} medicine={med} members={state.members} onChanged={() => {}} />
        ))}
      </ul>
      {addingMed ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <MedicineForm
            lang={lang}
            members={state.members}
            memberId={member.id}
            onDone={() => setAddingMed(false)}
          />
        </div>
      ) : (
        <button type="button" className={primaryBtn} onClick={() => setAddingMed(true)}>
          <Plus size={18} aria-hidden /> {t(lang, "addMedicine")}
        </button>
      )}

      <h3 className="font-serif text-xl font-bold text-[var(--text)]">{t(lang, "vitalsTitle")}</h3>
      <VitalsSection lang={lang} state={state} memberId={member.id} />
    </section>
  );
}

export function FamilySection({
  lang,
  state,
  addingMember,
  setAddingMember,
}: {
  lang: Lang;
  state: State;
  addingMember: boolean;
  setAddingMember: (v: boolean) => void;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const today = toDateStr(new Date());
  const selected = state.members.find((m) => m.id === selectedId) ?? null;

  if (selected) {
    return (
      <MemberDetail lang={lang} state={state} member={selected} onBack={() => setSelectedId(null)} />
    );
  }

  return (
    <section aria-label={t(lang, "family")} className="grid gap-4">
      <h2 className="font-serif text-2xl font-bold text-[var(--text)]">{t(lang, "family")}</h2>
      {state.members.length === 0 && !addingMember ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-lg leading-relaxed text-[var(--text)]">{t(lang, "noMembersYet")}</p>
        </div>
      ) : null}
      <ul className="grid gap-3">
        {state.members.map((member) => {
          const medCount = state.medicines.filter((m) => m.memberId === member.id).length;
          return (
            <li
              key={member.id}
              className="flex items-stretch gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <button
                type="button"
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
                onClick={() => setSelectedId(member.id)}
              >
                <MemberBadge name={member.name} id={member.id} size={52} />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold text-[var(--text)]">{member.name}</span>
                  <span className="block text-base text-[var(--dim)]">
                    {member.relation}
                    {member.birthDate ? ` · ${ageLabel(member.birthDate, lang, today)}` : ""}
                    {` · ${medCount} ${t(lang, "memberMedicines")}`}
                  </span>
                </span>
              </button>
              {member.phone ? (
                <a
                  href={`tel:${member.phone.replace(/[^+\d]/g, "")}`}
                  className="inline-flex min-h-12 shrink-0 items-center gap-2 self-center rounded-xl bg-[var(--accent)] px-4 py-2 font-bold text-[var(--on-accent)]"
                  aria-label={`${t(lang, "callNow")} — ${member.name}`}
                >
                  <Phone size={18} aria-hidden /> {t(lang, "callNow")}
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>
      {addingMember ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <MemberForm lang={lang} onDone={() => setAddingMember(false)} />
        </div>
      ) : (
        <button type="button" className={primaryBtn} onClick={() => setAddingMember(true)}>
          <Plus size={18} aria-hidden />{" "}
          {state.members.length === 0 ? t(lang, "addFirstMember") : t(lang, "addMember")}
        </button>
      )}
    </section>
  );
}
