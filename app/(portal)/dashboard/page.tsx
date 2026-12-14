import Link from "next/link";
import { Icon } from "@/components/icons";
import {
  daysBetween,
  formatDate,
  formatMonthDay,
  formatYear,
  money,
} from "@/lib/format";
import {
  getCurrentMilestone,
  getMilestones,
  getNextMilestone,
  getPhaseCounts,
  getProgress,
  getUpdates,
} from "@/lib/store";
import { requirePortalProject } from "@/lib/auth";

export default function DashboardPage() {
  const project = requirePortalProject();
  const milestones = getMilestones(project.id);
  const current = getCurrentMilestone(project.id);
  const next = getNextMilestone(project.id);
  const progress = getProgress(project.id);
  const phases = getPhaseCounts(project.id);
  const updates = getUpdates(project.id);
  const daysLeft = daysBetween(project.updatedAt, project.estCompletionAt);

  return (
    <div className="stagger space-y-6 py-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[36px]">
            {project.address} ADU
          </h1>
          <p className="mt-1.5 text-[15px] text-ink-2">
            {project.city}, {`${project.state} ${project.zip}`} · {project.spec}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/[0.06] px-3.5 py-2 text-[13px] font-medium text-gold-deep">
            <Icon.home className="h-4 w-4 text-gold" />
            {current ? (
              <>
                {" Milestone "}
                {current.order} · {current.name}
              </>
            ) : (
              " Not started"
            )}
          </span>
          {project.active && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-good/12 px-3.5 py-2 text-[13px] font-medium text-good">
              <Icon.check className="h-3.5 w-3.5" />{" "}
              Active
            </span>
          )}
        </div>
      </header>

      {/* Headline numbers */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          label="Contract Signed"
          value={formatMonthDay(project.contractSignedAt)}
          sub={formatYear(project.contractSignedAt)}
        />
        <Stat
          label="Est. Completion"
          value={formatMonthDay(project.estCompletionAt)}
          sub={`${formatYear(project.estCompletionAt)} · ~${daysLeft} days`}
        />
        <Stat
          label="Milestones Complete"
          value={`${phases.done} / ${phases.total}`}
          sub="milestones done"
        />
        <Stat
          label="Contract Value"
          value={money(project.contractValue)}
          sub="fixed-price build"
        />
      </section>

      {/* Progress */}
      <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2.5 font-display text-[19px] font-medium text-ink">
            <Icon.timeline className="h-[18px] w-[18px] text-gold" /> Overall
            project progress
          </h3>
          <span className="text-[12.5px] text-ink-3">
            Updated {formatDate(project.updatedAt)}
          </span>
        </div>
        <div className="mt-6 flex items-end justify-between gap-4">
          <span className="text-[15px] text-ink-2">
            {current ? `Milestone ${current.order} · actively in progress` : "Not started"}
          </span>
          <span className="font-display text-[34px] font-semibold leading-none text-gold">
            {progress}%
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold transition-[width] duration-[1.3s]"
            style={{ width: `${progress}%` }}
          />
        </div>
        {current && (
          <div className="mt-6 border-t border-line pt-5">
            <div className="text-[13px] font-semibold text-ink">
              Current Milestone
            </div>
            <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-ink-2">
              <b className="font-semibold text-ink">{current.name}</b>
              {" — "}
              {current.description}
            </p>
          </div>
        )}
        {next && (
          <div className="mt-5 border-t border-line pt-4">
            <Link
              href="/timeline"
              className="group inline-flex items-center gap-2.5 text-[14px] text-ink-2 transition hover:text-ink"
            >
              <Icon.arrow className="h-4 w-4 text-gold transition group-hover:translate-x-0.5" />
              {"Next Milestone: "}
              <b className="font-semibold text-ink">{next.name}</b>
            </Link>
          </div>
        )}
      </section>

      {/* Scope + base plan */}
      <section className="grid gap-5 rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h3 className="flex items-center gap-2.5 font-display text-[19px] font-medium text-ink">
            <Icon.doc className="h-[18px] w-[18px] text-gold" /> Scope of Work
          </h3>
          <div className="mt-1 text-[12.5px] uppercase tracking-[0.08em] text-gold-deep">
            {project.scopeTitle}
          </div>
          <ul className="mt-4 space-y-2">
            {project.scope.map((line) => (
              <li key={line} className="flex gap-2.5 text-[14px] text-ink-2">
                <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full bg-gold" />
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg border border-line border-l-2 border-l-gold bg-surface2 px-3 py-2 text-[12.5px] text-ink-2">
            <b className="font-semibold text-ink">Note:</b> {project.scopeNote}
          </p>
        </div>
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3">
            Base Plan
          </div>
          <div className="overflow-hidden rounded-xl border border-line bg-surface2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.basePlanImage}
              alt="Signed base floor plan"
              className="h-full max-h-[260px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Recent updates */}
      <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="flex items-center gap-2.5 font-display text-[19px] font-medium text-ink">
            <Icon.clock className="h-[18px] w-[18px] text-gold" /> Recent updates
          </h3>
          <Link
            href="/tickets"
            className="group inline-flex items-center gap-1.5 text-[12.5px] font-medium text-gold-deep"
          >
            {"Raise a ticket "}
            <Icon.arrow className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="flex flex-col">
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
                  {formatDate(update.date)}
                </div>
                <div className="text-[14px] leading-snug text-ink">
                  {update.text}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Horizontal journey rail */}
      <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-[19px] font-medium text-ink">
            Your journey to move-in
          </h3>
          <Link
            href="/timeline"
            className="group inline-flex items-center gap-1.5 text-[12.5px] font-medium text-gold-deep"
          >
            {"See all "}
            <Icon.arrow className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="flex gap-0 overflow-x-auto pb-2 pt-6">
          {milestones.map((milestone, i) => {
            const done = milestone.status === "COMPLETED";
            const running = milestone.status === "IN_PROGRESS";
            const isLast = i === milestones.length - 1;
            return (
              <div
                key={milestone.id}
                className="relative w-[116px] flex-none text-center"
              >
                {!isLast && (
                  <span
                    className={`absolute left-1/2 top-[11px] z-0 h-[2.5px] w-full ${
                      done || running ? "bg-gold" : "bg-surface3"
                    }`}
                  />
                )}
                {done ? (
                  <div className="relative z-10 mx-auto mb-3 grid h-6 w-6 place-items-center rounded-full border-2 border-gold bg-gold text-onGold">
                    <Icon.check className="h-3 w-3" />
                  </div>
                ) : running ? (
                  <div className="relative z-10 mx-auto mb-3 grid h-6 w-6 place-items-center rounded-full border-2 border-gold bg-surface shadow-[0_0_0_5px_rgba(76,106,42,0.14)]">
                    <span className="h-2 w-2 animate-beat rounded-full bg-gold" />
                  </div>
                ) : (
                  <div className="relative z-10 mx-auto mb-3 grid h-6 w-6 place-items-center rounded-full border-2 border-surface3 bg-surface2" />
                )}
                <div
                  className={`px-1.5 text-[11.5px] font-medium leading-tight ${
                    running ? "text-gold-deep" : done ? "text-ink-2" : "text-ink-3"
                  }`}
                >
                  {milestone.name}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-[18px] bg-cream p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3">
        {label}
      </div>
      <div className="mt-2.5 truncate font-display text-[26px] font-semibold leading-none text-ink">
        {value}
      </div>
      <div className="mt-2 text-[12px] text-ink-2">{sub}</div>
    </div>
  );
}
