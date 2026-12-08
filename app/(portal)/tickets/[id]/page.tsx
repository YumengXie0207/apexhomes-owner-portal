import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { EscalateButton, TicketReplyForm } from "@/components/ticket-forms";
import { formatDate, formatTime, initials } from "@/lib/format";
import {
  getTicketById,
  getTicketComments,
  getUserById,
} from "@/lib/store";
import {
  CATEGORY_LABEL,
  FIRST_RESPONSE_HOURS,
  PRIORITY_LABEL,
  STAGE_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  isOpen,
} from "@/lib/tickets";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-3">
        {label}
      </div>
      <div className="mt-1 text-[13.5px] text-ink">{children}</div>
    </div>
  );
}

export default function TicketDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const ticket = getTicketById(params.id);
  if (!ticket) notFound();

  const assignee = ticket.assigneeId ? getUserById(ticket.assigneeId) : undefined;
  const comments = getTicketComments(ticket.id);
  const open = isOpen(ticket.status);

  return (
    <div className="py-2">
      <div className="stagger">
        <Link
          href="/tickets"
          className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink-2 transition hover:text-ink"
        >
          <Icon.arrow className="h-3.5 w-3.5 rotate-180 text-gold transition group-hover:-translate-x-0.5" />
          Back to tickets
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Ticket #{ticket.number}</p>
            <h1 className="font-display text-[26px] font-medium leading-tight text-ink sm:text-[32px]">
              {ticket.subject}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ticket.priority === "URGENT" && (
              <span className="badge border-gold/40 bg-gold/[0.08] text-gold-deep">
                {PRIORITY_LABEL.URGENT}
              </span>
            )}
            <span className={`badge ${STATUS_BADGE[ticket.status]}`}>
              {STATUS_LABEL[ticket.status]}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="rounded-[22px] border border-line bg-surface p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Details
          </div>
          <p className="mt-2.5 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-2">
            {ticket.details}
          </p>

          {ticket.photos.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-3">
                Photos
              </div>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {ticket.photos.map((photo) => (
                  <li
                    key={photo.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface2 px-3 py-1.5 text-[12.5px] text-ink-2"
                  >
                    <Icon.photo className="h-3.5 w-3.5 text-gold" />
                    {photo.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 border-t border-line pt-5">
            <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
              Activity
            </div>

            {comments.length === 0 ? (
              <p className="mt-3 rounded-xl border border-line bg-surface2 px-4 py-3.5 text-[13.5px] text-ink-2">
                No replies yet. Your team has {FIRST_RESPONSE_HOURS} hours to come
                back to you — we&apos;ll email you when they do.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-3.5">
                {comments.map((comment) => (
                  <li key={comment.id} className="flex gap-3">
                    <span
                      className={`grid h-8 w-8 flex-none place-items-center rounded-full text-[11px] font-bold ${
                        comment.fromStaff
                          ? "bg-gold text-onGold"
                          : "bg-surface3 text-ink-2"
                      }`}
                    >
                      {initials(comment.authorName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <b className="text-[13px] font-semibold text-ink">
                          {comment.authorName}
                        </b>
                        <span className="text-[11.5px] text-ink-3">
                          {formatDate(comment.at)} · {formatTime(comment.at)}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-line text-[13.5px] leading-relaxed text-ink-2">
                        {comment.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {open ? (
              <TicketReplyForm ticketId={ticket.id} />
            ) : (
              <p className="mt-4 rounded-xl border border-line bg-surface2 px-4 py-3 text-[13px] text-ink-3">
                This ticket is {STATUS_LABEL[ticket.status].toLowerCase()}. Raise a
                new one if something else comes up.
              </p>
            )}
          </div>
        </div>

        <aside className="rounded-[22px] border border-line bg-surface p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Summary
          </div>
          <div className="mt-3.5 flex flex-col gap-4">
            <Field label="Raised">
              {formatDate(ticket.raisedAt)} · {formatTime(ticket.raisedAt)}
            </Field>
            <Field label="Category">{CATEGORY_LABEL[ticket.category]}</Field>
            <Field label="Build stage">
              {STAGE_LABEL[ticket.stage]}
              <span className="block text-[12px] text-ink-3">
                raised during {ticket.milestoneName.toLowerCase()}
              </span>
            </Field>
            <Field label="Assigned to">
              {assignee ? (
                <>
                  {assignee.name}
                  {assignee.phone && (
                    <span className="block text-[12px] text-ink-3">
                      {assignee.phone}
                    </span>
                  )}
                  <span className="block text-[12px] text-ink-3">
                    {assignee.email}
                  </span>
                </>
              ) : (
                <span className="text-ink-3">Not yet assigned</span>
              )}
            </Field>
            <Field label="First reply">
              {ticket.firstRespondedAt ? (
                <>
                  {formatDate(ticket.firstRespondedAt)} ·{" "}
                  {formatTime(ticket.firstRespondedAt)}
                </>
              ) : (
                <span className="text-ink-3">
                  Due within {FIRST_RESPONSE_HOURS} hours
                </span>
              )}
            </Field>
            <Field label="Entry without you">
              {ticket.entryOk ? "Allowed" : "Not allowed"}
            </Field>
            {ticket.resolvedAt && (
              <Field label="Resolved">{formatDate(ticket.resolvedAt)}</Field>
            )}
          </div>

          {open && ticket.priority === "NORMAL" && (
            <div className="mt-5 border-t border-line pt-4">
              <EscalateButton ticketId={ticket.id} />
              <p className="mt-2 text-[12px] text-ink-3">
                For anything unsafe, leaking, or stopping work.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
