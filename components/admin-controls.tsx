"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Icon } from "@/components/icons";
import {
  fileToAttachment,
  formatBytes,
  isImageFile,
  pastedName,
  type Attachment,
} from "@/lib/client-files";
import {
  addDocument,
  addMilestone,
  addMilestoneTask,
  attachMilestoneDoc,
  createMilestoneTrack,
  removeMilestone,
  removeMilestoneDraw,
  removeMilestoneTask,
  removeMilestoneTrack,
  setMilestoneDraw,
  removeMilestoneDoc,
  setMilestoneDate,
  setMilestoneNote,
  setMilestoneStatus,
  setMilestoneTask,
  setPaymentDueDate,
  setPaymentStatus,
} from "@/app/actions";
import type {
  DocCategory,
  DocStatus,
  MilestoneStatus,
  PaymentStatus,
} from "@/lib/types";

const MILESTONE_OPTIONS: MilestoneStatus[] = [
  "UPCOMING",
  "IN_PROGRESS",
  "COMPLETED",
  "BLOCKED",
];

const PAYMENT_OPTIONS: PaymentStatus[] = ["UPCOMING", "PENDING_APPROVAL", "PAID"];

const LABELS: Record<string, string> = {
  UPCOMING: "Upcoming",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  BLOCKED: "Blocked",
  PENDING_APPROVAL: "Pending Approval",
  PAID: "Paid",
};

function StatusSelect({
  value,
  options,
  onChange,
  busy,
}: {
  value: string;
  options: readonly string[];
  onChange: (next: string) => void;
  busy: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        disabled={busy}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none rounded-lg border border-line bg-surface2 py-2 pl-3 pr-8 text-[13px] font-medium text-ink outline-none transition hover:border-gold/30 focus:border-gold/40 disabled:opacity-50"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-surface">
            {LABELS[option]}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3">
        ▾
      </span>
    </div>
  );
}

/**
 * Every date in this project is typed, never derived. Delivery dates are not
 * ours to predict, and a draw is invoiced after the stage lands — so an empty
 * box means "not known yet", which is a true thing to show, and a guessed date
 * would not be.
 */
function DateInput({
  value,
  label,
  onChange,
}: {
  value?: string;
  label: string;
  onChange: (next: string | undefined) => Promise<void>;
}) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <input
      type="date"
      aria-label={label}
      title={label}
      value={value ?? ""}
      disabled={busy}
      onChange={(e) => {
        const next = e.target.value || undefined;
        startTransition(async () => {
          try {
            await onChange(next);
          } finally {
            router.refresh();
          }
        });
      }}
      className={`rounded-lg border bg-surface2 px-2.5 py-2 text-[13px] text-ink outline-none transition focus:border-gold/40 disabled:opacity-50 ${
        value ? "border-line" : "border-dashed border-lineStrong text-ink-3"
      }`}
    />
  );
}

/**
 * Both dates, always both. The forecast is what the team told the client; the
 * actual is what happened. Keeping them side by side is the only way anyone
 * sees the gap, and the gap is the thing worth knowing.
 */
export function MilestoneDates({
  id,
  estDate,
  date,
  running = false,
}: {
  id: string;
  estDate?: string;
  date?: string;
  /** Started but not finished: the second box holds the start, not the end. */
  running?: boolean;
}) {
  const actualLabel = running ? "Started" : "Actual";
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <label className="flex items-center gap-2 text-[11.5px] uppercase tracking-[0.1em] text-ink-3">
        Expected
        <DateInput
          value={estDate}
          label="Expected completion date"
          onChange={(next) =>
            setMilestoneDate({ milestoneId: id, field: "estDate", value: next })
          }
        />
      </label>
      <label className="flex items-center gap-2 text-[11.5px] uppercase tracking-[0.1em] text-ink-3">
        {actualLabel}
        <DateInput
          value={date}
          label={running ? "Date work started" : "Actual completion date"}
          onChange={(next) =>
            setMilestoneDate({ milestoneId: id, field: "date", value: next })
          }
        />
      </label>
    </div>
  );
}

