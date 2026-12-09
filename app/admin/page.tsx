import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { formatDate, money } from "@/lib/format";
import { NewProjectForm } from "@/components/new-project-form";
import {
  getInvite,
  getProgress,
  getProjects,
  getTicketCounts,
  getUserById,
} from "@/lib/store";

export default function AdminProjectsPage() {
  const tickets = getTicketCounts();

  const projects = getProjects();
  const activeCount = projects.filter((p) => p.active).length;
  const contractValue = projects.reduce((sum, p) => sum + p.contractValue, 0);

  return (
    <div className="py-2">
      <div className="stagger flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow">Staff Console</p>
          <h1 className="font-display text-3xl font-medium sm:text-[34px]">
            All projects
          </h1>
          <p className="mt-1.5 max-w-xl text-ink-2">
            Manage milestones, payments, documents and owner tickets across every
            ApexHomes build.
          </p>
        </div>
        <NewProjectForm />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Tile icon="folder" value={String(projects.length)} label="Total Projects" />
        <Tile icon="home" value={String(activeCount)} label="Active Builds" highlight />
        <Tile icon="pay" value={money(contractValue)} label="Contract Value" />
        <Tile icon="ticket" value={String(tickets.open)} label="Open Tickets" />
      </div>

      <div className="mt-6 space-y-3">
        {projects.map((item) => {
          const customer = getUserById(item.customerId);
          const progress = getProgress(item.id);
          const invited = Boolean(getInvite(item.id));
          return (
          <Link
            key={item.id}
            href={`/admin/projects/${item.id}`}
            className="group flex flex-col gap-4 rounded-[18px] border border-line bg-surface p-5 transition hover:border-lineStrong hover:bg-surface2 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <h3 className="font-display text-lg font-medium">{item.address}</h3>
                {item.active && (
                  <span className="badge bg-good/[0.13] text-good border-good/30">
                    Active
                  </span>
                )}
                {!invited && (
                  <span className="badge border-gold/40 bg-gold/[0.08] text-gold-deep">
                    Portal not sent
                  </span>
                )}
              </div>
              <div className="mt-1 text-[13px] text-ink-2">
                {customer?.name} · {item.spec}
              </div>
            </div>

            <div className="flex items-center gap-8">
              <div className="hidden sm:block">
                <div className="text-[11px] uppercase tracking-wide text-ink-3">
                  Value
                </div>
                <div className="font-display font-semibold">
                  {money(item.contractValue)}
                </div>
              </div>
              <div className="hidden sm:block">
                <div className="text-[11px] uppercase tracking-wide text-ink-3">
                  Est. End
                </div>
                <div className="font-display font-semibold">
                  {formatDate(item.estCompletionAt)}
                </div>
              </div>
              <div className="w-32">
                <div className="mb-1 flex justify-between text-[11px] text-ink-3">
                  <span>Progress</span>
                  <span className="text-gold-bright">{progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface3">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold-bright"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <Icon.arrow className="hidden h-5 w-5 text-ink-3 transition group-hover:translate-x-1 group-hover:text-gold sm:block" />
            </div>
          </Link>
          );
        })}
      </div>
    </div>
  );
}

function Tile({
  icon,
  value,
  label,
  highlight = false,
}: {
  icon: IconName;
  value: string;
  label: string;
  highlight?: boolean;
}) {
  const Glyph = Icon[icon];
  return (
    <div
      className={`rounded-[16px] border p-5 ${
        highlight
          ? "border-gold/20 bg-gradient-to-br from-gold/[0.14] to-bg2"
          : "border-line bg-surface"
      }`}
    >
      <span className="mb-3 grid h-8 w-8 place-items-center rounded-[9px] bg-gold/[0.14] text-gold">
        <Glyph className="h-[18px] w-[18px]" />
      </span>
      <div
        className={`truncate font-display text-xl font-semibold ${
          highlight ? "text-gold-bright" : ""
        }`}
      >
        {value}
      </div>
      <div className="mt-1.5 text-[11px] uppercase tracking-[0.1em] text-ink-3">
        {label}
      </div>
    </div>
  );
}
