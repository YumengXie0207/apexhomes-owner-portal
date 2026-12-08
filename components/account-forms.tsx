"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { updateOwnerInfo, updateProfile } from "@/app/actions";

const INPUT =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40";
const LABEL =
  "mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-3";
const SUBMIT =
  "rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep px-6 py-3 text-sm font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0";

/** Name and phone. Email is read-only — the PM changes it. */
export function AccountForm({
  name,
  phone,
  email,
}: {
  name: string;
  phone: string;
  email: string;
}) {
  const [nextName, setNextName] = useState(name);
  const [nextPhone, setNextPhone] = useState(phone);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const dirty = nextName.trim() !== name || nextPhone.trim() !== phone;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!nextName.trim()) return;
    setError("");
    setSaved(false);

    startTransition(async () => {
      try {
        await updateProfile({ name: nextName.trim(), phone: nextPhone.trim() });
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 2200);
      } catch {
        setError("Couldn't save your changes. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Full name</span>
          <input
            value={nextName}
            onChange={(e) => setNextName(e.target.value)}
            className={INPUT}
            required
          />
        </label>
        <label className="block">
          <span className={LABEL}>Phone</span>
          <input
            value={nextPhone}
            onChange={(e) => setNextPhone(e.target.value)}
            placeholder="(408) 555-0143"
            className={INPUT}
          />
        </label>
      </div>

      <label className="block">
        <span className={LABEL}>Email</span>
        <input
          value={email}
          disabled
          className="w-full cursor-not-allowed rounded-xl border border-line bg-surface2 px-4 py-3 text-sm text-ink-3"
        />
        <span className="mt-1 block text-[11.5px] text-ink-3">
          Contact your project manager to change your account email.
        </span>
      </label>

      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={pending || !dirty} className={SUBMIT}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        {saved && (
          <span className="text-[13px] font-medium text-good">Saved ✓</span>
        )}
        {error && <span className="text-[13px] text-red-600">{error}</span>}
      </div>
    </form>
  );
}

/** Legal owner of record and the address official documents are mailed to. */
export function OwnerInfoForm({
  ownerName,
  mailingAddress,
}: {
  ownerName: string;
  mailingAddress: string;
}) {
  const [nextOwner, setNextOwner] = useState(ownerName);
  const [nextAddress, setNextAddress] = useState(mailingAddress);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const dirty =
    nextOwner.trim() !== ownerName || nextAddress.trim() !== mailingAddress;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaved(false);

    startTransition(async () => {
      try {
        await updateOwnerInfo({
          ownerName: nextOwner.trim(),
          mailingAddress: nextAddress.trim(),
        });
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 2200);
      } catch {
        setError("Couldn't save. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className={LABEL}>Property owner of record</span>
        <input
          value={nextOwner}
          onChange={(e) => setNextOwner(e.target.value)}
          placeholder="Legal owner name"
          className={INPUT}
        />
      </label>

      <label className="block">
        <span className={LABEL}>Mailing address</span>
        <textarea
          value={nextAddress}
          onChange={(e) => setNextAddress(e.target.value)}
          rows={2}
          placeholder="Where official documents should be mailed"
          className="w-full resize-none rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40"
        />
        <span className="mt-1 block text-[11.5px] text-ink-3">
          Used when a city or agency document must be physically mailed to you.
        </span>
      </label>

      <div className="flex items-center gap-3 pt-1">
        <button type="submit" disabled={pending || !dirty} className={SUBMIT}>
          {pending ? "Saving…" : "Save property info"}
        </button>
        {saved && (
          <span className="text-[13px] font-medium text-good">Saved ✓</span>
        )}
        {error && <span className="text-[13px] text-red-600">{error}</span>}
      </div>
    </form>
  );
}
