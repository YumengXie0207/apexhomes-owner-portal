import Link from "next/link";
import { Icon } from "@/components/icons";
import { formatDate } from "@/lib/format";
import { getAllTickets, getTicketCounts, getUserById } from "@/lib/store";
import {
  CATEGORY_LABEL,
  STAGE_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  isOpen,
} from "@/lib/tickets";

type View = "open" | "unassigned" | "all";

const VIEWS: { key: View; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "unassigned", label: "Unassigned" },
  { key: "all", label: "All" },
];

export default function AdminTicketsPage({
  searchParams,
}: {
  searchParams: { view?: string };
}) {
  const view: View =
    searchParams.view === "unassigned"
      ? "unassigned"
      : searchParams.view === "all"
        ? "all"
        : "open";

  const counts = getTicketCounts();
  const all = getAllTickets();
  const unassigned = all.filter((t) => isOpen(t.status) && !t.assigneeId).length;

  const tickets = all.filter((t) =>
    view === "all"
      ? true
      : view === "unassigned"
        ? isOpen(t.status) && !t.assigneeId
        : isOpen(t.status),
  );

  return (
    <div className="py-2">
      <div className="stagger">
        <p className="eyebrow">Staff Console</p>
        <h1 className="font-display text-3xl font-medium sm:text-[34px]">
          Ticket queue
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">
          Everything owners have raised, newest first. Open one to assign it,
          reply, or close it out.
        </p>
      </div>

      <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
        <div className="flex items-center gap-1">
          {VIEWS.map((v) => {
            const on = v.key === view;
            const count =
              v.key === "open"
                ? counts.open
                : v.key === "unassigned"
                  ? unassigned
                  : 0;
            return (
              <Link
                key={v.key}
                href={
                  v.key === "open" ? "/admin/tickets" : `/admin/tickets?view=${v.key}`
                }
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                  on
                    ? "bg-gold text-onGold"
                    : "text-ink-2 hover:bg-surface2 hover:text-ink"
                }`}
              >
                {v.label}
                {count > 0 ? ` (${count})` : ""}
              </Link>
            );
          })}
        </div>
        <div className="text-[13px] text-ink-2">
          {counts.total} total · {counts.resolved} resolved · {counts.closed}{" "}
          closed
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-[16px] border border-dashed border-lineStrong bg-surface2 px-6 py-12 text-center">
          <div className="font-display text-[19px] font-medium text-ink">
            Queue is clear
          </div>
          <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] text-ink-2">
            Nothing matches this view.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[16px] border border-line bg-surface">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-surface2 text-left text-[11px] uppercase tracking-[0.12em] text-ink-3">
                <th className="px-5 py-3 font-semibold">Raised</th>
                <th className="px-5 py-3 font-semibold">No.</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="hidden px-5 py-3 font-semibold lg:table-cell">
                  Stage
                </th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">
                  Assigned
                </th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => {
                const assignee = ticket.assigneeId
                  ? getUserById(ticket.assigneeId)
                  : undefined;
                return (
                  <tr
                    key={ticket.id}
                    className="border-t border-line transition hover:bg-surface2/60"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-[13px] text-ink-2">
                      {formatDate(ticket.raisedAt)}
                    </td>
                    <td className="px-5 py-4 text-[13px] font-semibold text-ink-2">
                      #{ticket.number}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/tickets/${ticket.id}`}
                        className="text-[14px] font-medium text-ink transition hover:text-gold-deep"
                      >
                        {ticket.subject}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
                        <span>{CATEGORY_LABEL[ticket.category]}</span>
                        {ticket.priority === "URGENT" && (
                          <span className="badge border-gold/40 bg-gold/[0.08] text-gold-deep">
                            Urgent
                          </span>
                        )}
                        {ticket.photos.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Icon.photo className="h-3.5 w-3.5" />
                            {ticket.photos.length}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="hidden whitespace-nowrap px-5 py-4 text-[13px] text-ink-2 lg:table-cell">
                      {STAGE_LABEL[ticket.stage]}
                    </td>
                    <td className="hidden px-5 py-4 sm:table-cell">
                      {assignee ? (
                        <span className="text-[13px] font-medium text-ink">
                          {assignee.name}
                        </span>
                      ) : (
                        <span className="text-[13px] text-ink-3">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${STATUS_BADGE[ticket.status]}`}>
                        {STATUS_LABEL[ticket.status]}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
