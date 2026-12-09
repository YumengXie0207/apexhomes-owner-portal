import Link from "next/link";
import { Logo } from "@/components/logo";
import { SetPasswordForm } from "@/components/set-password-form";
import { SETUP_LINK_HOURS } from "@/lib/invite";
import { readSetupToken } from "@/lib/store";

/**
 * Choosing a portal password from the welcome email's link.
 *
 * Public on purpose: the token is the credential, so there is no session yet.
 * Reading the token here does NOT consume it — mail gateways follow links to
 * scan them, and burning the token on a scanner's visit would lock the client
 * out of the only way in they were given.
 */
export default function SetPasswordPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const token = searchParams.token ?? "";
  const check = token ? readSetupToken(token) : ({ state: "UNKNOWN" } as const);

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-6 py-16">
      <div className="w-full max-w-[420px]">
        <Logo className="mx-auto h-9 w-auto text-ink" />
        <span className="mt-2.5 block text-center font-sans text-[9.5px] font-semibold uppercase tracking-[0.32em] text-ink-3">
          Customer Portal
        </span>

        <div className="mt-8 rounded-2xl border border-line bg-bg2 p-7 shadow-goldglow">
          {check.state === "VALID" ? (
            <>
              <h1 className="font-display text-[26px] font-medium leading-tight text-ink">
                Welcome, {check.name.split(" ")[0]}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
                Choose a password for your portal. We never sent you one, so
                this is the only one your account will have.
              </p>
              <SetPasswordForm token={token} />
              <p className="mt-5 border-t border-line pt-4 text-[12.5px] text-ink-3">
                Signing in as {check.email}
              </p>
            </>
          ) : (
            <Dead state={check.state} />
          )}
        </div>
      </div>
    </main>
  );
}

function Dead({ state }: { state: "USED" | "EXPIRED" | "UNKNOWN" }) {
  const copy = {
    USED: {
      title: "This link has been used",
      body: "Your password is already set. Sign in with it below.",
      cta: "Go to sign in",
    },
    EXPIRED: {
      title: "This link has expired",
      body: `Setup links last ${SETUP_LINK_HOURS} hours. Reply to your welcome email and your coordinator will send a new one.`,
      cta: "Go to sign in",
    },
    UNKNOWN: {
      title: "This link is not valid",
      body: "It may have been copied incompletely. Try opening it from your welcome email again, or reply to that email and we will help.",
      cta: "Go to sign in",
    },
  }[state];

  return (
    <>
      <h1 className="font-display text-[26px] font-medium leading-tight text-ink">
        {copy.title}
      </h1>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{copy.body}</p>
      <Link
        href="/login"
        className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-gold px-4 py-2.5 text-[14px] font-semibold text-onGold transition hover:bg-gold-bright"
      >
        {copy.cta}
      </Link>
    </>
  );
}
