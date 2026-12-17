// The Reports tab: the family's health papers — lab reports, prescriptions,
// scans — stored per member, with the file itself viewable in place (PDF via
// the SDK viewer, photos as images).

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, FilePlus2, FileText, Paperclip, X } from "lucide-react";
import { fileToBase64 } from "@hatch/space-sdk/client";
import { PdfViewer } from "@hatch/space-sdk/pdf";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { formatDate, t, toDateStr, type Lang } from "./i18n";
import { DeleteButton, Field, MemberBadge, VoiceInput, ghostBtn, inputCls, primaryBtn } from "./ui";
import type { Report, State } from "./types";

const FIELDS = actionFields<typeof Actions>();

const KINDS = ["lab", "prescription", "scan", "discharge", "other"] as const;
type Kind = (typeof KINDS)[number];

function kindLabel(lang: Lang, kind: Kind): string {
  switch (kind) {
    case "lab":
      return t(lang, "kindLab");
    case "prescription":
      return t(lang, "kindPrescription");
    case "scan":
      return t(lang, "kindScan");
    case "discharge":
      return t(lang, "kindDischarge");
    default:
      return t(lang, "kindOther");
  }
}

function ReportViewer({ lang, report, onClose }: { lang: Lang; report: Report; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]"
      role="dialog"
      aria-modal="true"
      aria-label={report.title}
    >
      <div className="pt-safe flex items-center justify-between gap-3 px-4 py-3">
        <h2 className="min-w-0 flex-1 truncate font-serif text-xl font-bold text-[var(--text)]">
          {report.title}
        </h2>
        <button
          type="button"
          className={ghostBtn}
          onClick={onClose}
          aria-label={t(lang, "close")}
        >
          <X size={19} aria-hidden /> {t(lang, "close")}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        {report.fileUrl && report.fileMime === "application/pdf" ? (
          <PdfViewer
            src={report.fileUrl}
            ariaLabel={report.title}
            labels={
              lang === "hi"
                ? {
                    loading: "रिपोर्ट खुल रही है…",
                    loadError: "रिपोर्ट नहीं खुल पाई।",
                    pageError: "यह पन्ना नहीं दिख पाया।",
                    previousPage: "पिछला पन्ना",
                    nextPage: "अगला पन्ना",
                    pageIndicator: (page, total) => `पन्ना ${page} / ${total}`,
                    navigationAriaLabel: "रिपोर्ट के पन्ने",
                    pageAriaLabel: (page) => `रिपोर्ट का पन्ना ${page}`,
                  }
                : {
                    loading: "Opening the report…",
                    loadError: "The report couldn't be opened.",
                    pageError: "This page couldn't be shown.",
                    previousPage: "Previous page",
                    nextPage: "Next page",
                    pageIndicator: (page, total) => `Page ${page} of ${total}`,
                    navigationAriaLabel: "Report pages",
                    pageAriaLabel: (page) => `Report page ${page}`,
                  }
            }
          />
        ) : report.fileUrl && report.fileMime?.startsWith("image/") ? (
          <img src={report.fileUrl} alt={report.title} className="w-full rounded-xl" />
        ) : report.fileUrl ? (
          <a
            href={report.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center gap-2 font-semibold text-[var(--accent)] underline"
          >
            <FileText size={18} aria-hidden /> {report.fileName ?? t(lang, "viewReport")}
          </a>
        ) : null}
        {report.notes ? (
          <p className="mt-4 text-base whitespace-pre-wrap text-[var(--text)]">{report.notes}</p>
        ) : null}
      </div>
    </div>
  );
}

