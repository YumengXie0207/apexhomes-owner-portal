import Link from "next/link";
import { Icon } from "@/components/icons";
import { formatDate, formatTime } from "@/lib/format";
import { PORTAL_URL, SETUP_LINK_HOURS } from "@/lib/invite";
import { getInvite, getSetupTokenById, getUserById } from "@/lib/store";

/**
 * Whether the client has been let into the portal yet.
 *
 * An account exists from the moment the contract is signed, but the client
 * does not hear about it until site verification has cleared. This card is
 * that gate, and the only place the welcome email is sent from — which is why
 * it sits at the top of the project, above everything else.
 *
 * It also reports on the setup link, which answers the question a coordinator
 * actually has a week later: did they ever get in?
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
  const token = invite ? getSetupTokenById(invite.tokenId) : undefined;

  const now = new Date().toISOString().slice(0, 19);
  const linkState = !token
    ? "NONE"
    : token.usedAt
      ? "USED"
      : token.expiresAt <= now
        ? "EXPIRED"
        : "ACTIVE";

  const badge =
    linkState === "USED"
      ? { text: "Signed in", cls: "border-good/30 bg-good/[0.13] text-good" }
      : linkState === "ACTIVE"
        ? { text: "Link sent", cls: "border-gold/40 bg-gold/[0.08] text-gold-deep" }
        : linkState === "EXPIRED"
          ? { text: "Link expired", cls: "border-line bg-surface2 text-ink-3" }
          : { text: "Not sent", cls: "border-gold/40 bg-gold/[0.08] text-gold-deep" };

  return (
    <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm">
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        <div>
          <h3 className="font-display text-[19px] font-medium text-ink">
            Portal access
          </h3>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            {linkState === "USED"
              ? "The client has set a password and can sign in"
              : linkState === "ACTIVE"
                ? "Waiting for the client to choose a password"
                : linkState === "EXPIRED"
                  ? "The setup link ran out before they used it"
                  : "The client has not been told about the portal"}
          </p>
        </div>
        <span className={`badge ${badge.cls}`}>{badge.text}</span>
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

          {token && (
            <div className="mt-3 text-[12.5px] text-ink-3">
              {token.usedAt
                ? `Password set ${formatDate(token.usedAt)} · ${formatTime(token.usedAt)}`
                : linkState === "ACTIVE"
                  ? `Setup link good until ${formatDate(token.expiresAt)} · ${formatTime(token.expiresAt)}`
                  : `Setup link expired ${formatDate(token.expiresAt)}`}
            </div>
          )}

          {/*
            Demo affordance only. Nothing is actually emailed yet, so this is
            the only way to walk the client's side of the flow. Once Resend is
            wired this block goes: a live setup link in the staff console is a
            way for staff to take over a client's account.
          */}
          {linkState === "ACTIVE" && (
            <div className="mt-4 rounded-xl border border-dashed border-lineStrong bg-surface2 px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">
                Demo only — no email is sent yet
              </div>
              <Link
                href={`/set-password?token=${token!.token}`}
                className="mt-1.5 block break-all text-[12px] text-gold-deep underline decoration-line underline-offset-2"
              >
                {PORTAL_URL}/set-password?token={token!.token}
              </Link>
            </div>
          )}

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
          <p className="mt-2 text-[12.5px] text-ink-3">
            No password is sent — the email carries a link that lets them choose
            one, good for {SETUP_LINK_HOURS} hours.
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
