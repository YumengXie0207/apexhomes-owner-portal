import { Icon } from "@/components/icons";
import { formatBytes } from "@/lib/client-files";
import { formatDate } from "@/lib/format";
import { getDocsByCategory } from "@/lib/store";
import { requirePortalProject } from "@/lib/auth";
import type { Doc, DocCategory, DocStatus } from "@/lib/types";

const STATUS_LABEL: Record<DocStatus, string> = {
  SIGNED: "Signed",
  AVAILABLE: "Available",
  PENDING: "Pending",
};

const STATUS_BADGE: Record<DocStatus, string> = {
  SIGNED: "bg-good/[0.13] text-good border-good/30",
  AVAILABLE: "bg-gold/15 text-gold-bright border-gold/25",
  PENDING: "bg-surface3 text-ink-3 border-line",
};

const SECTIONS: {
  category: DocCategory;
  title: string;
  blurb?: string;
  uploadTile?: boolean;
}[] = [
  {
    category: "AGREEMENTS",
    title: "Project Agreements",
    blurb:
      "Contracts, change orders and confirmations — review, approve and e-sign here.",
  },
  {
    category: "BILLING",
    title: "Invoices & Receipts",
    blurb:
      "Each one is filed against the milestone it belongs to — the same milestone you see in Billing.",
  },
  {
    category: "PHOTOS",
    title: "Site Photos",
    blurb: "Pictures from your build, filed under the milestone they were taken at.",
  },
  { category: "DESIGN", title: "Design & Planning" },
  {
    category: "PERMITS",
    title: "Permit & Agency Approvals",
    blurb:
      "Permitting, city invoices and inspections — some require your e-signature.",
  },
  {
    category: "OWNER",
    title: "Owner Documents",
    blurb: "Documents you provide to us (e.g. title report, property info).",
    uploadTile: true,
  },
  {
    category: "CONSULTANT",
    title: "Consultant Coordination",
    blurb:
      "We assist with coordination only — these link out to your outsourced consultants.",
  },
];

export default function DocumentsPage() {
  const project = requirePortalProject();
  return (
    <div className="py-6">
      <div className="stagger">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">
          Your project, on paper.
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-ink-2">
          Organized by stage — contracts, designs, permits and your own
          documents, all in one place.
        </p>
      </div>

      <div className="mt-7 space-y-9">
        {SECTIONS.map((section) => {
          const docs = getDocsByCategory(project.id, section.category);
          if (!docs.length && !section.uploadTile) return null;

          return (
            <section key={section.category}>
              <div className="mb-3 flex items-baseline gap-3 border-b border-line pb-2">
                <h2 className="font-display text-[20px] font-medium text-ink">
                  {section.title}
                </h2>
                <span className="text-[12px] text-ink-3">
                  {docs.length} {docs.length === 1 ? "item" : "items"}
                </span>
              </div>
              {section.blurb && (
                <p className="mb-4 text-[13px] text-ink-2">{section.blurb}</p>
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {docs.map((doc) => (
                  <DocCard key={doc.id} doc={doc} />
                ))}
                {section.uploadTile && <UploadTile />}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function DocCard({ doc }: { doc: Doc }) {
  const needsUpload = doc.status === "PENDING" && doc.category === "OWNER";
  const awaitingIssue = doc.status === "PENDING" && doc.category !== "OWNER";
  const external = doc.category === "CONSULTANT";
  const photo = doc.mime?.startsWith("image/") && doc.url;

  // Say what is true of this file rather than "PDF · ready" for everything.
  // A row with no file behind it is paperwork that exists somewhere else, and
  // telling the client it is ready to download would be a small lie they only
  // discover by clicking.
  const footerLabel = external
    ? "External link"
    : needsUpload
      ? "Awaiting your upload"
      : awaitingIssue
        ? "Awaiting issue"
        : doc.url
          ? `${formatBytes(doc.size ?? 0)} · ready`
          : "Sent separately";

  return (
    <div className="flex flex-col gap-3.5 rounded-[16px] border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-lineStrong">
      <div className="flex items-start justify-between">
        {photo ? (
          <span className="h-[50px] w-[42px] overflow-hidden rounded-md border border-lineStrong">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={doc.url}
              alt={doc.name}
              className="h-full w-full object-cover"
            />
          </span>
        ) : (
          <span className="grid h-[50px] w-[42px] place-items-center rounded-md border border-lineStrong bg-gradient-to-br from-surface2 to-surface text-gold">
            <Icon.doc className="h-5 w-5" />
          </span>
        )}
        <span className={`badge ${STATUS_BADGE[doc.status]}`}>
          {STATUS_LABEL[doc.status]}
        </span>
      </div>

      <div>
        <h4 className="text-[14.5px] font-semibold leading-tight text-ink">
          {doc.name}
        </h4>
        <div className="mt-1 text-[11.5px] text-ink-3">
          {formatDate(doc.date)} · by {doc.by}
        </div>
      </div>

      <div className="mt-auto border-t border-line pt-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-ink-2">{footerLabel}</span>
          {needsUpload ? (
            <button className="rounded-lg border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold-deep transition hover:bg-gold/15">
              Upload
            </button>
          ) : awaitingIssue ? null : doc.url ? (
            <a
              href={doc.url}
              download={doc.name}
              className="grid h-[34px] w-[34px] place-items-center rounded-[9px] border border-line bg-surface2 text-ink-2 transition hover:border-gold/30 hover:bg-gold/10 hover:text-gold-deep"
            >
              <Icon.download className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function UploadTile() {
  return (
    <div className="grid min-h-[160px] cursor-pointer place-items-center gap-2.5 rounded-[16px] border-[1.5px] border-dashed border-lineStrong p-5 text-center transition hover:border-gold/60 hover:bg-gold/[0.05]">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-gold/10 text-gold">
        <Icon.plus className="h-[22px] w-[22px]" />
      </span>
      <b className="text-sm font-semibold text-ink">Upload a document</b>
      <small className="max-w-[180px] text-xs text-ink-3">
        Title report, HOA approval, financing letters, etc.
      </small>
    </div>
  );
}