export function ReportsSection({ lang, state }: { lang: Lang; state: State }) {
  const queryClient = useQueryClient();
  const today = toDateStr(new Date());
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState<"all" | "prescription">("all");
  const [viewing, setViewing] = useState<Report | null>(null);
  const [memberId, setMemberId] = useState(state.members[0]?.id ?? 0);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [kind, setKind] = useState<Kind>("lab");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<{ dataBase64: string; mimeType: string; fileName: string } | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const add = useMutation({
    mutationFn: async () =>
      await api.addReport({
        memberId,
        title: title.trim(),
        date,
        kind,
        notes: notes.trim(),
        file,
      }),
    onSuccess: () => {
      setAdding(false);
      setTitle("");
      setNotes("");
      setFile(null);
      setError("");
    },
    onError: () => setError(t(lang, "saveError")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteReport({ id }),
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });

  const viewingFresh = viewing ? (state.reports.find((r) => r.id === viewing.id) ?? null) : null;

  return (
    <section aria-label={t(lang, "reportsTitle")} className="grid gap-4">
      <h2 className="font-serif text-2xl font-bold text-[var(--text)]">{t(lang, "reportsTitle")}</h2>

      {state.members.length === 0 ? (
        <p className="text-lg text-[var(--text)]">{t(lang, "noMembersYet")}</p>
      ) : (
        <>
          {state.reports.length === 0 && !adding ? (
            <p className="text-base text-[var(--dim)]">{t(lang, "noReports")}</p>
          ) : null}
          {state.reports.length > 0 ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t(lang, "reportsTitle")}>
              {(
                [
                  ["all", t(lang, "reportsTitle")],
                  ["prescription", t(lang, "prescriptionPhotos")],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className={`min-h-11 rounded-full px-4 py-2 font-semibold ${
                    filter === key
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
          <ul className="grid gap-3">
            {state.reports
              .filter((r) => filter === "all" || r.kind === "prescription")
              .map((report) => {
              const member = state.members.find((m) => m.id === report.memberId);
              return (
                <li key={report.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-start gap-3">
                    {member ? <MemberBadge name={member.name} id={member.id} size={46} /> : null}
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-bold text-[var(--text)]">{report.title}</p>
                      <p className="text-base text-[var(--dim)]">
                        {member?.name} · {kindLabel(lang, report.kind)} · {formatDate(report.date, lang)}
                      </p>
                      {report.notes ? (
                        <p className="mt-0.5 line-clamp-2 text-sm text-[var(--dim)]">{report.notes}</p>
                      ) : null}
                    </div>
                    {report.fileUrl ? (
                      <button
                        type="button"
                        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 font-semibold text-[var(--accent)]"
                        onClick={() => setViewing(report)}
                      >
                        <Eye size={17} aria-hidden /> {t(lang, "viewReport")}
                      </button>
                    ) : null}
                  </div>
                  <DeleteButton
                    lang={lang}
                    label={t(lang, "remove")}
                    warning=""
                    pending={del.isPending}
                    onDelete={() => del.mutate(report.id)}
                  />
                </li>
              );
            })}
          </ul>

          {adding ? (
            <form
              className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim()) {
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
              <Field label={`${t(lang, "reportTitle")} *`} error={error || undefined}>
                <VoiceInput
                  lang={lang}
                  value={title}
                  onChange={setTitle}
                  placeholder={t(lang, "reportPlaceholder")}
                  ariaLabel={t(lang, "reportTitle")}
                  maxLength={160}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={t(lang, "reportDate")}>
                  <input
                    type="date"
                    className={inputCls}
                    value={date}
                    max={today}
                    aria-label={t(lang, "reportDate")}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </Field>
                <Field label={t(lang, "reportKind")}>
                  <select
                    className={inputCls}
                    value={kind}
                    aria-label={t(lang, "reportKind")}
                    onChange={(e) => setKind(e.target.value as Kind)}
                  >
                    {KINDS.map((k) => (
                      <option key={k} value={k}>
                        {kindLabel(lang, k)}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label={t(lang, "notes")}>
                <input
                  {...FIELDS.addReport.notes}
                  className={inputCls}
                  value={notes}
                  aria-label={t(lang, "notes")}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Field>
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  aria-label={t(lang, "attachFile")}
                  onChange={async (e) => {
                    const picked = e.target.files?.[0];
                    if (!picked) return;
                    try {
                      const encoded = await fileToBase64(picked);
                      setFile({
                        dataBase64: encoded.dataBase64,
                        mimeType: encoded.mimeType,
                        fileName: picked.name,
                      });
                    } catch {
                      setError(t(lang, "saveError"));
                    }
                  }}
                />
                <button type="button" className={ghostBtn} onClick={() => fileRef.current?.click()}>
                  <Paperclip size={17} aria-hidden />{" "}
                  {file ? file.fileName : t(lang, "attachFile")}
                </button>
              </div>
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
              <FilePlus2 size={18} aria-hidden /> {t(lang, "addReport")}
            </button>
          )}
        </>
      )}

      {viewingFresh ? (
        <ReportViewer lang={lang} report={viewingFresh} onClose={() => setViewing(null)} />
      ) : null}
    </section>
  );
}
