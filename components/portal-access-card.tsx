import Link from "next/link";
import { Icon } from "@/components/icons";
import { formatDate, formatTime } from "@/lib/format";
import { getInvite, getUserById } from "@/lib/store";

/**
 * Whether the client has been let into the portal yet.
 *
 * An account exists from the moment the contract is signed, but the client
 * does not hear about it until site verification has cleared. This card is
 * that gate, and the only place the welcome email is sent from — which is why
 * it sits at the top of the project, above everything else.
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
            {invite
              ? "The client has been let in"
              : "The client has not been told about the portal"}
          </p>
        </div>
        <span
          className={`badge ${
            invite
              ? "border-good/30 bg-good/[0.13] text-good"
              : "border-gold/40 bg-gold/[0.08] text-gold-deep"
          }`}
        >
          {invite ? "Sent" : "Not sent"}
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
            {invite.slots.length} call times offered · replies go to{" "}
            {invite.coordinatorEmail}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl border border-good/30 bg-good/[0.13] px-4 py-2 text-[13px] font-semibold text-good">
              <Icon.check className="h-4 w-4" />
              Sent
            </span>
            <Link
              href={`/admin/projects/${projectId}/invite`}
              className="text-[13px] font-medium text-ink-2 underline decoration-line underline-offset-4 transition hover:text-ink"
            >
              Send again
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="text-[13.5px] leading-relaxed text-ink-2">
            {clientName.split(" ")[0]} has an account but has not been told about
            it. Send the welcome email once site verification has cleared and you
            are ready to book the conceptual design call.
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
