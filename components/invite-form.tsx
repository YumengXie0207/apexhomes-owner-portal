"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { sendPortalInvite } from "@/app/actions";
import {
  CALL_DURATION,
  MAX_SLOTS,
  MIN_SLOTS,
  PORTAL_AREAS,
  PORTAL_URL,
  SENDER,
  renderHtml,
  subjectFor,
} from "@/lib/invite";

const INPUT =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm outline-none transition focus:border-gold/40";
const LABEL =
  "mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-3";

/** Readable, unambiguous: no l/1/O/0, and grouped so it can be read aloud. */
function generatePassword(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const pick = (n: number) =>
    Array.from(
      { length: n },
      () => alphabet[Math.floor(Math.random() * alphabet.length)],
    ).join("");
  return `${pick(4)}-${pick(4)}-${pick(4)}`;
}

export function InviteForm({
  projectId,
  clientName,
  address,
  defaults,
  alreadySent,
}: {
  projectId: string;
  clientName: string;
  address: string;
  defaults: {
    loginEmail: string;
    coordinatorName: string;
    coordinatorEmail: string;
  };
  alreadySent: boolean;
}) {
  // Preset: it has to carry both jobs of the email every time, so it is not
  // something to re-decide per send.
  const subject = subjectFor(address);
  const [loginEmail, setLoginEmail] = useState(defaults.loginEmail);
  const [loginPassword, setLoginPassword] = useState(generatePassword);
  const [coordinatorName, setCoordinatorName] = useState(
    defaults.coordinatorName,
  );
  const [coordinatorEmail, setCoordinatorEmail] = useState(
    defaults.coordinatorEmail,
  );
  const [slots, setSlots] = useState<string[]>(["", "", ""]);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const filledSlots = slots.filter((s) => s.trim());
  const ready =
    loginEmail.trim() !== "" &&
    loginPassword.trim() !== "" &&
    coordinatorName.trim() !== "" &&
    coordinatorEmail.trim() !== "" &&
    filledSlots.length >= MIN_SLOTS;

  const preview = useMemo(
    () =>
      renderHtml({
        clientName,
        address,
        loginEmail: loginEmail || "—",
        loginPassword: loginPassword || "—",
        coordinatorName: coordinatorName || "—",
        coordinatorEmail: coordinatorEmail || "—",
        slots: filledSlots.length
          ? filledSlots
          : ["(add at least three times)"],
      }),
    [
      clientName,
      address,
      loginEmail,
      loginPassword,
      coordinatorName,
      coordinatorEmail,
      filledSlots.join("|"),
    ],
  );

  function setSlot(i: number, value: string) {
    setSlots((prev) => prev.map((s, j) => (j === i ? value : s)));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setError("");

    startTransition(async () => {
      try {
        await sendPortalInvite({
          projectId,
          subject: subject.trim(),
          loginEmail: loginEmail.trim(),
          loginPassword: loginPassword.trim(),
          coordinatorName: coordinatorName.trim(),
          coordinatorEmail: coordinatorEmail.trim(),
          slots: filledSlots,
        });
        router.push(`/admin/projects/${projectId}`);
        router.refresh();
      } catch {
        setError("Couldn't send that. Please try again.");
        setConfirming(false);
      }
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.05fr] lg:items-start"
    >
      <div className="flex flex-col gap-5">
        {alreadySent && (
          <p className="rounded-xl border border-gold/30 bg-gold/[0.07] px-4 py-3 text-[13px] text-gold-deep">
            This client has already been sent their welcome email. Sending again
            replaces the record and re-delivers the message.
          </p>
        )}

        <section className="rounded-[22px] border border-line bg-surface p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Message
          </div>

          <div className="mt-3.5 rounded-xl border border-line bg-surface2 px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">
              Subject
            </div>
            <div className="mt-1 text-[13.5px] text-ink">{subject}</div>
            <div className="mt-2 text-[12px] text-ink-3">
              Preset, built from the address — it has to carry both jobs of this
              email every time.
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-surface2 px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">
              From
            </div>
            <div className="mt-1 text-[13.5px] text-ink">
              {SENDER.name} &lt;{SENDER.email}&gt;
            </div>
            <div className="mt-2 text-[12px] text-ink-3">
              Replies go to your address below, not to this mailbox.
            </div>
          </div>
        </section>

        <section className="rounded-[22px] border border-line bg-surface p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Portal sign-in
          </div>

          <label className="mt-3.5 block">
            <span className={LABEL}>Client&apos;s email</span>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className={INPUT}
              required
            />
          </label>

          <label className="mt-4 block">
            <span className={LABEL}>Temporary password</span>
            <div className="flex gap-2">
              <input
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className={`${INPUT} font-mono`}
                required
              />
              <button
                type="button"
                onClick={() => setLoginPassword(generatePassword())}
                className="flex-none rounded-xl border border-line bg-surface2 px-4 text-[13px] font-medium text-ink-2 transition hover:border-gold/30 hover:text-ink"
              >
                New
              </button>
            </div>
            <span className="mt-1.5 block text-[12px] text-ink-3">
              The email asks them to change it on first sign-in.
            </span>
          </label>
        </section>

        <section className="rounded-[22px] border border-line bg-surface p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Coordinator
          </div>
          <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={LABEL}>Name</span>
              <input
                value={coordinatorName}
                onChange={(e) => setCoordinatorName(e.target.value)}
                className={INPUT}
                required
              />
            </label>
            <label className="block">
              <span className={LABEL}>Email</span>
              <input
                type="email"
                value={coordinatorEmail}
                onChange={(e) => setCoordinatorEmail(e.target.value)}
                className={INPUT}
                required
              />
            </label>
          </div>
        </section>

        <section className="rounded-[22px] border border-line bg-surface p-6">
          <div className="flex items-baseline justify-between">
            <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
              Design call times
            </div>
            <span className="text-[12px] text-ink-3">
              {filledSlots.length}/{MIN_SLOTS} minimum
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] text-ink-3">
            {MIN_SLOTS}–{MAX_SLOTS} options, written how the client should read
            them. The call runs {CALL_DURATION}.
          </p>

          <div className="mt-3.5 flex flex-col gap-2">
            {slots.map((slot, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={slot}
                  onChange={(e) => setSlot(i, e.target.value)}
                  placeholder="Tue 16 Dec, 10:00 AM PT"
                  className={INPUT}
                />
                {slots.length > MIN_SLOTS && (
                  <button
                    type="button"
                    onClick={() =>
                      setSlots((prev) => prev.filter((_, j) => j !== i))
                    }
                    className="flex-none rounded-xl border border-line bg-surface2 px-3 text-ink-3 transition hover:border-red-500/30 hover:text-red-600"
                  >
                    <Icon.trash className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {slots.length < MAX_SLOTS && (
            <button
              type="button"
              onClick={() => setSlots((prev) => [...prev, ""])}
              className="mt-2.5 inline-flex items-center gap-2 rounded-xl border border-dashed border-lineStrong bg-surface2 px-4 py-2.5 text-[13px] font-medium text-ink-2 transition hover:border-gold/40 hover:text-ink"
            >
              <Icon.plus className="h-4 w-4" />
              Add a time
            </button>
          )}
        </section>

        <section className="rounded-[22px] border border-line bg-surface2 p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Preset — not editable
          </div>
          <p className="mt-2 text-[13px] text-ink-2">
            The subject, the opening, and the tour of the portal below are the
            same for every client — written as an orientation, not a to-do list,
            since most of these areas are still empty this early.
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {PORTAL_AREAS.map((area) => (
              <li key={area.name} className="flex gap-2.5">
                <Icon.check className="mt-0.5 h-4 w-4 flex-none text-gold" />
                <span className="text-[13px] text-ink-2">
                  <b className="font-semibold text-ink">{area.name}</b> —{" "}
                  {area.body}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-[13px] text-red-700">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!ready || pending}
            className="rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep px-6 py-3 text-sm font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {pending
              ? "Sending…"
              : confirming
                ? `Confirm — send to ${loginEmail}`
                : "Send welcome email"}
          </button>
          {confirming && !pending && (
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="text-[13px] font-medium text-ink-2 transition hover:text-ink"
            >
              Cancel
            </button>
          )}
          {!ready && (
            <span className="text-[12.5px] text-ink-3">
              Fill every field and at least {MIN_SLOTS} call times.
            </span>
          )}
        </div>
      </div>

      <div className="lg:sticky lg:top-6">
        <div className="mb-2.5 flex items-baseline justify-between">
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Exactly what they receive
          </div>
          <a
            href={PORTAL_URL}
            target="_blank"
            rel="noreferrer"
            className="text-[12px] font-medium text-gold-deep"
          >
            Portal ↗
          </a>
        </div>
        <div className="overflow-hidden rounded-[18px] border border-line bg-surface">
          <div className="border-b border-line bg-surface2 px-4 py-2.5 text-[12.5px] text-ink-2">
            <b className="font-semibold text-ink">{subject || "(no subject)"}</b>
            <div className="mt-0.5 text-[11.5px] text-ink-3">
              to {loginEmail || "—"}
            </div>
          </div>
          <iframe
            title="Welcome email preview"
            srcDoc={preview}
            sandbox=""
            className="h-[760px] w-full border-0 bg-[#F3F5EC]"
          />
        </div>
      </div>
    </form>
  );
}
