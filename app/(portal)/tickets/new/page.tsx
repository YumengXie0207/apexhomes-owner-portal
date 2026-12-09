import Link from "next/link";
import { Icon } from "@/components/icons";
import { NewTicketForm } from "@/components/ticket-forms";
import { getCurrentMilestone, getNextMilestone } from "@/lib/store";
import { requirePortalProject } from "@/lib/auth";
import { STAGE_LABEL, stageForMilestone } from "@/lib/tickets";

export default function NewTicketPage() {
  // Same derivation the store uses when it stamps the ticket, so what the owner
  // is shown here is exactly what gets filed.
  const project = requirePortalProject();
  const milestone =
    getCurrentMilestone(project.id) ?? getNextMilestone(project.id);
  const stage = stageForMilestone(milestone);

  return (
    <div className="py-2">
      <div className="stagger">
        <Link
          href="/tickets"
          className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink-2 transition hover:text-ink"
        >
          <Icon.arrow className="h-3.5 w-3.5 rotate-180 text-gold transition group-hover:-translate-x-0.5" />
          Back to tickets
        </Link>
        <h1 className="mt-3 font-display text-3xl font-medium sm:text-[34px]">
          Raise a ticket
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">
          Tell us what you need and we&apos;ll route it to the right person. The
          more specific you are, the fewer rounds it takes.
        </p>
      </div>

      <div className="mt-6 max-w-3xl rounded-[22px] border border-line bg-surface p-6 sm:p-7">
        <NewTicketForm
          stageLabel={STAGE_LABEL[stage]}
          milestoneName={milestone?.name ?? "not started"}
        />
      </div>
    </div>
  );
}
