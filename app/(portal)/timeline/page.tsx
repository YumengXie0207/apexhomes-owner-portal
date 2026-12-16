import Link from "next/link";
import { CompletedMilestones } from "@/components/completed-milestones";
import { Icon } from "@/components/icons";
import { formatDate, formatDateOr } from "@/lib/format";
import {
  getContractTrack,
  getMilestoneTracks,
  getMilestones,
  getTrackMilestones,
} from "@/lib/store";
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

export default function TimelinePage() {
  const project = requirePortalProject();
  const milestones = getMilestones(project.id);
  const completed = milestones.filter((m) => m.status === "COMPLETED");
  const rest = milestones.filter((m) => m.status !== "COMPLETED");

  // Work on this property that the ADU contract says nothing about — an
  // AB 1033 conversion, an SB 9 lot split. Shown under the contract timeline
  // rather than threaded into it: they run on their own approvals, and mixing
  // them would make the build look longer than it is.
  const contract = getContractTrack(project.id);
  const extras = getMilestoneTracks(project.id)
    .filter((track) => track.id !== contract?.id)
    .map((track) => ({ track, rows: getTrackMilestones(project.id, track.id) }))
    .filter((entry) => entry.rows.length > 0);

  return (
    <div className="py-6">
      <div className="stagger">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">
          Milestones
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-ink-2">
          Every step of your ADU, in the open — from the day you signed to the day
          we hand you the keys.
        </p>
      </div>

      <div className="mt-7 pl-2">
        <CompletedMilestones count={completed.length}>
          {completed.map((milestone) => (
            <MilestoneRow key={milestone.id} milestone={milestone} />
          ))}
        </CompletedMilestones>
        {rest.map((milestone, i) => (
          <MilestoneRow
            key={milestone.id}
            milestone={milestone}
            isLast={i === rest.length - 1}
          />
        ))}
      </div>

      {extras.map(({ track, rows }) => (
        <section key={track.id} className="mt-8">
          <h2 className="font-display text-[22px] font-medium text-ink">
            {track.name}
          </h2>
          <p className="mt-1 max-w-xl text-[13.5px] text-ink-2">
            {track.note ||
              "Separate work on your property, alongside the ADU build."}
          </p>
          <div className="mt-5 pl-2">
            {rows.map((milestone, i) => (
              <MilestoneRow
                key={milestone.id}
                milestone={milestone}
                label={i + 1}
                isLast={i === rows.length - 1}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function MilestoneRow({
  milestone,
  isLast = false,
  label,
}: {
  milestone: Milestone;
  isLast?: boolean;
  /** Position within its own section; defaults to the contract numbering. */
  label?: number;
}) {
  const done = milestone.status === "COMPLETED";
  const running = milestone.status === "IN_PROGRESS";
  const doneTasks = milestone.tasks.filter((task) => task.done).length;

  const timing = done
    ? `Completed · ${formatDateOr(milestone.date, "—")}`
    : running
      ? `Started ${formatDateOr(milestone.date, "—")}`
      : milestone.estDate
        ? `Est. starts ${formatDate(milestone.estDate)}`
        : "Not scheduled yet";

  return (
    <div className="relative pb-7 pl-[52px]">
      {!isLast && (
        <span
          className={`absolute left-[15px] top-[34px] bottom-0 w-0.5 ${
            done ? "bg-gradient-to-b from-gold to-gold-deep" : "bg-surface3"
          }`}
        />
      )}

      {done ? (
        <span className="absolute left-0 top-1 z-[2] grid h-8 w-8 place-items-center rounded-full border-2 border-gold bg-gold text-onGold">
          <Icon.check className="h-[15px] w-[15px]" />
        </span>
      ) : running ? (
        <span className="absolute left-0 top-1 z-[2] grid h-8 w-8 place-items-center rounded-full border-2 border-gold bg-surface shadow-[0_0_0_5px_rgba(76,106,42,0.14)]">
          <span className="relative h-[10px] w-[10px] rounded-full bg-gold">
            <span className="absolute -inset-[3px] animate-pulsering rounded-full bg-gold" />
          </span>
        </span>
      ) : (
        <span className="absolute left-0 top-1 z-[2] grid h-8 w-8 place-items-center rounded-full border-2 border-surface3 bg-surface2 text-ink-3">
          <Icon.lock className="h-[14px] w-[14px]" />
        </span>
      )}

      <Link
        href={`/timeline/${milestone.order}`}
        className={`block rounded-[16px] border p-5 transition hover:border-gold/40 hover:shadow-[0_2px_14px_rgba(36,46,26,.07)] ${
          running
            ? "border-gold/25 bg-gradient-to-br from-gold/[0.05] to-surface"
            : "border-line bg-surface"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-[17.5px] font-medium text-ink">
              {label ?? milestone.order}. {milestone.name}
            </h4>
            <div className="mt-0.5 text-xs text-ink-3">
              <span className="text-gold-deep">{timing}</span>
            </div>
          </div>
          <span className={`badge ${STATUS_BADGE[milestone.status]}`}>
            {STATUS_LABEL[milestone.status]}
          </span>
        </div>

        <p
          className={`mt-2.5 max-w-2xl text-[13.5px] ${
            done || running ? "text-ink-2" : "text-ink-3"
          }`}
        >
          {milestone.description}
        </p>

        {milestone.note && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-line border-l-2 border-l-gold bg-surface2 px-3 py-2 text-[12.5px] text-ink-2">
            <Icon.clock className="mt-0.5 h-[15px] w-[15px] flex-none text-gold" />{" "}
            {milestone.note}
          </div>
        )}

        {/*
          The contract puts named work inside every milestone. Showing the count
          here, and the work itself one click in, is what stops "Framing
          Approved" from reading as a single opaque step.
        */}
        <div className="mt-3.5 flex items-center gap-1.5 text-[12.5px] font-medium text-gold-deep">
          {milestone.tasks.length > 0
            ? `${doneTasks} of ${milestone.tasks.length} item${milestone.tasks.length === 1 ? "" : "s"} complete`
            : "See the detail"}
          <span aria-hidden>→</span>
        </div>
      </Link>
    </div>
  );
}
