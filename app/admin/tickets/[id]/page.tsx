import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { TicketReplyForm } from "@/components/ticket-forms";
import {
  AssigneeControl,
  TicketStatusControl,
} from "@/components/ticket-staff-controls";
import { formatDate, formatTime, initials } from "@/lib/format";
import {
  getAssignableUsers,
  getProject,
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

export default function AdminTicketPage({
  params,
}: {
  params: { id: string };
}) {
  const ticket = getTicketById(params.id);
  if (!ticket) notFound();

  const project = getProject();
  const owner = getUserById(project.customerId);
  const comments = getTicketComments(ticket.id);
  const staff = getAssignableUsers().map((u) => ({
    id: u.id,
    name: u.name,
    role: u.role,
  }));

  return (
    <div className="py-2">
      <div className="stagger">
        <Link
          href="/admin/tickets"
          className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink-2 transition hover:text-ink"
        >
          <Icon.arrow className="h-3.5 w-3.5 rotate-180 text-gold transition group-hover:-translate-x-0.5" />
          Back to queue
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Ticket #{ticket.number}</p>
            <h1 className="font-display text-[26px] font-medium leading-tight text-ink sm:text-[32px]">
              {ticket.subject}
            </h1>
            <p className="mt-1.5 text-[13.5px] text-ink-2">
              {owner?.name} · {project.address}
            </p>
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
            What the owner wrote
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
              <p className="mt-3 rounded-xl border border-gold/25 bg-gold/[0.06] px-4 py-3.5 text-[13.5px] text-gold-deep">
                No reply yet. The owner was promised one within{" "}
                {FIRST_RESPONSE_HOURS} hours.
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

            <TicketReplyForm
              ticketId={ticket.id}
              placeholder="Reply to the owner…"
            />
          </div>
        </div>

        <aside className="flex flex-col gap-5">
          <section className="rounded-[22px] border border-line bg-surface p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
              Triage
            </div>
            <div className="mt-3.5 flex flex-col gap-4">
              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-3">
                  Assigned to
                </div>
                <AssigneeControl
                  ticketId={ticket.id}
                  assigneeId={ticket.assigneeId}
                  staff={staff}
                />
                <p className="mt-1.5 text-[12px] text-ink-3">
                  Assigning an unopened ticket moves it to In Progress.
                </p>
              </div>
              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-3">
                  Status
                </div>
                <TicketStatusControl
                  ticketId={ticket.id}
                  status={ticket.status}
                />
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-line bg-surface p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
              Context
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
              <Field label="First reply">
                {ticket.firstRespondedAt ? (
                  <>
                    {formatDate(ticket.firstRespondedAt)} ·{" "}
                    {formatTime(ticket.firstRespondedAt)}
                  </>
                ) : (
                  <span className="text-gold-deep">
                    Owed within {FIRST_RESPONSE_HOURS} hours
                  </span>
                )}
              </Field>
              <Field label="Entry without owner">
                {ticket.entryOk ? "Allowed" : "Not allowed"}
              </Field>
              {ticket.resolvedAt && (
                <Field label="Resolved">{formatDate(ticket.resolvedAt)}</Field>
              )}
              {owner?.phone && (
                <Field label="Owner">
                  {owner.name}
                  <span className="block text-[12px] text-ink-3">
                    {owner.phone}
                  </span>
                  <span className="block text-[12px] text-ink-3">
                    {owner.email}
                  </span>
                </Field>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
