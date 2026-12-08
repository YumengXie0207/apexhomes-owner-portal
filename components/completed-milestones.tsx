"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";

/**
 * Collapses the finished phases behind a single row so the timeline opens on
 * what is happening now.
 */
export function CompletedMilestones({
  count,
  children,
}: {
  count: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="relative pb-7 pl-[52px]">
        <span className="absolute left-[15px] top-[34px] bottom-0 w-0.5 bg-gradient-to-b from-gold to-gold-deep" />
        <span className="absolute left-0 top-1 z-[2] grid h-8 w-8 place-items-center rounded-full border-2 border-gold bg-gold text-onGold">
          <Icon.check className="h-[15px] w-[15px]" />
        </span>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between rounded-[16px] border border-line bg-surface px-5 py-4 text-left transition hover:border-gold/30"
        >
          <div>
            <div className="font-display text-[16px] font-medium text-ink">
              {count} completed milestone{count === 1 ? "" : "s"}
            </div>
            <div className="text-[12.5px] text-ink-2">
              {open ? "Hide completed steps" : "Show completed steps"}
            </div>
          </div>
          <Icon.chevron
            className={`h-5 w-5 flex-none text-ink-3 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
      {open && <div>{children}</div>}
    </div>
  );
}
