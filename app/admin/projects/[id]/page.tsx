import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AddDocForm,
  MilestoneControl,
  MilestoneDates,
  MilestoneNote,
  MilestoneTask,
  PaymentControl,
  PaymentDueDate,
} from "@/components/admin-controls";
import { PortalAccessCard } from "@/components/portal-access-card";
import { TicketQueue } from "@/components/ticket-queue";
import { Icon } from "@/components/icons";
import { getSessionUser } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";
import {
  getBilling,
  getDocs,
  getMilestones,
  getPayments,
  getProgress,
  getProjectById,
  getScheduleTotals,
  getSchedules,
  getUserById,
} from "@/lib/store";
import type { DocStatus } from "@/lib/types";

const DOC_BADGE: Record<DocStatus, string> = {
  SIGNED: "bg-good/[0.13] text-good border-good/30",
  AVAILABLE: "bg-gold/15 text-gold-bright border-gold/25",
  PENDING: "bg-surface3 text-ink-3 border-line",
};

const DOC_LABEL: Record<DocStatus, string> = {
  SIGNED: "Signed",
  AVAILABLE: "Available",
  PENDING: "Pending",
};

export default function AdminProjectPage({
  params,
}: {
  params: { id: string };
}) {
  const project = getProjectById(params.id);
  if (!project) notFound();

  const user = getSessionUser()!;
  const customer = getUserById(project.customerId)!;
  const milestones = getMilestones(project.id);
  const billing = getBilling(project.id);
  const progress = getProgress(project.id);

  const schedules = getSchedules(project.id);

  return (
    <div className="py-2">
      <Link
        href="/admin"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-ink-2 transition hover:text-gold"
      >
        <Icon.arrow className="h-4 w-4 rotate-180" /> All projects
      </Link>

      <div className="flex flex-col gap-4 rounded-[20px] border border-lineStrong bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-medium">{project.address}</h1>
            {project.active && (
              <span className="badge bg-good/[0.13] text-good border-good/30">
                Active
              </span>
            )}
          </div>
          <div className="mt-1 text-[13.5px] text-ink-2">
            {`${project.address}, ${project.city}, ${project.state} ${project.zip}`}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
            <span>
              <Icon.users className="mr-1 inline h-4 w-4 text-gold" />
              {customer.name} · {customer.email}
            </span>
            <span>{project.spec}</span>
          </div>
        </div>

        <div className="flex gap-6">
          <Figure label="Contract" value={money(project.contractValue)} />
          <Figure label="Collected" value={money(billing.paid)} accent />
          <Figure label="Progress" value={`${progress}%`} accent />
        </div>
      </div>

      <div className="mt-5">
        <PortalAccessCard projectId={project.id} clientName={customer.name} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <section className="card">
            <h3 className="mb-4 font-display text-lg font-medium">Milestones</h3>
            <div className="space-y-1.5">
              {milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="rounded-xl border border-line bg-surface2/50 px-3.5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-surface3 text-[12px] font-semibold text-ink-2">
                      {milestone.order}
                    </span>
                    <div className="min-w-0 flex-1 truncate text-[14px] font-medium">
                      {milestone.name}
                    </div>
                    <MilestoneControl id={milestone.id} status={milestone.status} />
                  </div>

                  <div className="mt-2.5 pl-10">
                    <MilestoneDates
                      id={milestone.id}
                      estDate={milestone.estDate}
                      date={milestone.date}
                    />
                    {/*
                      The contract's own work items. Ticking them is how the
                      client's milestone page shows progress inside a phase
                      that can run for weeks.
                    */}
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {milestone.tasks.map((task) => (
                        <MilestoneTask
                          key={task.name}
                          id={milestone.id}
                          task={task.name}
                          done={task.done}
                        />
                      ))}
                    </div>
                    <div className="mt-2.5">
                      <MilestoneNote id={milestone.id} note={milestone.note} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h3 className="mb-4 font-display text-lg font-medium">Draw Schedule</h3>
            {/*
              One block per schedule, never one merged list. The contract and
              every change order number their draws from 1, so a flat list puts
              two rows called D1 side by side with nothing to tell them apart —
              and they are not the same kind of money. The contract draws are
              the signed schedule; a change order is work the client added
              later, approved and billed on its own.
            */}
            <div className="space-y-6">
              {schedules.map((schedule) => {
                const totals = getScheduleTotals(project.id, schedule.id);
                return (
                  <div key={schedule.id}>
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-display text-[15px] font-medium text-ink">
                          {schedule.name}
                        </h4>
                        <span className="badge border border-gold/25 bg-gold/12 text-gold-deep">
                          {schedule.kind === "MAIN" ? "Main Contract" : "Change Order"}
                        </span>
                      </div>
                      <div className="text-[12px] text-ink-2">
                        {money(totals.paid)} paid · {money(totals.total)} total
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      {getPayments(project.id, schedule.id).map((payment) => (
                        <div
                          key={payment.id}
                          className="flex items-center gap-3 rounded-xl border border-line bg-surface2/50 px-3.5 py-2.5"
                        >
                          <span className="font-display text-sm font-semibold text-gold">
                            D{payment.draw}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[14px] font-medium">
                              {payment.milestone}
                            </div>
                            <div className="text-[11.5px] text-ink-3">
                              {money(payment.amount)}
                              {payment.percent > 0
                                ? ` · ${payment.percent}%`
                                : " · fixed fee"}
                              {payment.dueDate ? " · due" : " · no due date yet"}
                            </div>
                          </div>
                          <PaymentDueDate id={payment.id} dueDate={payment.dueDate} />
                          <PaymentControl id={payment.id} status={payment.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-medium">Documents</h3>
              <AddDocForm projectId={project.id} />
            </div>
            <div className="space-y-1.5">
              {getDocs(project.id).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 rounded-xl border border-line bg-surface2/50 px-3.5 py-2.5"
                >
                  <Icon.doc className="h-5 w-5 flex-none text-gold" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium">
                      {doc.name}
                    </div>
                    <div className="text-[11.5px] text-ink-3">
                      {formatDate(doc.date)} · by {doc.by}
                      {doc.milestone ? ` · ${doc.milestone}` : ""}
                    </div>
                  </div>
                  <span className={`badge ${DOC_BADGE[doc.status]}`}>
                    {DOC_LABEL[doc.status]}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <TicketQueue projectId={project.id} customerName={customer.name} />
        </div>
      </div>
    </div>
  );
}

function Figure({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-ink-3">{label}</div>
      <div
        className={`font-display text-lg font-semibold ${
          accent ? "text-gold-bright" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}
