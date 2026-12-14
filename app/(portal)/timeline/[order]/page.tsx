import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { formatDate, money } from "@/lib/format";
import { getMilestoneByOrder, getMilestoneDraw } from "@/lib/store";
import { requirePortalProject } from "@/lib/auth";
import type { Milestone } from "@/lib/types";

const STATUS_LABEL: Record<Milestone["status"], string> = {
  UPCOMING: "Upcoming",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  BLOCKED: "Blocked",
};

const STATUS_BADGE: Record<Milestone["status"], string> = {
  COMPLETED: "bg-gold/15 text-gold-bright border-gold/25",
  IN_PROGRESS: "bg-good/[0.13] text-good border-good/30",
  UPCOMING: "bg-surface3 text-ink-3 border-line",
  BLOCKED: "bg-red-500/10 text-red-600 border-red-500/30",
};

export default function MilestoneDetailPage({
  params,
}: {
  params: { order: string };
}) {
  const project = requirePortalProject();
  const order = Number(params.order);
  const milestone = Number.isInteger(order)
    ? getMilestoneByOrder(project.id, order)
    : undefined;
  if (!milestone) notFound();

  const draw = getMilestoneDraw(project.id, milestone.order);
  const done = milestone.status === "COMPLETED";
  const running = milestone.status === "IN_PROGRESS";

  return (
    <div className="py-6">
      <Link
        href="/timeline"
        className="text-[13px] font-medium text-ink-3 transition hover:text-gold-bright"
      >
        ← All milestones
      </Link>

      <div className="stagger mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Milestone {milestone.order} of 9
          </div>
          <h1 className="mt-1 font-display text-[28px] font-semibold leading-tight text-ink sm:text-[32px]">
            {milestone.name}
          </h1>
        </div>
        <span className={`badge ${STATUS_BADGE[milestone.status]}`}>
          {STATUS_LABEL[milestone.status]}
        </span>
      </div>

      <p className="mt-3 max-w-2xl text-[15px] text-ink-2">
        {milestone.description}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[16px] border border-line bg-surface px-5 py-4">
          <div className="text-[11px] uppercase tracking-[0.18em] text-ink-3">
            {done ? "Completed" : running ? "Started" : "Expected"}
          </div>
          <div className="mt-1.5 flex items-center gap-2 font-display text-[19px] text-ink">
            <Icon.calendar className="h-4 w-4 text-gold" />
            {/*
              Nobody promises a date here that the City or the weather can move.
              An empty one says "not known yet", which is true and useful; a
              guessed one is neither.
            */}
            {done || running
              ? milestone.date
                ? formatDate(milestone.date)
                : "Not recorded yet"
              : milestone.estDate
                ? formatDate(milestone.estDate)
                : "Not scheduled yet"}
          </div>
        </div>

        {draw && (
          <Link
            href="/payments"
            className="rounded-[16px] border border-line bg-surface px-5 py-4 transition hover:border-gold/40"
          >
            <div className="text-[11px] uppercase tracking-[0.18em] text-ink-3">
              Releases draw {draw.draw}
            </div>
            <div className="mt-1.5 font-display text-[19px] text-ink">
              {money(draw.amount)}{" "}
              <span className="text-[13px] text-ink-3">
                {draw.percent > 0 ? `· ${draw.percent}%` : "· fixed fee"}
              </span>
            </div>
            <div className="mt-1 text-[12.5px] text-gold-deep">
              See it in Billing →
            </div>
          </Link>
        )}
      </div>

      {milestone.note && (
        <div className="mt-5 flex items-start gap-2.5 rounded-[14px] border border-line border-l-2 border-l-gold bg-surface2 px-4 py-3 text-[13.5px] text-ink-2">
          <Icon.clock className="mt-0.5 h-4 w-4 flex-none text-gold" />
          {milestone.note}
        </div>
      )}

      <h2 className="mt-8 font-display text-[20px] font-medium text-ink">
        What this milestone covers
      </h2>
      <p className="mt-1 max-w-2xl text-[13.5px] text-ink-3">
        Taken from your signed contract, word for word.
      </p>

      <div className="mt-4 space-y-2.5">
        {milestone.tasks.map((task) => (
          <div
            key={task.name}
            className="flex items-start gap-3.5 rounded-[16px] border border-line bg-surface px-5 py-4"
          >
            {task.done ? (
              <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full bg-gold text-onGold">
                <Icon.check className="h-3.5 w-3.5" />
              </span>
            ) : (
              <span className="mt-0.5 h-6 w-6 flex-none rounded-full border-2 border-surface3 bg-surface2" />
            )}
            <div className="min-w-0">
              <div className="text-[15px] font-medium text-ink">{task.name}</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">
                {task.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
