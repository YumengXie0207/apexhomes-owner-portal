import Link from "next/link";
import { formatDate } from "@/lib/format";
import { getTickets, getUserById } from "@/lib/store";
import {
  CATEGORY_LABEL,
  STAGE_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  isOpen,
} from "@/lib/tickets";

/**
 * Staff-side view of what the owner has raised.
 *
 * A summary only: open a ticket, or the full queue, to act on it.
 */
export function TicketQueue({
  projectId,
  customerName,
}: {
  projectId: string;
  customerName: string;
}) {
  const tickets = getTickets(projectId);
  const open = tickets.filter((t) => isOpen(t.status)).length;

  return (
    <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm">
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        <div>
          <h3 className="font-display text-[19px] font-medium text-ink">
            Tickets
          </h3>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            Raised by {customerName}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="badge border-gold/25 bg-gold/12 text-gold-deep">
            {open} open
          </span>
          <Link
            href="/admin/tickets"
            className="text-[12.5px] font-medium text-gold-deep transition hover:text-gold"
          >
            Queue
          </Link>
        </div>
      </div>

      {tickets.length === 0 ? (
        <p className="py-6 text-center text-[13.5px] text-ink-3">
          Nothing raised yet.
        </p>
      ) : (
        <ul className="flex flex-col">
          {tickets.map((ticket) => {
            const assignee = ticket.assigneeId
              ? getUserById(ticket.assigneeId)
              : undefined;
            return (
              <li
                key={ticket.id}
                className="border-b border-line py-3.5 last:border-0"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-semibold text-ink-3">
                        #{ticket.number}
                      </span>
                      {ticket.priority === "URGENT" && (
                        <span className="badge border-gold/40 bg-gold/[0.08] text-gold-deep">
                          Urgent
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/admin/tickets/${ticket.id}`}
                      className="mt-0.5 block text-[14px] font-medium leading-snug text-ink transition hover:text-gold-deep"
                    >
                      {ticket.subject}
                    </Link>
                    <div className="mt-1 text-[12px] text-ink-3">
                      {CATEGORY_LABEL[ticket.category]} ·{" "}
                      {STAGE_LABEL[ticket.stage]} · {formatDate(ticket.raisedAt)}
                    </div>
                    <div className="mt-1 text-[12px] text-ink-2">
                      {assignee ? assignee.name : "Not yet assigned"}
                    </div>
                  </div>
                  <span
                    className={`badge flex-none ${STATUS_BADGE[ticket.status]}`}
                  >
                    {STATUS_LABEL[ticket.status]}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
