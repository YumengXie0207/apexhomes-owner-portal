import Link from "next/link";
import { Icon } from "@/components/icons";
import { getPendingActions } from "@/lib/store";
import { requirePortalProject } from "@/lib/auth";

export default function PendingPage() {
  const project = requirePortalProject();
  const actions = getPendingActions(project.id);

  return (
    <div className="py-6">
      <div className="stagger">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">
          Pending Actions
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-ink-2">
          Everything that needs you — documents to sign or upload, and payments
          due. Each links straight to where you complete it.
        </p>
      </div>

      <div className="mt-6 space-y-3">
        {actions.length === 0 && (
          <p className="rounded-[16px] border border-line bg-surface p-6 text-[14px] text-ink-2">
            Nothing needs you right now. We'll let you know the moment something
            does.
          </p>
        )}

        {actions.map((action) => {
          const Glyph = action.kind === "UPLOAD" ? Icon.doc : Icon.pay;
          return (
            <Link
              key={action.id}
              href={action.href}
              className="group flex items-center gap-4 rounded-[16px] border border-line bg-surface p-4 shadow-luxsm transition hover:-translate-y-0.5 hover:border-gold/30"
            >
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-gold/12 text-gold">
                <Glyph className="h-5 w-5" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="badge border border-gold/25 bg-gold/12 text-gold-deep">
                    {action.kind === "UPLOAD" ? "Upload" : "Payment"}
                  </span>
                </div>
                <div className="mt-1.5 truncate text-[15px] font-medium text-ink">
                  {action.title}
                </div>
                <div className="truncate text-[13px] text-ink-2">
                  {action.subtitle}
                </div>
              </div>

              <span className="flex flex-none items-center gap-1.5 text-[13px] font-medium text-gold-deep">
                {action.cta}
                <Icon.arrow className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
