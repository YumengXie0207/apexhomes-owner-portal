import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import {
  AssigneeControl,
  TicketStatusControl,
  TicketUpdateForm,
} from "@/components/ticket-staff-controls";
import { formatDate, formatTime } from "@/lib/format";
import {
  getAssignableUsers,
  getProjectById,
  getTicketById,
  getTicketUpdates,
  getUserById,
} from "@/lib/store";
import {
  CATEGORY_LABEL,
  RESPONSE_WINDOW,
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

  // The ticket says which build it belongs to, so staff see the right owner
  // even with several projects in the queue.
  const project = getProjectById(ticket.projectId);
  const owner = project ? getUserById(project.customerId) : undefined;
  const updates = getTicketUpdates(ticket.id);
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
              {owner?.name} · {project?.address ?? "—"}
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
              Work log
            </div>
            <p className="mt-1 text-[12.5px] text-ink-3">
              Visible to the owner. Record what moved — discussion goes by email.
            </p>

            {updates.length === 0 ? (
              <p className="mt-3.5 rounded-xl border border-gold/25 bg-gold/[0.06] px-4 py-3.5 text-[13.5px] text-gold-deep">
                Nothing logged yet. The owner was promised contact within{" "}
                {RESPONSE_WINDOW}.
              </p>
            ) : (
              <div className="mt-3.5 flex flex-col">
                {updates.map((update, i) => (
                  <div
                    key={update.id}
                    className="flex gap-3.5 border-b border-line py-3.5 last:border-0"
                  >
                    <div className="flex flex-none flex-col items-center pt-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_0_4px_rgba(76,106,42,0.12)]" />
                      {i < updates.length - 1 && (
                        <span className="mt-1.5 w-px flex-1 bg-lineStrong" />
                      )}
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-gold-deep">
                        {formatDate(update.at)} · {formatTime(update.at)} ·{" "}
                        {update.authorName}
                      </div>
                      <div className="mt-0.5 whitespace-pre-line text-[14px] leading-snug text-ink">
                        {update.body}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <TicketUpdateForm ticketId={ticket.id} />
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
              <Field label="First update">
                {ticket.firstUpdateAt ? (
                  <>
                    {formatDate(ticket.firstUpdateAt)} ·{" "}
                    {formatTime(ticket.firstUpdateAt)}
                  </>
                ) : (
                  <span className="text-gold-deep">
                    Owed within {RESPONSE_WINDOW}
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
