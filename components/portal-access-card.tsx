import Link from "next/link";
import { Icon } from "@/components/icons";
import { formatDate, formatTime } from "@/lib/format";
import { getInvite, getUserById } from "@/lib/store";

/**
 * Whether the client has been let into the portal yet.
 *
 * An account exists from the moment the contract is signed, but the client
 * does not hear about it until the feasibility review clears. This card is
 * that gate, and the only place the welcome email is sent from.
 */
export function PortalAccessCard({
  projectId,
  clientName,
}: {
  projectId: string;
  clientName: string;
}) {
  const invite = getInvite(projectId);
  const sender = invite ? getUserById(invite.sentById) : undefined;

  return (
    <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm">
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        <div>
          <h3 className="font-display text-[19px] font-medium text-ink">
            Portal access
          </h3>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            {invite ? "Welcome email sent" : "Not yet invited"}
          </p>
        </div>
        <span
          className={`badge ${
            invite
              ? "border-good/30 bg-good/[0.13] text-good"
              : "border-gold/40 bg-gold/[0.08] text-gold-deep"
          }`}
        >
          {invite ? "Active" : "Pending"}
        </span>
      </div>

      {invite ? (
        <>
          <div className="text-[13.5px] text-ink-2">
            Sent to <b className="font-semibold text-ink">{invite.loginEmail}</b>{" "}
            on {formatDate(invite.sentAt)} · {formatTime(invite.sentAt)}
            {sender ? ` by ${sender.name}` : ""}.
          </div>
          <div className="mt-2.5 text-[12.5px] text-ink-3">
            {invite.slots.length} kickoff times offered · replies go to{" "}
            {invite.coordinatorEmail}
          </div>
          <Link
            href={`/admin/projects/${projectId}/invite`}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-line bg-surface2 px-4 py-2 text-[13px] font-medium text-ink-2 transition hover:border-gold/30 hover:text-ink"
          >
            <Icon.arrow className="h-3.5 w-3.5" />
            Send again
          </Link>
        </>
      ) : (
        <>
          <p className="text-[13.5px] leading-relaxed text-ink-2">
            {clientName.split(" ")[0]} has an account but has not been told about
            it. Send the welcome email once the feasibility review clears and you
            are ready to book design kickoff.
          </p>
          <Link
            href={`/admin/projects/${projectId}/invite`}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep px-5 py-2.5 text-[13.5px] font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5"
          >
            <Icon.send className="h-4 w-4" />
            Send welcome email
          </Link>
        </>
      )}
    </section>
  );
}
