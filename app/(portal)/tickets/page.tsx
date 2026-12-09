import Link from "next/link";
import { Icon } from "@/components/icons";
import { formatDate } from "@/lib/format";
import { getTicketCounts, getTickets, getUserById } from "@/lib/store";
import { requirePortalProject } from "@/lib/auth";
import {
  CATEGORY_LABEL,
  RESPONSE_WINDOW,
  STAGE_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  isOpen,
} from "@/lib/tickets";

type View = "open" | "all" | "closed";

const VIEWS: { key: View; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "closed", label: "Closed" },
  { key: "all", label: "All" },
];

export default function TicketsPage({
  searchParams,
}: {
  searchParams: { view?: string };
}) {
  const view: View =
    searchParams.view === "closed"
      ? "closed"
      : searchParams.view === "all"
        ? "all"
        : "open";

  const project = requirePortalProject();
  const counts = getTicketCounts(project.id);
  const tickets = getTickets(project.id).filter((t) =>
    view === "all" ? true : view === "open" ? isOpen(t.status) : !isOpen(t.status),
  );

  return (
    <div className="py-2">
      <div className="stagger">
        <p className="eyebrow">Tickets</p>
        <h1 className="font-display text-3xl font-medium sm:text-[34px]">
          Raise it once, track it here.
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">
          Anything you need from your team — a question, a change, something that
          looks wrong — goes through a ticket, so it lands with the right person
          and you can see where it stands.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div
          className="rounded-[22px] border border-gold/25 p-6"
          style={{
            background: "linear-gradient(150deg,rgba(130,162,76,.24),#F8FAF3)",
          }}
        >
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-2">
            Response Time
          </div>
          <div className="my-2 font-display text-[38px] font-semibold leading-none text-gold-deep sm:text-[42px]">
            {RESPONSE_WINDOW}
          </div>
          <div className="text-[13px] text-ink-2">
            Your project manager replies <b className="text-ink">by email</b>,
            to the address on your account — watch your inbox, not this page.
            Urgent tickets are picked up the same day. What gets done shows up
            on the ticket as it happens.
          </div>
          <div className="mt-5 flex flex-wrap gap-5 border-t border-gold/20 pt-4 text-[13px]">
            <span className="text-ink-2">
              Open <b className="text-gold-deep">{counts.open}</b>
            </span>
            <span className="text-ink-2">
              Resolved <b className="text-ink">{counts.resolved}</b>
            </span>
            <span className="text-ink-2">
              Closed <b className="text-ink">{counts.closed}</b>
            </span>
          </div>
        </div>

        <div className="flex flex-col rounded-[22px] border border-line bg-surface p-6">
          <div className="mb-3.5 text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Before You Raise One
          </div>
          <ul className="flex flex-col gap-2.5 text-[13.5px] text-ink-2">
            <li className="flex gap-2.5">
              <Icon.check className="mt-0.5 h-4 w-4 flex-none text-gold" />
              <span>
                Dates and upcoming phases are on{" "}
                <Link href="/timeline" className="font-medium text-gold-deep">
                  Milestones
                </Link>
                .
              </span>
            </li>
            <li className="flex gap-2.5">
              <Icon.check className="mt-0.5 h-4 w-4 flex-none text-gold" />
              <span>
                Draws, invoices and receipts are on{" "}
                <Link href="/payments" className="font-medium text-gold-deep">
                  Billing
                </Link>
                .
              </span>
            </li>
            <li className="flex gap-2.5">
              <Icon.check className="mt-0.5 h-4 w-4 flex-none text-gold" />
              <span>
                Plans, permits and agreements are on{" "}
                <Link href="/documents" className="font-medium text-gold-deep">
                  Documents
                </Link>
                .
              </span>
            </li>
          </ul>
          <p className="mt-4 border-t border-line pt-3.5 text-[12.5px] text-ink-3">
            Still need us? Raise a ticket — that is what it is for.
          </p>
        </div>
      </div>

      <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
        <div className="flex items-center gap-1">
          {VIEWS.map((v) => {
            const on = v.key === view;
            return (
              <Link
                key={v.key}
                href={v.key === "open" ? "/tickets" : `/tickets?view=${v.key}`}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                  on
                    ? "bg-gold text-onGold"
                    : "text-ink-2 hover:bg-surface2 hover:text-ink"
                }`}
              >
                {v.label}
                {v.key === "open" && counts.open > 0 ? ` (${counts.open})` : ""}
              </Link>
            );
          })}
        </div>
        <Link
          href="/tickets/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep px-5 py-2.5 text-[13.5px] font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5"
        >
          <Icon.plus className="h-4 w-4" />
          Raise a Ticket
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-[16px] border border-dashed border-lineStrong bg-surface2 px-6 py-12 text-center">
          <div className="font-display text-[19px] font-medium text-ink">
            Nothing here
          </div>
          <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] text-ink-2">
            {/*
              A client who has never raised anything used to be told that
              everything they had raised was dealt with, which reads as a
              mistake on day one — and day one is exactly when the welcome
              email sends them here.
            */}
            {counts.total === 0
              ? "You have not raised anything yet. When you need us, this is the place."
              : view === "open"
                ? "No open tickets — everything you have raised has been dealt with."
                : "No tickets in this view yet."}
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
                        href={`/tickets/${ticket.id}`}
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
                        <>
                          <div className="text-[13px] font-medium text-ink">
                            {assignee.name}
                          </div>
                          {assignee.phone && (
                            <div className="text-[12px] text-ink-3">
                              {assignee.phone}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-[13px] text-ink-3">
                          Not yet assigned
                        </span>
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
