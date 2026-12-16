"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/tickets";

/**
 * Narrowing the queue without leaving it.
 *
 * The filters live in the URL rather than in component state, so a staff
 * member can keep "urgent, 847 Elmwood" open in a tab, reload it, and send it
 * to whoever is covering for them. A filter that only exists in a browser's
 * memory cannot be handed over.
 */
export function TicketFilters({
  projects,
}: {
  projects: { id: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function set(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  const project = params.get("project") ?? "";
  const category = params.get("category") ?? "";
  const priority = params.get("priority") ?? "";
  const active = Boolean(project || category || priority);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Select
        value={project}
        onChange={(value) => set("project", value)}
        allLabel="All projects"
        options={projects.map((p) => ({ value: p.id, label: p.label }))}
      />
      <Select
        value={category}
        onChange={(value) => set("category", value)}
        allLabel="All categories"
        options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
      />
      <Select
        value={priority}
        onChange={(value) => set("priority", value)}
        allLabel="Any priority"
        options={[
          { value: "URGENT", label: "Urgent only" },
          { value: "NORMAL", label: "Normal only" },
        ]}
      />
      {active && (
        <button
          onClick={() => {
            const next = new URLSearchParams(params.toString());
            next.delete("project");
            next.delete("category");
            next.delete("priority");
            const query = next.toString();
            router.push(query ? `${pathname}?${query}` : pathname);
          }}
          className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-ink-3 transition hover:text-gold-deep"
        >
          Clear
        </button>
      )}
    </div>
  );
}

function Select({
  value,
  onChange,
  allLabel,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  allLabel: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`cursor-pointer appearance-none rounded-lg border py-1.5 pl-2.5 pr-7 text-[12.5px] font-medium outline-none transition ${
          value
            ? "border-gold/40 bg-gold/[0.08] text-gold-deep"
            : "border-line bg-surface2 text-ink-2 hover:border-gold/30"
        }`}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-ink-3">
        ▾
      </span>
    </div>
  );
}
