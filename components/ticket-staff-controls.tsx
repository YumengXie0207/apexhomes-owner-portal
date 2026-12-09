"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { addTicketUpdate, assignTicket, setTicketStatus } from "@/app/actions";
import { STATUS_LABEL } from "@/lib/tickets";
import type { TicketStatus } from "@/lib/types";

const SELECT =
  "w-full cursor-pointer appearance-none rounded-lg border border-line bg-surface2 py-2 pl-3 pr-8 text-[13px] font-medium text-ink outline-none transition hover:border-gold/30 focus:border-gold/40 disabled:opacity-50";

const STATUS_OPTIONS: TicketStatus[] = [
  "SUBMITTED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

function Chevron() {
  return (
    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3">
      ▾
    </span>
  );
}

/** Hands a ticket to a project manager, or puts it back in the pile. */
export function AssigneeControl({
  ticketId,
  assigneeId,
  staff,
}: {
  ticketId: string;
  assigneeId?: string;
  staff: { id: string; name: string; role: string }[];
}) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="relative">
      <select
        value={assigneeId ?? ""}
        disabled={busy}
        onChange={(e) => {
          const next = e.target.value || null;
          startTransition(async () => {
            await assignTicket({ ticketId, assigneeId: next });
            router.refresh();
          });
        }}
        className={SELECT}
      >
        <option value="" className="bg-surface">
          Unassigned
        </option>
        {staff.map((person) => (
          <option key={person.id} value={person.id} className="bg-surface">
            {person.name}
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  );
}

export function TicketStatusControl({
  ticketId,
  status,
}: {
  ticketId: string;
  status: TicketStatus;
}) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="relative">
      <select
        value={status}
        disabled={busy}
        onChange={(e) => {
          const next = e.target.value as TicketStatus;
          startTransition(async () => {
            await setTicketStatus({ ticketId, status: next });
            router.refresh();
          });
        }}
        className={SELECT}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option} className="bg-surface">
            {STATUS_LABEL[option]}
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  );
}

/**
 * Adds an entry to a ticket's work log.
 *
 * Staff only, and phrased as a record rather than a reply: what moved, not what
 * you would say to the owner. The owner reads this; conversation goes by email.
 */
export function TicketUpdateForm({ ticketId }: { ticketId: string }) {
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
        await addTicketUpdate({ ticketId, body: text });
        setBody("");
        router.refresh();
      } catch {
        setError("Couldn't post that update. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-4">
      <div className="flex items-end gap-2.5">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="What moved? e.g. Inspected on site; sheet will be replaced, scheduled Aug 12."
          className="min-h-[52px] w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40"
          rows={2}
        />
        <button
          type="submit"
          disabled={!body.trim() || pending}
          className="grid h-[52px] w-[52px] flex-none place-items-center rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep text-onGold shadow-goldglow transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <Icon.plus className="h-[18px] w-[18px]" />
        </button>
      </div>
      <p className="mt-2 text-[12px] text-ink-3">
        The owner sees this. Replies and discussion go by email, not here.
      </p>
      {error && <p className="mt-2 text-[13px] text-red-700">{error}</p>}
    </form>
  );
}
