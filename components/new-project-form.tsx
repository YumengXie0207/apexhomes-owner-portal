"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createProject } from "@/app/actions";
import { Icon } from "@/components/icons";

const INPUT =
  "mt-1.5 w-full rounded-xl border border-line bg-bg2 px-3.5 py-2.5 text-[14px] text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";
const LABEL =
  "text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3";

/**
 * Opening a project is the first step of the flow the welcome email finishes:
 * the contract is signed, the client's account exists, and nobody has told
 * them about it yet. So this form collects what the email will need — the
 * address and who the client is — and nothing more.
 */
export function NewProjectForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("CA");
  const [zip, setZip] = useState("");
  const [spec, setSpec] = useState("");
  const [value, setValue] = useState("");
  const [signedAt, setSignedAt] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [estEnd, setEstEnd] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");

  const ready =
    address.trim() !== "" &&
    city.trim() !== "" &&
    zip.trim() !== "" &&
    spec.trim() !== "" &&
    Number(value) > 0 &&
    estEnd !== "" &&
    clientName.trim() !== "" &&
    clientEmail.trim() !== "";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setError("");
    setPending(true);

    try {
      const result = await createProject({
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        zip: zip.trim(),
        spec: spec.trim(),
        contractValue: Number(value),
        contractSignedAt: signedAt,
        estCompletionAt: estEnd,
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
      });
      setOpen(false);
      router.push(`/admin/projects/${result.id}`);
      router.refresh();
    } catch {
      setPending(false);
      setError("Couldn't open the project. Try again.");
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex flex-none items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-[13.5px] font-semibold text-onGold transition hover:bg-gold-bright"
      >
        <Icon.plus className="h-4 w-4" />
        New project
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/30 p-4 py-10 backdrop-blur-sm">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-[560px] rounded-[22px] border border-line bg-bg2 p-7 shadow-goldglow"
      >
        <h2 className="font-display text-[24px] font-medium text-ink">
          Open a project
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
          For a contract that is signed. The client gets an account now but
          hears nothing until you send the welcome email.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className={LABEL}>Street address</span>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={INPUT}
              placeholder="1284 Juniper Way"
              required
            />
          </label>

          <label className="block">
            <span className={LABEL}>City</span>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={INPUT}
              placeholder="San Jose"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={LABEL}>State</span>
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                className={INPUT}
                required
              />
            </label>
            <label className="block">
              <span className={LABEL}>ZIP</span>
              <input
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                className={INPUT}
                placeholder="95125"
                required
              />
            </label>
          </div>

          <label className="block sm:col-span-2">
            <span className={LABEL}>Spec</span>
            <input
              value={spec}
              onChange={(e) => setSpec(e.target.value)}
              className={INPUT}
              placeholder="640 sq ft Detached 1BD/1BA"
              required
            />
          </label>

          <label className="block">
            <span className={LABEL}>Contract value (USD)</span>
            <input
              type="number"
              min={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={INPUT}
              placeholder="284000"
              required
            />
          </label>

          <label className="block">
            <span className={LABEL}>Contract signed</span>
            <input
              type="date"
              value={signedAt}
              onChange={(e) => setSignedAt(e.target.value)}
              className={INPUT}
              required
            />
          </label>

          <label className="block sm:col-span-2">
            <span className={LABEL}>Est. completion</span>
            <input
              type="date"
              value={estEnd}
              onChange={(e) => setEstEnd(e.target.value)}
              className={INPUT}
              required
            />
          </label>

          <label className="block">
            <span className={LABEL}>Client name</span>
            <input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className={INPUT}
              placeholder="Alex Moreno"
              required
            />
          </label>

          <label className="block">
            <span className={LABEL}>Client email</span>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className={INPUT}
              placeholder="alex@example.com"
              required
            />
          </label>
        </div>

        <p className="mt-5 rounded-xl border border-line bg-surface2 px-4 py-3 text-[12.5px] leading-relaxed text-ink-2">
          The standard 16 phases and a main-contract draw schedule are created
          with the project, all upcoming. Documents and tickets start empty.
        </p>

        {error && (
          <p className="mt-4 text-[13px] text-ink-2">{error}</p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-xl border border-line px-4 py-2.5 text-[13.5px] font-medium text-ink-2 transition hover:bg-surface2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!ready || pending}
            className="rounded-xl bg-gold px-4 py-2.5 text-[13.5px] font-semibold text-onGold transition hover:bg-gold-bright disabled:opacity-50"
          >
            {pending ? "Opening…" : "Open project"}
          </button>
        </div>
      </form>
    </div>
  );
}
