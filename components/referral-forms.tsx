"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { sendInvite } from "@/app/actions";

/** Read-only link with a copy-to-clipboard button. */
export function ReferralLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-surface p-1.5 pl-4">
      <span className="flex-1 truncate text-[13.5px] text-ink-2">{url}</span>
      <button
        onClick={() => {
          navigator.clipboard?.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
        className="flex-none rounded-lg bg-gradient-to-br from-gold-bright to-gold-deep px-4 py-2 text-[13px] font-bold text-onGold transition hover:-translate-y-0.5"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}

export function InviteForm() {
  const [friendName, setFriendName] = useState("");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!friendName.trim() || !email.trim()) return;
    setResult(null);

    startTransition(async () => {
      try {
        await sendInvite({ friendName: friendName.trim(), email: email.trim() });
        setFriendName("");
        setEmail("");
        setResult({
          ok: true,
          text: "Invite sent — we'll let you know when they sign up.",
        });
        router.refresh();
      } catch {
        setResult({
          ok: false,
          text: "Couldn't send that — check the email and try again.",
        });
      }
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <label className="flex-1">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-3">
          Friend&apos;s name
        </span>
        <input
          value={friendName}
          onChange={(e) => setFriendName(e.target.value)}
          placeholder="Alex Kim"
          className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40"
        />
      </label>

      <label className="flex-1">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-3">
          Email
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="alex@email.com"
          className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep px-6 py-3 text-sm font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5 disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send invite"}
      </button>

      {result && (
        <p
          className={`sm:basis-full ${
            result.ok ? "text-good" : "text-red-600"
          } text-[13px]`}
        >
          {result.text}
        </p>
      )}
    </form>
  );
}