/** One work item of the contract, ticked off as it is done. */
export function MilestoneTask({
  id,
  task,
  done,
}: {
  id: string;
  task: string;
  done: boolean;
}) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[12.5px] transition ${
        done
          ? "border-gold/30 bg-gold/[0.08] text-gold-deep"
          : "border-line bg-surface text-ink-2 hover:border-gold/30"
      } ${busy ? "opacity-50" : ""}`}
    >
      <input
        type="checkbox"
        checked={done}
        disabled={busy}
        onChange={(e) => {
          const next = e.target.checked;
          startTransition(async () => {
            try {
              await setMilestoneTask({ milestoneId: id, task, done: next });
            } finally {
              router.refresh();
            }
          });
        }}
        className="h-3.5 w-3.5 accent-[#4C6A2A]"
      />
      {task}
    </label>
  );
}

/** The one line the client reads under the milestone. */
export function MilestoneNote({ id, note }: { id: string; note?: string }) {
  const [value, setValue] = useState(note ?? "");
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  const save = () => {
    if (value === (note ?? "")) return;
    startTransition(async () => {
      try {
        await setMilestoneNote({ milestoneId: id, note: value });
      } finally {
        router.refresh();
      }
    });
  };

  return (
    <input
      value={value}
      disabled={busy}
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      placeholder="Progress note shown to the client — optional"
      className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink outline-none transition focus:border-gold/40 disabled:opacity-50"
    />
  );
}

export function PaymentDueDate({ id, dueDate }: { id: string; dueDate?: string }) {
  return (
    <DateInput
      value={dueDate}
      label="Due date — set this when you invoice the draw"
      onChange={(next) => setPaymentDueDate({ paymentId: id, dueDate: next })}
    />
  );
}

export function MilestoneControl({
  id,
  status,
}: {
  id: string;
  status: MilestoneStatus;
}) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <StatusSelect
      value={status}
      options={MILESTONE_OPTIONS}
      busy={busy}
      onChange={(next) =>
        startTransition(async () => {
          try {
            await setMilestoneStatus({
              milestoneId: id,
              status: next as MilestoneStatus,
            });
          } finally {
            router.refresh();
          }
        })
      }
    />
  );
}

export function PaymentControl({
  id,
  status,
}: {
  id: string;
  status: PaymentStatus;
}) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <StatusSelect
      value={status}
      options={PAYMENT_OPTIONS}
      busy={busy}
      onChange={(next) =>
        startTransition(async () => {
          try {
            await setPaymentStatus({
              paymentId: id,
              status: next as PaymentStatus,
            });
          } finally {
            router.refresh();
          }
        })
      }
    />
  );
}

/**
 * Files filed against one milestone — the contract for it, the invoice staff
 * raise at it, the inspection record, the site photos the email references.
 * They all belong to the same moment in the build, so they are attached in the
 * same place that moment is managed rather than in a separate documents list
 * where the connection has to be remembered.
 */
export function MilestoneAttach({
  projectId,
  order,
}: {
  projectId: string;
  order: number;
}) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<Attachment | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<DocCategory>("BILLING");
  const [status, setStatus] = useState<DocStatus>("AVAILABLE");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const photoInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  /**
   * Photos go straight in. A site photo needs no name, no category and no
   * status — it is a picture of the build, and making someone type a title
   * for each of fifteen framing shots is how photos stop getting uploaded.
   */
  const uploadPhotos = useCallback(
    async (picked: File[]) => {
      const images = picked.filter(isImageFile);
      if (!images.length) return;
      setError("");
      setBusy(true);
      try {
        for (const raw of images) {
          const attachment = await fileToAttachment(raw);
          await attachMilestoneDoc({
            projectId,
            milestoneOrder: order,
            name: attachment.name,
            category: "PHOTOS",
            status: "AVAILABLE",
            url: attachment.url,
            mime: attachment.mime,
            size: attachment.size,
          });
        }
        router.refresh();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Couldn't read that.");
      } finally {
        setBusy(false);
      }
    },
    [projectId, order, router],
  );

  function onPhotos(event: ChangeEvent<HTMLInputElement>) {
    const picked = [...(event.target.files ?? [])];
    event.target.value = "";
    void uploadPhotos(picked);
  }

  /**
   * An inspection photo is usually already on the clipboard — cropped out of
   * a report, grabbed off a phone screen, snipped from the City's portal.
   * Making someone save it to disk first so they can pick it back off disk is
   * the kind of step that ends with the photo never being attached.
   *
   * The listener is on the window rather than the box, because a paste with a
   * non-editable element focused does not reliably reach that element. It is
   * only live while this particular box holds focus, so two milestones open at
   * once cannot both claim the same paste.
   */
  useEffect(() => {
    if (!focused) return;
    const onPaste = (event: ClipboardEvent) => {
      const files = [...(event.clipboardData?.files ?? [])].filter(isImageFile);
      if (!files.length) return;
      event.preventDefault();
      void uploadPhotos(
        files.map((file) => new File([file], pastedName(file), { type: file.type })),
      );
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [focused, uploadPhotos]);

  /** Paperwork keeps the form: an invoice wants a title the client can read. */
  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    setError("");
    setBusy(true);
    try {
      const attachment = await fileToAttachment(picked);
      setFile(attachment);
      if (!name.trim()) setName(attachment.name.replace(/\.[^.]+$/, ""));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn't read that.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setError("");
    startTransition(async () => {
      try {
        await attachMilestoneDoc({
          projectId,
          milestoneOrder: order,
          name: name.trim(),
          category,
          status,
          url: file?.url,
          mime: file?.mime,
          size: file?.size,
        });
        setName("");
        setFile(null);
        setOpen(false);
        router.refresh();
      } catch {
        setError("Couldn't attach that. Try again.");
      }
    });
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={photoInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={onPhotos}
        />
        <button
          onClick={() => photoInput.current?.click()}
          disabled={busy}
          className="flex items-center gap-1.5 rounded-lg border border-dashed border-lineStrong px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:border-gold/40 hover:text-gold-bright disabled:opacity-60"
        >
          <Icon.photo className="h-3.5 w-3.5" />
          {busy ? "Uploading…" : "Add photos"}
        </button>

        {/*
          The paste target is its own box rather than the button above,
          because clicking that button opens the file picker and a picker
          takes the focus a paste needs. Click here instead and the box keeps
          focus, so one click and ⌘V puts a screenshot on the milestone.
        */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Paste a photo here"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void uploadPhotos([...event.dataTransfer.files]);
          }}
          className={`flex cursor-text items-center gap-1.5 rounded-lg border border-dashed px-2.5 py-1.5 text-[12.5px] font-medium outline-none transition ${
            dragging || focused
              ? "border-gold/60 bg-gold/[0.08] text-gold-deep"
              : "border-lineStrong text-ink-3 hover:border-gold/40"
          }`}
        >
          <Icon.plus className="h-3.5 w-3.5" />
          {dragging
            ? "Drop to upload"
            : focused
              ? "Ready — press ⌘V"
              : "Click here, then paste"}
        </div>
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 rounded-lg border border-dashed border-lineStrong px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:border-gold/40 hover:text-gold-bright"
        >
          <Icon.plus className="h-3.5 w-3.5" /> Attach file
        </button>
        {error && (
          <span className="w-full text-[12px] text-red-600">{error}</span>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full space-y-2 rounded-lg border border-line bg-surface p-2.5"
    >
      <input
        ref={fileInput}
        type="file"
        hidden
        onChange={onFile}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={busy}
          className="flex items-center gap-1.5 rounded-md border border-line bg-surface2 px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:border-gold/40 disabled:opacity-60"
        >
          <Icon.folder className="h-3.5 w-3.5" />
          {busy ? "Reading…" : file ? "Replace file" : "Choose file"}
        </button>
        {file ? (
          <span className="text-[12px] text-ink-2">
            {file.name} · {formatBytes(file.size)}
          </span>
        ) : (
          <span className="text-[12px] text-ink-3">
            Optional — a row with no file stands for paperwork held elsewhere.
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Shown to the client, e.g. Draw 6 Invoice"
          className="min-w-[160px] flex-1 rounded-md border border-line bg-surface2 px-2.5 py-1.5 text-[12.5px] outline-none focus:border-gold/40"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as DocCategory)}
          className="rounded-md border border-line bg-surface2 px-2 py-1.5 text-[12.5px] outline-none"
        >
          <option value="BILLING">Invoice / receipt</option>
          <option value="AGREEMENTS">Contract / change order</option>
          <option value="PERMITS">Permit / inspection</option>
          <option value="DESIGN">Design</option>
          <option value="PHOTOS">Site photo</option>
          <option value="OWNER">From the owner</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as DocStatus)}
          className="rounded-md border border-line bg-surface2 px-2 py-1.5 text-[12.5px] outline-none"
        >
          <option value="AVAILABLE">Available</option>
          <option value="PENDING">Pending</option>
          <option value="SIGNED">Signed</option>
        </select>
        <button
          type="submit"
          disabled={pending || busy}
          className="rounded-md bg-gradient-to-br from-gold-bright to-gold-deep px-3 py-1.5 text-[12.5px] font-bold text-onGold disabled:opacity-60"
        >
          {pending ? "Attaching…" : "Attach"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setFile(null);
            setError("");
          }}
          className="rounded-md border border-line px-2.5 py-1.5 text-[12.5px] text-ink-2"
        >
          Cancel
        </button>
      </div>
      {error && <span className="block text-[12px] text-red-600">{error}</span>}
    </form>
  );
}

/** Takes an attachment back off a milestone, file and all. */
export function RemoveAttachment({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <button
      title="Remove"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await removeMilestoneDoc({ docId: id });
          router.refresh();
        })
      }
      className="grid h-7 w-7 flex-none place-items-center rounded-md border border-line text-ink-3 transition hover:border-red-500/40 hover:text-red-600 disabled:opacity-50"
    >
      <Icon.trash className="h-3.5 w-3.5" />
    </button>
  );
}

/** Collapsed "Add document" button that expands into an inline row form. */
export function AddDocForm({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [milestone, setMilestone] = useState("");
  const [status, setStatus] = useState<DocStatus>("AVAILABLE");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setError("");

    startTransition(async () => {
      try {
        await addDocument({
          projectId,
          name: name.trim(),
          milestone: milestone.trim() || undefined,
          status,
        });
        setName("");
        setMilestone("");
        setStatus("AVAILABLE");
        setOpen(false);
        router.refresh();
      } catch {
        setError("Couldn't add the document. Try again.");
      }
    });
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-line bg-surface2 px-3.5 py-2 text-[13px] font-medium text-ink-2 transition hover:border-gold/30 hover:text-gold-bright"
      >
        <Icon.plus className="h-4 w-4" /> Add document
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface2 p-2.5"
    >
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Document name"
        className="min-w-[180px] flex-1 rounded-md border border-line bg-surface px-3 py-1.5 text-[13px] outline-none focus:border-gold/40"
      />
      <input
        value={milestone}
        onChange={(e) => setMilestone(e.target.value)}
        placeholder="Phase (e.g. 8th)"
        className="w-28 rounded-md border border-line bg-surface px-3 py-1.5 text-[13px] outline-none focus:border-gold/40"
      />
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as DocStatus)}
        className="rounded-md border border-line bg-surface px-2 py-1.5 text-[13px] outline-none"
      >
        <option value="AVAILABLE">Available</option>
        <option value="PENDING">Pending</option>
        <option value="SIGNED">Signed</option>
      </select>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-gradient-to-br from-gold-bright to-gold-deep px-3.5 py-1.5 text-[13px] font-bold text-onGold disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-2"
      >
        Cancel
      </button>
      {error && (
        <span className="w-full text-[12.5px] text-red-600">{error}</span>
      )}
    </form>
  );
}

/* ------------------------------------------------------------- scopes */

const INLINE_INPUT =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none transition focus:border-gold/40";

const INLINE_PRIMARY =
  "rounded-lg bg-gold px-3 py-2 text-[12.5px] font-medium text-onGold transition hover:bg-gold-bright disabled:opacity-50";

const INLINE_GHOST =
  "rounded-lg border border-line px-3 py-2 text-[12.5px] font-medium text-ink-2 transition hover:border-gold/30";

const DASHED_BUTTON =
  "flex items-center gap-1.5 rounded-lg border border-dashed border-lineStrong px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:border-gold/40 hover:text-gold-bright";

const INLINE_LABEL =
  "block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-3";

/**
 * One more milestone on an existing track.
 *
 * The contract's nine are fixed, but they are not the whole of what a PM has
 * to track — a build can acquire a step the contract never named, and the
 * alternative to this button is a milestone kept in someone's head.
 *
 * It asks for everything a contract milestone already carries: the status, the
 * two dates the delivery tracking is calculated from, the work inside it, and
 * the draw it releases. A milestone created with only a name is a milestone
 * someone has to come back and finish, and the half-filled one is what gets
 * shown to a client.
 */
export function AddMilestone({
  projectId,
  trackId,
}: {
  projectId: string;
  trackId: string;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<MilestoneStatus>("UPCOMING");
  const [estDate, setEstDate] = useState("");
  const [date, setDate] = useState("");
  const [tasks, setTasks] = useState("");
  const [amount, setAmount] = useState("");
  const [percent, setPercent] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function reset() {
    setName("");
    setDescription("");
    setStatus("UPCOMING");
    setEstDate("");
    setDate("");
    setTasks("");
    setAmount("");
    setPercent("");
    setDueDate("");
    setOpen(false);
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className={DASHED_BUTTON}>
        <Icon.plus className="h-3.5 w-3.5" /> Add milestone
      </button>
    );
  }

  const money = Number(amount.replace(/[^0-9.]/g, ""));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) return;
        startTransition(async () => {
          await addMilestone({
            projectId,
            trackId,
            name: name.trim(),
            description: description.trim() || undefined,
            status,
            estDate: estDate || undefined,
            date: date || undefined,
            tasks: tasks
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean),
            draw:
              money > 0
                ? {
                    amount: money,
                    percent: Number(percent) || 0,
                    dueDate: dueDate || undefined,
                  }
                : undefined,
          });
          reset();
          router.refresh();
        });
      }}
      className="space-y-3 rounded-xl border border-line bg-surface p-3.5"
    >
      <div>
        <label className={INLINE_LABEL}>Milestone name</label>
        <input
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="What closes this stage"
          className={`mt-1 ${INLINE_INPUT}`}
        />
      </div>

      <div>
        <label className={INLINE_LABEL}>What it covers</label>
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="One line the client reads"
          className={`mt-1 ${INLINE_INPUT}`}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <div>
          <label className={INLINE_LABEL}>Status</label>
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as MilestoneStatus)
            }
            className={`mt-1 cursor-pointer ${INLINE_INPUT}`}
          >
            {MILESTONE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {LABELS[option]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={INLINE_LABEL}>Expected</label>
          <input
            type="date"
            value={estDate}
            onChange={(event) => setEstDate(event.target.value)}
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
        <div>
          <label className={INLINE_LABEL}>
            {status === "IN_PROGRESS" ? "Started" : "Actual"}
          </label>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
      </div>

      <div>
        <label className={INLINE_LABEL}>Work inside it — one per line</label>
        <textarea
          value={tasks}
          onChange={(event) => setTasks(event.target.value)}
          rows={3}
          placeholder={"Title report ordered\nHOA documents filed"}
          className={`mt-1 resize-y ${INLINE_INPUT}`}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <div>
          <label className={INLINE_LABEL}>Draw amount</label>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="None"
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
        <div>
          <label className={INLINE_LABEL}>Percent</label>
          <input
            inputMode="decimal"
            value={percent}
            onChange={(event) => setPercent(event.target.value)}
            placeholder="Fixed fee"
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
        <div>
          <label className={INLINE_LABEL}>Due date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending || !name.trim()}
          className={INLINE_PRIMARY}
        >
          {pending ? "Adding…" : "Add milestone"}
        </button>
        <button type="button" onClick={reset} className={INLINE_GHOST}>
          Cancel
        </button>
      </div>
      <p className="text-[11.5px] text-ink-3">
        Everything here can be changed on the card afterwards. Leave the draw
        blank for a stage that releases no money.
      </p>
    </form>
  );
}

/**
 * The work inside a milestone.
 *
 * The contract's lines arrive with the project and stay — they are quoted to
 * the client word for word, so they are not ours to delete. Anything typed
 * here is marked as added and can be taken back out.
 */
export function MilestoneTaskEditor({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg border border-dashed border-lineStrong px-2 py-1 text-[11.5px] font-medium text-ink-3 transition hover:border-gold/40 hover:text-gold-bright"
      >
        + Work item
      </button>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) return;
        startTransition(async () => {
          await addMilestoneTask({ milestoneId: id, name: name.trim() });
          setName("");
          setOpen(false);
          router.refresh();
        });
      }}
      className="flex w-full items-center gap-1.5"
    >
      <input
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="What has to happen"
        className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12.5px] outline-none focus:border-gold/40"
      />
      <button
        type="submit"
        disabled={pending || !name.trim()}
        className="rounded-lg bg-gold px-2.5 py-1.5 text-[11.5px] font-medium text-onGold disabled:opacity-50"
      >
        Add
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="rounded-lg px-2 py-1.5 text-[11.5px] text-ink-3 hover:text-ink"
      >
        Cancel
      </button>
    </form>
  );
}

/** Takes an added work item back out. */
export function RemoveMilestoneTask({ id, task }: { id: string; task: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <button
      title="Remove this work item"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await removeMilestoneTask({ milestoneId: id, name: task });
          router.refresh();
        })
      }
      className="rounded px-1 text-ink-3 transition hover:text-red-600 disabled:opacity-50"
    >
      ×
    </button>
  );
}

/**
 * The draw a milestone releases, where the contract did not set one.
 *
 * The contract's own nine take their amounts from the signed schedule and are
 * not editable here. A milestone a PM added has no amount until someone says
 * what it is, and a stage that bills without a figure on the page is a stage
 * that gets invoiced from memory.
 */
export function MilestoneDrawEditor({
  id,
  existing,
}: {
  id: string;
  existing?: { amount: number; percent: number; dueDate?: string };
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [percent, setPercent] = useState(
    existing?.percent ? String(existing.percent) : "",
  );
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? "");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={DASHED_BUTTON}
      >
        <Icon.pay className="h-3.5 w-3.5" />
        {existing ? "Edit draw" : "Add a draw"}
      </button>
    );
  }

  const money = Number(amount.replace(/[^0-9.]/g, ""));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!(money > 0)) return;
        startTransition(async () => {
          await setMilestoneDraw({
            milestoneId: id,
            amount: money,
            percent: Number(percent) || 0,
            dueDate: dueDate || undefined,
          });
          setOpen(false);
          router.refresh();
        });
      }}
      className="space-y-2 rounded-xl border border-line bg-surface p-3"
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <div>
          <label className={INLINE_LABEL}>Amount</label>
          <input
            autoFocus
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
        <div>
          <label className={INLINE_LABEL}>Percent</label>
          <input
            inputMode="decimal"
            value={percent}
            onChange={(event) => setPercent(event.target.value)}
            placeholder="Fixed fee"
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
        <div>
          <label className={INLINE_LABEL}>Due date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className={`mt-1 ${INLINE_INPUT}`}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending || !(money > 0)}
          className={INLINE_PRIMARY}
        >
          {pending ? "Saving…" : existing ? "Save draw" : "Add draw"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={INLINE_GHOST}>
          Cancel
        </button>
        {existing && (
          <button
            type="button"
            onClick={() =>
              startTransition(async () => {
                await removeMilestoneDraw({ milestoneId: id });
                setOpen(false);
                router.refresh();
              })
            }
            className="rounded-lg border border-red-500/30 px-3 py-2 text-[12.5px] font-medium text-red-600 transition hover:bg-red-500/10"
          >
            Remove draw
          </button>
        )}
      </div>
      <p className="text-[11.5px] text-ink-3">
        This amount is added to what the client is billed through this section.
      </p>
    </form>
  );
}

/**
 * A second scope under the same project — an AB 1033 conversion, an SB 9 lot
 * split. Rare, but when it happens it is the same address, the same client
 * and the same PM, so a whole second project would duplicate all three.
 */
export function AddMilestoneTrack({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className={DASHED_BUTTON}>
        <Icon.plus className="h-3.5 w-3.5" /> Add milestone section
      </button>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) return;
        startTransition(async () => {
          await createMilestoneTrack({
            projectId,
            name: name.trim(),
            note: note.trim() || undefined,
          });
          setName("");
          setNote("");
          setOpen(false);
          router.refresh();
        });
      }}
      className="space-y-2 rounded-xl border border-line bg-surface p-3"
    >
      <input
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="e.g. AB 1033 Condo Conversion"
        className={INLINE_INPUT}
      />
      <input
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="One line for the client (optional)"
        className={INLINE_INPUT}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending || !name.trim()}
          className={INLINE_PRIMARY}
        >
          {pending ? "Adding…" : "Add section"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={INLINE_GHOST}>
          Cancel
        </button>
      </div>
      <p className="text-[11.5px] text-ink-3">
        It starts empty, carries no draws, and does not move the project&rsquo;s
        completion percentage — that figure answers for the contract.
      </p>
    </form>
  );
}

/** Removes a milestone the PM added. Never one of the contract's nine. */
export function RemoveMilestone({ id }: { id: string }) {
  const [armed, setArmed] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (!armed) {
    return (
      <button
        onClick={() => setArmed(true)}
        title="Remove this milestone"
        className="rounded-md p-1.5 text-ink-3 transition hover:bg-red-500/10 hover:text-red-600"
      >
        <Icon.trash className="h-3.5 w-3.5" />
      </button>
    );
  }

  return (
    <span className="flex items-center gap-1.5">
      <button
        onClick={() =>
          startTransition(async () => {
            await removeMilestone({ milestoneId: id });
            router.refresh();
          })
        }
        disabled={pending}
        className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-1 text-[11.5px] font-medium text-red-600 disabled:opacity-50"
      >
        {pending ? "Removing…" : "Remove"}
      </button>
      <button
        onClick={() => setArmed(false)}
        className="rounded-md px-2 py-1 text-[11.5px] text-ink-3 hover:text-ink"
      >
        Keep
      </button>
    </span>
  );
}

/** Removes a whole added scope, and the milestones inside it. */
export function RemoveMilestoneTrack({ id, count }: { id: string; count: number }) {
  const [armed, setArmed] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (!armed) {
    return (
      <button
        onClick={() => setArmed(true)}
        className="text-[11.5px] text-ink-3 transition hover:text-red-600"
      >
        Remove section
      </button>
    );
  }

  return (
    <span className="flex items-center gap-1.5">
      <span className="text-[11.5px] text-ink-2">
        {count === 0
          ? "Remove this empty section?"
          : `Remove it and its ${count} milestone${count === 1 ? "" : "s"}?`}
      </span>
      <button
        onClick={() =>
          startTransition(async () => {
            await removeMilestoneTrack({ trackId: id });
            router.refresh();
          })
        }
        disabled={pending}
        className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-1 text-[11.5px] font-medium text-red-600 disabled:opacity-50"
      >
        {pending ? "Removing…" : "Remove"}
      </button>
      <button
        onClick={() => setArmed(false)}
        className="rounded-md px-2 py-1 text-[11.5px] text-ink-3 hover:text-ink"
      >
        Keep
      </button>
    </span>
  );
}
