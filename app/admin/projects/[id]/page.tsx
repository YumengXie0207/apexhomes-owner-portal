import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AddDocForm,
  AddMilestone,
  AddMilestoneTrack,
  MilestoneControl,
  MilestoneAttach,
  MilestoneDates,
  MilestoneNote,
  RemoveAttachment,
  RemoveMilestone,
  RemoveMilestoneTrack,
  MilestoneDrawEditor,
  MilestoneTask,
  MilestoneTaskEditor,
  RemoveMilestoneTask,
  PaymentControl,
  PaymentDueDate,
} from "@/components/admin-controls";
import { Collapsible, CollapsibleGroup } from "@/components/collapsible";
import { ArcSyncCard } from "@/components/arc-sync-card";
import { PortalAccessCard } from "@/components/portal-access-card";
import { TicketQueue } from "@/components/ticket-queue";
import { Icon } from "@/components/icons";
import { getSessionUser } from "@/lib/auth";
import { emailForMilestone } from "@/lib/milestone-emails";
import { formatDate, money } from "@/lib/format";
import {
  getBilling,
  getDeliveryStatus,
  getDocs,
  getMilestoneDocs,
  getMilestoneDraw,
  getMilestoneTracks,
  getPayments,
  getProgress,
  getProjectById,
  getAllMilestones,
  getArcSync,
  getScheduleTotals,
  getTrackMilestones,
  isAddedMilestone,
  isPhoto,
  getSchedules,
  getTickets,
  getUserById,
} from "@/lib/store";
import type { DeliveryStatus } from "@/lib/store";
import type { DocStatus, MilestoneStatus, PaymentStatus } from "@/lib/types";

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

const MILESTONE_BADGE: Record<MilestoneStatus, string> = {
  COMPLETED: "bg-gold/15 text-gold-bright border-gold/25",
  IN_PROGRESS: "bg-good/[0.13] text-good border-good/30",
  UPCOMING: "bg-surface3 text-ink-3 border-line",
  BLOCKED: "bg-red-500/10 text-red-600 border-red-500/30",
};

const MILESTONE_LABEL: Record<MilestoneStatus, string> = {
  COMPLETED: "Completed",
  IN_PROGRESS: "In Progress",
  UPCOMING: "Upcoming",
  BLOCKED: "Blocked",
};

