"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { addTicketComment, createTicket, escalateTicket } from "@/app/actions";
import { CATEGORIES } from "@/lib/tickets";
import type { TicketCategory } from "@/lib/types";

const INPUT =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40";
const LABEL =
  "mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-3";
const SUBMIT =
  "rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep px-6 py-3 text-sm font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0";

/**
 * Raise a ticket.
 *
 * The form is deliberately a few fields long rather than a message box: the
 * category and the detail prompt are what turn "quick question?" into something
 * that can be routed and answered once.
 */
export function NewTicketForm({
  stageLabel,
  milestoneName,
}: {
  stageLabel: string;
  milestoneName: string;
}) {
  const [category, setCategory] = useState<TicketCategory | "">("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [urgent, setUrgent] = useState(false);
  const [entryOk, setEntryOk] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const chosen = CATEGORIES.find((c) => c.value === category);
  const ready =
    category !== "" && subject.trim().length > 0 && details.trim().length > 0;

  function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const names = Array.from(event.target.files ?? []).map((f) => f.name);
    // Demo only: the files are never read or uploaded, just listed by name.
    setPhotoNames((prev) => [...prev, ...names].slice(0, 6));
    if (fileRef.current) fileRef.current.value = "";
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!category || !subject.trim() || !details.trim()) return;
    setError("");

    startTransition(async () => {
      try {
        const ticket = await createTicket({
          subject: subject.trim(),
          details: details.trim(),
          category,
          priority: urgent ? "URGENT" : "NORMAL",
          entryOk: entryOk === true,
          photoNames,
        });
        router.push(`/tickets/${ticket.id}`);
        router.refresh();
      } catch {
        setError("Couldn't raise that ticket. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <span className={LABEL}>What is this about?</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {CATEGORIES.map((option) => {
            const on = option.value === category;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setCategory(option.value)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  on
                    ? "border-gold/50 bg-gold/[0.08]"
                    : "border-line bg-surface hover:border-lineStrong"
                }`}
              >
                <span
                  className={`block text-[13.5px] font-medium ${
                    on ? "text-gold-deep" : "text-ink"
                  }`}
                >
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[12px] leading-snug text-ink-3">
                  {option.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <label className="block">
        <span className={LABEL}>Description</span>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={INPUT}
          placeholder="One line — what you need"
          maxLength={120}
          required
        />
      </label>

      <label className="block">
        <span className={LABEL}>Details</span>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className={`${INPUT} min-h-[120px] resize-y`}
          placeholder={
            chosen
              ? `Where is it, when did you notice it, and what would a good outcome look like?`
              : "Pick a category above first."
          }
          required
        />
        <span className="mt-1.5 block text-[12px] text-ink-3">
          Enough for someone to act on it without calling you back.
        </span>
      </label>

      <div>
        <span className={LABEL}>Photos</span>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={onPick}
          className="hidden"
          id="ticket-photos"
        />
        <label
          htmlFor="ticket-photos"
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-lineStrong bg-surface2 px-4 py-2.5 text-[13px] font-medium text-ink-2 transition hover:border-gold/40 hover:text-ink"
        >
          <Icon.photo className="h-4 w-4" />
          Add photos
        </label>
        {photoNames.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {photoNames.map((name, i) => (
              <li
                key={`${name}-${i}`}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink-2"
              >
                <Icon.photo className="h-3.5 w-3.5 text-gold" />
                {name}
                <button
                  type="button"
                  onClick={() =>
                    setPhotoNames((prev) => prev.filter((_, j) => j !== i))
                  }
                  className="text-ink-3 transition hover:text-red-600"
                >
                  <Icon.trash className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <span className="mt-1.5 block text-[12px] text-ink-3">
          A photo usually saves a site visit. Up to six.
        </span>
      </div>

      <div className="rounded-xl border border-line bg-surface2 px-4 py-3.5">
        <span className={LABEL}>Build stage</span>
        <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
          <span className="badge border-gold/25 bg-gold/[0.08] text-gold-deep">
            {stageLabel}
          </span>
          <span className="text-ink-2">
            currently {milestoneName.toLowerCase()}
          </span>
        </div>
        <p className="mt-2 text-[12px] text-ink-3">
          Set from where your build is right now — you don&apos;t need to choose.
        </p>
      </div>

      <div>
        <span className={LABEL}>Can crew enter without you there?</span>
        <div className="flex gap-2">
          {[
            { value: true, label: "Yes" },
            { value: false, label: "No" },
          ].map((option) => {
            const on = entryOk === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => setEntryOk(option.value)}
                className={`rounded-xl border px-5 py-2.5 text-[13.5px] font-medium transition ${
                  on
                    ? "border-gold/50 bg-gold/[0.08] text-gold-deep"
                    : "border-line bg-surface text-ink-2 hover:border-lineStrong"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3.5">
        <input
          type="checkbox"
          checked={urgent}
          onChange={(e) => setUrgent(e.target.checked)}
          className="mt-0.5 h-4 w-4 flex-none accent-gold-deep"
        />
        <span>
          <span className="block text-[13.5px] font-medium text-ink">
            This is urgent
          </span>
          <span className="mt-0.5 block text-[12px] text-ink-3">
            Picked up the same day. Use it for anything unsafe, leaking, or
            stopping work — not to jump the queue.
          </span>
        </span>
      </label>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-[13px] text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={!ready || pending} className={SUBMIT}>
          {pending ? "Raising…" : "Raise Ticket"}
        </button>
        <span className="text-[12.5px] text-ink-3">
          You&apos;ll get a reply within 24 hours.
        </span>
      </div>
    </form>
  );
}

/** Reply box on a ticket. Scoped to this ticket — there is no open chat. */
export function TicketReplyForm({
  ticketId,
  placeholder = "Add to this ticket…",
}: {
  ticketId: string;
  placeholder?: string;
}) {
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    setError("");

    startTransition(async () => {
      try {
        await addTicketComment({ ticketId, body: text });
        setBody("");
        router.refresh();
      } catch {
        setError("Couldn't post that. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-4">
      <div className="flex items-end gap-2.5">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={placeholder}
          className={`${INPUT} min-h-[52px] resize-y`}
          rows={2}
        />
        <button
          type="submit"
          disabled={!body.trim() || pending}
          className="grid h-[52px] w-[52px] flex-none place-items-center rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep text-onGold shadow-goldglow transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <Icon.send className="h-[18px] w-[18px]" />
        </button>
      </div>
      {error && (
        <p className="mt-2 text-[13px] text-red-700">{error}</p>
      )}
    </form>
  );
}

/** Raises priority on an existing ticket. */
export function EscalateButton({ ticketId }: { ticketId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          try {
            await escalateTicket({ ticketId });
            router.refresh();
          } catch {
            // Demo-only: a failed escalation just leaves the ticket as it was.
          }
        })
      }
      className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/[0.06] px-4 py-2 text-[13px] font-medium text-gold-deep transition hover:bg-gold/[0.12] disabled:opacity-50"
    >
      <Icon.bell className="h-4 w-4" />
      {pending ? "Marking…" : "Mark urgent"}
    </button>
  );
}
