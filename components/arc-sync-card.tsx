"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { runArcSync } from "@/app/actions";

/**
 * A demonstration of the Arc integration, and nothing more.
 *
 * There is no connection and no credentials. The panel exists so the shape of
 * the integration can be argued about before it is built: which records pair
 * up, which side wins when both have changed, and who notices when it breaks.
 * Every one of those is cheaper to settle on a page than in a migration.
 *
 * It says "demonstration only" in three places on purpose. An integration
 * panel that looks live is the one piece of a prototype people remember
 * wrongly, and a PM who believes the portal is already talking to Arc will
 * stop entering things by hand.
 */
export function ArcSyncCard({
  projectId,
  lastRun,
  counts,
}: {
  projectId: string;
  lastRun?: { at: string; by: string };
  counts: { milestones: number; draws: number; documents: number; tickets: number };
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const rows: { label: string; value: string; note: string }[] = [
    {
      label: "Milestones",
      value: `${counts.milestones}`,
      note: "Status and dates, both ways",
    },
    {
      label: "Draws",
      value: `${counts.draws}`,
      note: "Amount and paid status, from Arc",
    },
    {
      label: "Documents",
      value: `${counts.documents}`,
      note: "Invoices and approvals, from Arc",
    },
    {
      label: "Tickets",
      value: `${counts.tickets}`,
      note: "Raised here, resolved either side",
    },
  ];

  return (
    <section className="card">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-medium">Arc sync</h3>
        <span className="badge border-line bg-surface3 text-ink-3">
          Demonstration only
        </span>
      </div>
      <p className="mb-4 max-w-xl text-[12.5px] text-ink-3">
        Nothing is connected. This is here so the integration can be reviewed
        before it is built — what pairs with what, and which side is right when
        both have changed.
      </p>

      <div className="grid gap-1.5 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface2/50 px-3.5 py-2.5"
          >
            <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-surface3 text-[12px] font-semibold text-ink-2">
              {row.value}
            </span>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-medium">{row.label}</div>
              <div className="truncate text-[11px] text-ink-3">{row.note}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5">
        <span className="text-[12.5px] text-ink-2">
          {lastRun
            ? `Demo run ${new Date(lastRun.at).toLocaleString()} by ${lastRun.by} — nothing was sent or fetched`
            : "Never run"}
        </span>
        <button
          onClick={() =>
            startTransition(async () => {
              await runArcSync({ projectId });
              router.refresh();
            })
          }
          disabled={pending}
          className="flex items-center gap-1.5 rounded-md border border-gold/30 bg-gold/[0.08] px-3 py-1.5 text-[12.5px] font-medium text-gold-deep transition hover:border-gold/50 disabled:opacity-50"
        >
          <Icon.arrow className="h-3.5 w-3.5" />
          {pending ? "Running…" : "Run a demo sync"}
        </button>
      </div>

      <p className="mt-3 text-[11.5px] text-ink-3">
        Before this can be built we need three answers: which Arc record a
        project pairs with, which direction each field travels, and who is told
        when a sync fails.
      </p>
    </section>
  );
}
