"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { Icon } from "@/components/icons";
import { initials } from "@/lib/format";
import { markMessagesRead, sendMessage } from "@/app/actions";

export interface ChatMessage {
  id: string;
  body: string;
  /** True when the signed-in side wrote it — bubble sits on the right. */
  mine: boolean;
  who: string;
  /** "Mar 3, 2025|9:12 AM" — day and time, split on the pipe. */
  at: string;
}

interface ChatProps {
  messages: ChatMessage[];
  header: { name: string; email: string; sub: string };
}

/** Threaded conversation between the customer and their project manager. */
export function Chat({ messages, header }: ChatProps) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scroller.current) {
      scroller.current.scrollTop = scroller.current.scrollHeight;
    }
  }, [messages.length]);

  useEffect(() => {
    markMessagesRead().catch(() => {});
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;

    setError("");
    setDraft("");
    startTransition(async () => {
      try {
        await sendMessage({ body });
        router.refresh();
      } catch {
        setDraft(body);
        setError("Couldn't send that — please try again.");
      }
    });
  }

  // Tracks the last day heading printed, so each date divider appears once.
  let lastDay = "";

  return (
    <div className="mt-6 flex max-h-[74vh] flex-col overflow-hidden rounded-[22px] border border-line bg-surface">
      <div className="flex items-center gap-3.5 border-b border-line bg-bg2 px-6 py-4">
        <span className="grid h-[46px] w-[46px] place-items-center rounded-full border border-lineStrong bg-surface3 font-semibold text-gold-bright">
          {initials(header.name)}
        </span>
        <div>
          <strong className="flex items-center gap-2 text-[15px] font-semibold">
            {header.name}{" "}
            <span className="h-2 w-2 rounded-full bg-good shadow-[0_0_0_3px_rgba(127,179,122,0.13)]" />
          </strong>
          <small className="text-[12.5px] text-ink-2">
            {header.sub} · <b className="text-gold">{header.email}</b>
          </small>
        </div>
      </div>

      <div
        ref={scroller}
        className="flex flex-1 flex-col gap-y-4 overflow-y-auto px-6 py-6"
        style={{
          background:
            "radial-gradient(500px 300px at 100% 0%, rgba(130,162,76,.04), transparent 60%)",
        }}
      >
        {messages.map((message) => {
          const [day, time = ""] = message.at.split("|");
          const showDay = day !== lastDay;
          lastDay = day;

          return (
            <div key={message.id}>
              {showDay && (
                <div className="my-2 text-center text-[11px] uppercase tracking-[0.12em] text-ink-3">
                  <span className="rounded-full border border-line bg-surface2 px-3.5 py-1">
                    {day}
                  </span>
                </div>
              )}
              <div
                className={`flex max-w-[78%] gap-3 ${
                  message.mine ? "ml-auto flex-row-reverse" : ""
                }`}
              >
                <span
                  className={`grid h-[34px] w-[34px] flex-none place-items-center rounded-full border border-line text-xs font-semibold ${
                    message.mine
                      ? "bg-gold/15 text-gold-bright"
                      : "bg-surface3 text-gold-bright"
                  }`}
                >
                  {initials(message.who)}
                </span>
                <div>
                  <div
                    className={`mb-1 flex items-center gap-2 text-[11.5px] text-ink-3 ${
                      message.mine ? "justify-end" : ""
                    }`}
                  >
                    <b className="font-semibold text-ink-2">{message.who}</b> ·{" "}
                    {time}
                  </div>
                  <div
                    className={`px-4 py-3 text-sm leading-relaxed ${
                      message.mine
                        ? "rounded-[16px_4px_16px_16px] border border-gold/20 bg-gradient-to-br from-gold/[0.18] to-gold/[0.08]"
                        : "rounded-[4px_16px_16px_16px] border border-line bg-surface2"
                    }`}
                  >
                    {message.body}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="border-t border-line bg-red-500/10 px-5 py-2 text-[12.5px] text-red-600">
          {error}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="flex items-center gap-3 border-t border-line bg-bg2 px-4 py-4"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message…"
          className="flex-1 rounded-full border border-line bg-surface px-5 py-3 text-sm outline-none transition focus:border-gold/30"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={pending || !draft.trim()}
          className="grid h-[46px] w-[46px] flex-none place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold-deep text-onGold shadow-goldglow transition hover:scale-105 disabled:opacity-50"
        >
          <Icon.send className="h-[19px] w-[19px]" />
        </button>
      </form>
    </div>
  );
}
