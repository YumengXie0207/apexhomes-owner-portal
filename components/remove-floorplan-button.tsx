"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/icons";
import { removeFloorplan } from "@/app/actions";

export function RemoveFloorplanButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      aria-label="Remove saved floorplan"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          try {
            await removeFloorplan(id);
            router.refresh();
          } catch {
            // Demo-only: a failed remove just leaves the card in place.
          }
        })
      }
      className="grid h-8 w-8 flex-none place-items-center rounded-lg text-ink-3 transition hover:bg-red-500/10 hover:text-red-600 disabled:opacity-50"
    >
      <Icon.trash className="h-4 w-4" />
    </button>
  );
}
