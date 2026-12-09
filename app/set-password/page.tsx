import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { SetPasswordForm } from "@/components/set-password-form";
import { getSessionUser } from "@/lib/auth";

/**
 * Sits outside the (portal) route group on purpose: the portal layout sends
 * people here, so if this page lived inside it the redirect would loop.
 */
export default function SetPasswordPage() {
  const user = getSessionUser();
  if (!user) redirect("/login");
  if (!user.mustChangePassword) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-6 py-16">
      <div className="w-full max-w-[420px]">
        <Logo className="mx-auto h-9 w-auto text-ink" />
        <span className="mt-2.5 block text-center font-sans text-[9.5px] font-semibold uppercase tracking-[0.32em] text-ink-3">
          Customer Portal
        </span>

        <div className="mt-8 rounded-2xl border border-line bg-bg2 p-7 shadow-goldglow">
          <h1 className="font-display text-[26px] font-medium leading-tight text-ink">
            Choose your password
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
            The one in your welcome email was temporary, and was sent in plain
            text. Pick your own before you go any further.
          </p>

          <SetPasswordForm />
        </div>

        <p className="mt-5 text-center text-[12.5px] text-ink-3">
          Signed in as {user.email}
        </p>
      </div>
    </main>
  );
}
