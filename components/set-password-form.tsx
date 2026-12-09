"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { setPasswordWithToken } from "@/app/auth-actions";

const INPUT =
  "mt-1.5 w-full rounded-xl border border-line bg-bg2 px-3.5 py-2.5 text-[14px] text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";
const LABEL =
  "text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3";

export function SetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    // Checked here for a quick answer, and again on the server, which is the
    // one that counts.
    if (password !== confirm) {
      setError("Those two do not match.");
      return;
    }

    setPending(true);
    const result = await setPasswordWithToken(token, password);
    if (result.error) {
      setPending(false);
      setError(result.error);
      return;
    }

    // The token signed them in, so go straight to the portal.
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6">
      <label className="block">
        <span className={LABEL}>Password</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT}
          autoComplete="new-password"
          required
        />
      </label>

      <label className="mt-4 block">
        <span className={LABEL}>Confirm it</span>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={INPUT}
          autoComplete="new-password"
          required
        />
      </label>

      <p className="mt-2.5 text-[12px] text-ink-3">At least 8 characters.</p>

      {error && (
        <p className="mt-4 rounded-xl border border-line bg-surface2 px-3.5 py-2.5 text-[13px] text-ink-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 w-full rounded-xl bg-gold px-4 py-2.5 text-[14px] font-semibold text-onGold transition hover:bg-gold-bright disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save and continue"}
      </button>
    </form>
  );
}