const PAY_LABEL: Record<PaymentStatus, string> = {
  UPCOMING: "unbilled",
  PENDING_APPROVAL: "awaiting approval",
  PAID: "paid",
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
  const tracks = getMilestoneTracks(project.id);
  const allMilestones = getAllMilestones(project.id);
  const billing = getBilling(project.id);
  const progress = getProgress(project.id);

  const schedules = getSchedules(project.id);
  const changeOrders = schedules.filter((s) => s.kind === "CHANGE_ORDER");
  const unfiled = getDocs(project.id).filter((d) => !d.milestoneOrder);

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
          {/*
            One section per scope. Almost always that is just the contract's
            nine; a property that also carries an AB 1033 conversion or an
            SB 9 lot split gets a second section rather than a second project
            duplicating the same address, client and documents.
          */}
          {tracks.map((track) => {
            const isContract = track.kind === "CONTRACT";
            const rows = getTrackMilestones(project.id, track.id);
            return (
          <section key={track.id} className="card">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-medium">
                {isContract ? "Milestones" : track.name}
              </h3>
              {isContract ? (
                <span className="text-[12px] text-ink-2">
                  {money(billing.paid)} collected of {money(billing.total)}
                </span>
              ) : (
                <RemoveMilestoneTrack id={track.id} count={rows.length} />
              )}
            </div>
            {/*
              One entry per milestone, holding everything that happens at it.
              Dates, the work, the draw it releases, its files and the email
              used to live in three sections that each sorted the same nine
              moments a different way, so reaching one stage meant working
              down the page three times.
            */}
            <p className="mb-4 max-w-xl text-[12.5px] text-ink-3">
              {isContract
                ? "Everything for a stage in one place — the dates, the work, the draw it releases, its files, and the email to the client."
                : track.note ||
                  "A separate scope on this property. It carries no contract draws and does not move the project's completion percentage."}
            </p>

            {rows.length === 0 ? (
              <p className="mb-3 rounded-xl border border-dashed border-lineStrong px-3.5 py-4 text-[12.5px] text-ink-3">
                Nothing in this section yet.
              </p>
            ) : (
            <CollapsibleGroup>
              {rows.map((milestone, index) => {
                // Not guarded by track: a milestone on an added scope has a
                // draw only when someone attached one, and getMilestoneDraw
                // already knows the contract's order-is-the-draw-number rule
                // applies to the contract alone.
                const draw = getMilestoneDraw(project.id, milestone.order);
                const files = getMilestoneDocs(project.id, milestone.order);
                const photos = files.filter(isPhoto);
                const papers = files.filter((d) => !isPhoto(d));
                const delivery = getDeliveryStatus(milestone);

                // What the head has to carry: enough that a folded stage can
                // still be answered for without opening it. Nine stages open
                // at once is the long strip this replaces.
                const facts: string[] = [];
                if (draw) {
                  facts.push(
                    `Draw ${draw.draw} · ${money(draw.amount)} ${PAY_LABEL[draw.status]}`,
                  );
                }
                if (files.length > 0) {
                  facts.push(
                    `${files.length} file${files.length === 1 ? "" : "s"}`,
                  );
                }
                if (milestone.emailSentAt) facts.push("email sent");

                return (
                  <Collapsible
                    key={milestone.id}
                    // The stage they are standing in opens itself; the eight
                    // they are not fold away.
                    defaultOpen={
                      milestone.status === "IN_PROGRESS" ||
                      milestone.status === "BLOCKED"
                    }
                    head={
                      <>
                        <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-surface3 text-[12px] font-semibold text-ink-2">
                          {isContract ? milestone.order : index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px] font-medium">
                            {milestone.name}
                          </div>
                          {facts.length > 0 && (
                            <div className="truncate text-[11.5px] text-ink-3">
                              {facts.join(" · ")}
                            </div>
                          )}
                        </div>
                        <span
                          className={`badge hidden sm:inline-flex ${MILESTONE_BADGE[milestone.status]}`}
                        >
                          {MILESTONE_LABEL[milestone.status]}
                        </span>
                        <DeliveryBadge delivery={delivery} />
                      </>
                    }
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <MilestoneControl id={milestone.id} status={milestone.status} />
                      <MilestoneDates
                        id={milestone.id}
                        estDate={milestone.estDate}
                        date={milestone.date}
                        running={milestone.status === "IN_PROGRESS"}
                      />
                      {isAddedMilestone(milestone) && (
                        <span className="ml-auto">
                          <RemoveMilestone id={milestone.id} />
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {milestone.tasks.map((task) => (
                        <span
                          key={task.name}
                          className="inline-flex items-center"
                        >
                          <MilestoneTask
                            id={milestone.id}
                            task={task.name}
                            done={task.done}
                          />
                          {/* Only a line someone typed can be taken back out. */}
                          {task.added && (
                            <RemoveMilestoneTask
                              id={milestone.id}
                              task={task.name}
                            />
                          )}
                        </span>
                      ))}
                      <MilestoneTaskEditor id={milestone.id} />
                    </div>

                    <div className="mt-2.5">
                      <MilestoneNote id={milestone.id} note={milestone.note} />
                    </div>

                    <div className="mt-3">
                      <Sub>{draw ? `Draw ${draw.draw}` : "Draw"}</Sub>
                      {draw ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2">
                          <div className="min-w-0 flex-1 text-[13px]">
                            <span className="font-medium text-ink">
                              {money(draw.amount)}
                            </span>
                            <span className="text-ink-3">
                              {draw.percent > 0
                                ? ` · ${draw.percent}%`
                                : " · fixed fee"}
                              {draw.dueDate ? " · due" : " · no due date yet"}
                            </span>
                          </div>
                          <PaymentDueDate id={draw.id} dueDate={draw.dueDate} />
                          <PaymentControl id={draw.id} status={draw.status} />
                        </div>
                      ) : (
                        <p className="mt-1.5 text-[12px] text-ink-3">
                          This stage releases no money.
                        </p>
                      )}
                      {/*
                        The contract's own draws are the signed schedule and
                        are not edited here. Anything added by hand has no
                        amount until someone states it.
                      */}
                      {isAddedMilestone(milestone) && (
                        <div className="mt-1.5">
                          <MilestoneDrawEditor
                            id={milestone.id}
                            existing={
                              draw
                                ? {
                                    amount: draw.amount,
                                    percent: draw.percent,
                                    dueDate: draw.dueDate,
                                  }
                                : undefined
                            }
                          />
                        </div>
                      )}
                    </div>

                    <div className="mt-3">
                      <Sub>Files &amp; photos</Sub>
                      {/*
                        Photos are shown and paperwork is listed. A framing
                        shot is only useful as a picture, and an invoice is
                        only useful as a titled row — one list for both makes
                        each worse at being itself.
                      */}
                      {photos.length > 0 && (
                        <div className="mt-1.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                          {photos.map((photo) => (
                            <div
                              key={photo.id}
                              className="group/photo relative aspect-square overflow-hidden rounded-lg border border-line bg-surface"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photo.url}
                                alt={photo.name}
                                className="h-full w-full object-cover"
                              />
                              <div className="absolute right-1 top-1 opacity-0 transition group-hover/photo:opacity-100">
                                <RemoveAttachment id={photo.id} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-1.5 space-y-1.5">
                        {papers.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2"
                          >
                            <Icon.doc className="h-4 w-4 flex-none text-gold" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[13px] font-medium">
                                {doc.name}
                              </div>
                              <div className="text-[11px] text-ink-3">
                                {formatDate(doc.date)} · by {doc.by}
                                {doc.url ? "" : " · no file"}
                              </div>
                            </div>
                            <span className={`badge ${DOC_BADGE[doc.status]}`}>
                              {DOC_LABEL[doc.status]}
                            </span>
                            <RemoveAttachment id={doc.id} />
                          </div>
                        ))}
                        <MilestoneAttach projectId={project.id} order={milestone.order} />
                      </div>
                    </div>

                    <div className="mt-3">
                      <Sub>Client email</Sub>
                      {/*
                        The nine Milestone Achieved templates are written for
                        the contract's nine moments. A milestone added by hand
                        has none, and offering a button that leads nowhere is
                        worse than saying so.
                      */}
                      {emailForMilestone(milestone.order) ? (
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2">
                          <span className="text-[12.5px] text-ink-2">
                            {milestone.emailSentAt
                              ? `Sent ${formatDate(milestone.emailSentAt.slice(0, 10))} by ${milestone.emailSentBy}`
                              : "Not sent"}
                          </span>
                          <Link
                            href={`/admin/projects/${project.id}/milestone/${milestone.order}/email`}
                            className="rounded-md border border-gold/30 bg-gold/[0.08] px-3 py-1.5 text-[12.5px] font-medium text-gold-deep transition hover:border-gold/50"
                          >
                            {milestone.emailSentAt ? "Review email" : "Prepare email"}
                          </Link>
                        </div>
                      ) : (
                        <p className="mt-1.5 rounded-lg border border-dashed border-lineStrong px-3 py-2 text-[12px] text-ink-3">
                          No template — the nine Milestone Achieved emails are
                          written for the contract&rsquo;s own milestones. Write
                          to the client from your own mailbox.
                        </p>
                      )}
                    </div>
                  </Collapsible>
                );
              })}
            </CollapsibleGroup>
            )}

            <div className="mt-3">
              <AddMilestone projectId={project.id} trackId={track.id} />
            </div>
          </section>
            );
          })}

          <AddMilestoneTrack projectId={project.id} />

          {changeOrders.length > 0 && (
            <section className="card">
              {/*
                Change orders are not milestones — they are work added after
                the contract, on their own paper and their own schedule. They
                keep their own section rather than being threaded into a
                sequence they were never part of.
              */}
              <h3 className="mb-4 font-display text-lg font-medium">
                Change orders
              </h3>
              <div className="space-y-5">
                {changeOrders.map((schedule) => {
                  const totals = getScheduleTotals(project.id, schedule.id);
                  return (
                    <div key={schedule.id}>
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                        <h4 className="font-display text-[15px] font-medium text-ink">
                          {schedule.name}
                        </h4>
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
          )}

          {unfiled.length > 0 && (
            <section className="card">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">
                  Other documents
                </h3>
                <AddDocForm projectId={project.id} />
              </div>
              <p className="mb-4 text-[12.5px] text-ink-3">
                Not filed against a milestone.
              </p>
              <div className="space-y-1.5">
                {unfiled.map((doc) => (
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
                      </div>
                    </div>
                    <span className={`badge ${DOC_BADGE[doc.status]}`}>
                      {DOC_LABEL[doc.status]}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <TicketQueue projectId={project.id} customerName={customer.name} />
          <ArcSyncCard
            projectId={project.id}
            lastRun={getArcSync(project.id)}
            counts={{
              milestones: allMilestones.length,
              draws: getPayments(project.id).length,
              documents: getDocs(project.id).length,
              tickets: getTickets(project.id).length,
            }}
          />
        </div>
      </div>
    </div>
  );
}

/** Small caps label separating the parts of a milestone card. */
function Sub({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-3">
      {children}
    </div>
  );
}

/**
 * On time or late against the date the client was given. Said plainly, with
 * the number of days, because "slightly behind" is not something anyone can
 * pass on to an owner.
 */
function DeliveryBadge({ delivery }: { delivery: DeliveryStatus }) {
  if (delivery.state === "UNKNOWN") {
    return (
      <span className="text-[11.5px] text-ink-3">No forecast set</span>
    );
  }

  const late = delivery.state === "LATE";
  const days = Math.abs(delivery.days);
  const plural = days === 1 ? "" : "s";

  // A finished milestone is judged; a running one is only counting down. Said
  // the same way, "18 days ahead" on work still in progress reads as beating
  // the schedule when it only means the date has not arrived.
  const label = delivery.settled
    ? late
      ? `${days} day${plural} late`
      : days === 0
        ? "On the day"
        : `${days} day${plural} early`
    : late
      ? `${days} day${plural} overdue`
      : days === 0
        ? "Due today"
        : `Due in ${days} day${plural}`;

  return (
    <span
      className={`badge ${
        late
          ? "border-red-500/30 bg-red-500/10 text-red-600"
          : "border-good/30 bg-good/[0.13] text-good"
      }`}
    >
      {label}
    </span>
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
