"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Icon } from "@/components/icons";

/**
 * A bulk open/close signal for every Collapsible inside one group.
 *
 * `seq` rather than a plain boolean: pressing "Collapse all", opening one card
 * by hand, then pressing "Collapse all" again has to shut it, and a boolean
 * that is already false says nothing changed.
 */
interface BulkSignal {
  open: boolean;
  seq: number;
}

const GroupContext = createContext<BulkSignal | null>(null);

export function CollapsibleGroup({
  children,
  className = "space-y-2.5",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [bulk, setBulk] = useState<BulkSignal>({ open: false, seq: 0 });
  const setAll = useCallback(
    (open: boolean) => setBulk((prev) => ({ open, seq: prev.seq + 1 })),
    [],
  );

  return (
    <GroupContext.Provider value={bulk}>
      <div className="mb-2.5 flex justify-end gap-1.5">
        <GroupButton onClick={() => setAll(true)}>Expand all</GroupButton>
        <GroupButton onClick={() => setAll(false)}>Collapse all</GroupButton>
      </div>
      <div className={className}>{children}</div>
    </GroupContext.Provider>
  );
}

function GroupButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md border border-line bg-surface2 px-2.5 py-1 text-[11.5px] font-medium text-ink-2 transition hover:border-gold/30 hover:text-gold-deep"
    >
      {children}
    </button>
  );
}

/**
 * One foldable row. The head stays visible and carries enough to scan the
 * stage without opening it; everything that needs a decision is in the body.
 *
 * A real <details> rather than a div that hides its children: the browser
 * handles the keyboard, and find-in-page still reaches a closed card.
 */
export function Collapsible({
  head,
  children,
  defaultOpen = false,
}: {
  head: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bulk = useContext(GroupContext);

  useEffect(() => {
    // seq 0 is the initial render, where defaultOpen already decided.
    if (bulk && bulk.seq > 0) setOpen(bulk.open);
  }, [bulk]);

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group rounded-xl border border-line bg-surface2/50"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-surface2 [&::-webkit-details-marker]:hidden">
        <Icon.chevron className="h-4 w-4 flex-none -rotate-90 text-ink-3 transition-transform group-open:rotate-0" />
        {head}
      </summary>
      <div className="border-t border-line px-3.5 pb-3.5 pt-3">{children}</div>
    </details>
  );
}
