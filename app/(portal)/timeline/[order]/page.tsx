import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { formatDate, money } from "@/lib/format";
import {
  getMilestoneByOrder,
  getMilestoneDocs,
  getMilestoneDraw,
  getMilestoneTracks,
  getTrackMilestones,
  isPhoto,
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

  // A milestone on an added scope has no contract draw and no place in the
  // nine, so it is labelled by its own section instead.
  const track = getMilestoneTracks(project.id).find(
    (t) => t.id === milestone.trackId,
  );
  const isContract = track?.kind === "CONTRACT";
  const position = isContract
    ? milestone.order
    : getTrackMilestones(project.id, milestone.trackId).findIndex(
        (m) => m.id === milestone.id,
      ) + 1;

  const draw = isContract
    ? getMilestoneDraw(project.id, milestone.order)
    : undefined;
  const files = getMilestoneDocs(project.id, milestone.order);
  const photos = files.filter(isPhoto);
  const papers = files.filter((d) => !isPhoto(d));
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
            {isContract
              ? `Milestone ${milestone.order} of 9`
              : `${track?.name ?? "Additional scope"} · step ${position}`}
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

      {/*
        The note says what is happening; the photos show it. They sit together
        because a line of text about roof sheathing means considerably less to
        an owner than a picture of their roof.
      */}
      {photos.length > 0 && (
        <div className="mt-5">
          <h2 className="font-display text-[20px] font-medium text-ink">
            From the site
          </h2>
          <p className="mt-1 text-[13.5px] text-ink-3">
            {photos.length} photo{photos.length === 1 ? "" : "s"} taken at this
            milestone.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo) => (
              <a
                key={photo.id}
                href={photo.url}
                target="_blank"
                rel="noreferrer"
                className="group block overflow-hidden rounded-[14px] border border-line bg-surface transition hover:border-gold/40"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.name}
                    className="h-full w-full object-cover transition group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-3 py-2 text-[11.5px] text-ink-3">
                  {formatDate(photo.date)}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {papers.length > 0 && (
        <div className="mt-6">
          <h2 className="font-display text-[20px] font-medium text-ink">
            Paperwork for this milestone
          </h2>
          <div className="mt-3 space-y-2">
            {papers.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 rounded-[14px] border border-line bg-surface px-4 py-3"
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
                {doc.url ? (
                  <a
                    href={doc.url}
                    download={doc.name}
                    className="grid h-[34px] w-[34px] place-items-center rounded-[9px] border border-line bg-surface2 text-ink-2 transition hover:border-gold/30 hover:bg-gold/10 hover:text-gold-deep"
                  >
                    <Icon.download className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="text-[11.5px] text-ink-3">
                    Sent separately
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {milestone.tasks.length > 0 && (
        <>
      <h2 className="mt-8 font-display text-[20px] font-medium text-ink">
        What this milestone covers
      </h2>
      {/*
        Only the contract's own milestones can claim to quote the contract.
        A step added to a separate scope has wording someone here wrote, and
        saying otherwise about an AB 1033 filing would be a small lie on the
        one page a client reads most carefully.
      */}
      <p className="mt-1 max-w-2xl text-[13.5px] text-ink-3">
        {isContract
          ? "Taken from your signed contract, word for word."
          : `Part of ${track?.name ?? "this scope"}, outside the ADU contract.`}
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
        </>
      )}
    </div>
  );
}
