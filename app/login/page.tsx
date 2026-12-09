"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Logo } from "@/components/logo";
import { signIn } from "@/app/auth-actions";
import { demoAccounts } from "@/lib/mock-data";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("jordan@apexhomes.test");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);

    const result = await signIn(email, password);

    if (result.error) {
      setPending(false);
      setError(result.error);
      return;
    }

    // A forced password change outranks whatever page they were heading for.
    router.push(
      result.mustSetPassword
        ? "/set-password"
        : (params.get("callbackUrl") ?? result.redirectTo ?? "/"),
    );
    router.refresh();
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-line p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(620px 420px at 20% 10%, rgba(130,162,76,.30), transparent 60%), linear-gradient(140deg,#F8FAF3,#E6ECDA)",
          }}
        />
        <div className="relative z-10">
          <Logo className="h-9 w-auto text-ink" />
          <span className="mt-2.5 block font-sans text-[9.5px] font-semibold uppercase tracking-[0.32em] text-ink-3">
            Customer Portal
          </span>
        </div>
        <div className="relative z-10 max-w-md">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            Your build, in the open
          </p>
          <h1 className="font-display text-4xl font-medium leading-tight">
            Track your ADU from <span className="italic text-gold">contract to keys</span>.
          </h1>
          <p className="mt-4 text-ink-2">
            Milestones, documents, payments and direct line to your project
            manager — all in one place, updated the moment something happens on
            site.
          </p>
        </div>
        <div className="relative z-10 text-xs text-ink-3">
          © {new Date().getFullYear()} ApexHomes · California ADU Builder
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo className="h-8 w-auto text-ink" />
          </div>
          <h2 className="font-display text-2xl font-medium">Welcome back</h2>
          <p className="mt-1 text-sm text-ink-2">Sign in to your project portal.</p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-3">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40"
                placeholder="you@email.com"
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-3">
                Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40"
                placeholder="••••••••"
                required
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep py-3.5 text-sm font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {pending ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-8 rounded-xl border border-line bg-surface/60 p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
              Demo accounts · password123
            </p>
            <div className="flex flex-wrap gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword("password123");
                  }}
                  className="rounded-lg border border-line bg-surface2 px-3 py-1.5 text-xs text-ink-2 transition hover:border-gold/40 hover:text-gold-bright"
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
