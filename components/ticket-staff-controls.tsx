"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { assignTicket, setTicketStatus } from "@/app/actions";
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
