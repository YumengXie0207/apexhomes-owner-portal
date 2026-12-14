"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Icon } from "@/components/icons";
import { sendMilestoneEmail } from "@/app/actions";
import {
  fillEmail,
  remainingTokens,
  type EmailBlank,
  type EmailContext,
} from "@/lib/milestone-emails";

export function MilestoneEmailForm({
  milestoneId,
  to,
  subject: initialSubject,
  body: initialBody,
  blanks,
  context,
  attachments,
  sentAt,
  sentBy,
}: {
  milestoneId: string;
  to: string;
  subject: string;
  body: string;
  blanks: EmailBlank[];
  context: EmailContext;
  attachments: string[];
  sentAt?: string;
  sentBy?: string;
}) {
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [values, setValues] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(Boolean(sentAt));
  const router = useRouter();

  const filledSubject = fillEmail(subject, context, values);
  const filledBody = fillEmail(body, context, values);
  // Anything still in braces after filling is a blank nobody answered. The
  // send is held rather than letting "{{city_invoice_number}}" reach a client.
  const missing = useMemo(
    () => remainingTokens(`${filledSubject}\n${filledBody}`),
    [filledSubject, filledBody],
  );
  const brackets = /\[[^\]]{12,}\]/.test(filledBody);

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-4">
        <div className="card">
          <h3 className="font-display text-[15px] font-medium">Fill in</h3>

          <label className="mt-3 block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-ink-3">
              To
            </span>
            <div className="mt-1 rounded-lg border border-line bg-surface2 px-3 py-2 text-[13px] text-ink-2">
              {to}
            </div>
          </label>

          <label className="mt-3 block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-ink-3">
              Subject
            </span>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] outline-none focus:border-gold/40"
            />
          </label>

          {blanks.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-ink-3">
              Nothing to fill in — the project already answers everything this
              template asks for.
            </p>
          ) : (
            blanks.map((blank) => (
              <label key={blank.token} className="mt-3 block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-ink-3">
                  {blank.label}
                </span>
                {blank.multiline ? (
                  <textarea
                    rows={3}
                    value={values[blank.token] ?? ""}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [blank.token]: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] outline-none focus:border-gold/40"
                  />
                ) : (
                  <input
                    value={values[blank.token] ?? ""}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [blank.token]: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] outline-none focus:border-gold/40"
                  />
                )}
                {blank.hint && (
                  <span className="mt-1 block text-[11.5px] text-ink-3">
                    {blank.hint}
                  </span>
                )}
              </label>
            ))
          )}
        </div>

        <div className="card">
          <h3 className="font-display text-[15px] font-medium">
            Attached to this milestone
          </h3>
          {attachments.length === 0 ? (
            <p className="mt-2 text-[12.5px] text-ink-3">
              Nothing attached yet. Invoices, inspection records and photos are
              attached on the project page, under this milestone.
            </p>
          ) : (
            <ul className="mt-2.5 space-y-1.5">
              {attachments.map((name) => (
                <li
                  key={name}
                  className="flex items-center gap-2 rounded-lg border border-line bg-surface2 px-3 py-2 text-[12.5px] text-ink-2"
                >
                  <Icon.doc className="h-4 w-4 flex-none text-gold" />
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-[15px] font-medium">The email</h3>
            <span className="text-[11.5px] text-ink-3">
              Edit freely — this is a draft
            </span>
          </div>
          <div className="mt-3 rounded-lg border border-line bg-surface2 px-3 py-2 text-[13px] font-medium text-ink">
            {filledSubject}
          </div>
          <textarea
            rows={22}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2.5 font-sans text-[13px] leading-relaxed outline-none focus:border-gold/40"
          />
          {/* Open by default: the box above is the draft with its
              blanks still in it, and the blanks are filled from the panel on
              the left, so this is the only place the finished email appears. */}
          <details open className="mt-2">
            <summary className="cursor-pointer text-[12px] text-ink-3">
              Preview as the client will read it
            </summary>
            <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-line bg-surface2 px-3 py-2.5 text-[12.5px] leading-relaxed text-ink-2">
              {filledBody}
            </pre>
          </details>
        </div>

        {missing.length > 0 && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/[0.06] px-4 py-3 text-[12.5px] text-red-600">
            Still unfilled: {missing.join(", ")}. The client would receive these
            as-is.
          </div>
        )}

        {brackets && missing.length === 0 && (
          <div className="rounded-xl border border-gold/30 bg-gold/[0.07] px-4 py-3 text-[12.5px] text-gold-deep">
            This draft still has the template&rsquo;s bracketed passages in it —
            the rainy-season note, the material-selection wording. Keep the one
            that applies and delete the rest.
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            disabled={pending || missing.length > 0}
            onClick={() =>
              startTransition(async () => {
                try {
                  await sendMilestoneEmail({ milestoneId });
                  setSent(true);
                } finally {
                  router.refresh();
                }
              })
            }
            className="rounded-lg bg-gradient-to-br from-gold-bright to-gold-deep px-4 py-2.5 text-[13px] font-bold text-onGold transition disabled:opacity-50"
          >
            {pending ? "Sending…" : sent ? "Send again" : "Send to client"}
          </button>
          {sent && (
            <span className="text-[12.5px] text-good">
              {sentAt
                ? `Already sent by ${sentBy}`
                : "Recorded as sent"}
            </span>
          )}
        </div>

        <p className="text-[11.5px] text-ink-3">
          This prototype does not deliver mail. Sending records that the email
          went out so the project page stops asking.
        </p>
      </div>
    </div>
  );
}
