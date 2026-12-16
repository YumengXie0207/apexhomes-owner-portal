import { Icon } from "@/components/icons";
import { formatDate, money } from "@/lib/format";
import {
  getAwaitingApproval,
  getBilling,
  getPayments,
  getScheduleTotals,
  getSchedules,
} from "@/lib/store";
import { requirePortalProject } from "@/lib/auth";
import type { Payment, PaymentStatus } from "@/lib/types";

const STATUS_LABEL: Record<PaymentStatus, string> = {
  PAID: "Paid",
  PENDING_APPROVAL: "Pending",
  UPCOMING: "Upcoming",
};

const STATUS_BADGE: Record<PaymentStatus, string> = {
  PAID: "bg-good/[0.13] text-good border-good/30",
  PENDING_APPROVAL: "bg-gold/15 text-gold-bright border-gold/30",
  UPCOMING: "bg-surface3 text-ink-3 border-line",
};

export default function PaymentsPage() {
  const project = requirePortalProject();
  const schedules = getSchedules(project.id);
  const billing = getBilling(project.id);
  const awaiting = getAwaitingApproval(project.id);

  // The contract and the change orders are kept apart everywhere on this page.
  // They are not the same money: one is the schedule the client signed, the
  // other is work they added later. Blending them into a single figure makes
  // the contract look like it changed size.
  const contractTotal = schedules
    .filter((s) => s.kind === "MAIN")
    .reduce((sum, s) => sum + s.total, 0);
  const changeOrders = schedules.filter((s) => s.kind === "CHANGE_ORDER");
  const changeOrderTotal = changeOrders.reduce((sum, s) => sum + s.total, 0);
  // Draw numbers restart in every schedule, so "Draw 2" alone is ambiguous as
  // soon as a change order exists.
  const awaitingSchedule = awaiting
    ? schedules.find((s) => s.id === awaiting.scheduleId)
    : undefined;

  return (
    <div className="py-6">
      <div className="stagger">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">
          Billing
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-ink-2">
          Your investment is released in draws tied to verified milestones —
          across your contract and any change orders.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div
          className="rounded-[22px] border border-gold/25 p-6"
          style={{
            background: "linear-gradient(150deg,rgba(130,162,76,.24),#F8FAF3)",
          }}
        >
          <div className="text-[11px] uppercase tracking-[0.2em] text-ink-2">
            Total Billed (all schedules)
          </div>
          <div className="my-2 font-display text-[42px] font-semibold leading-none text-gold-deep">
            {money(billing.total)}
          </div>
          <div className="text-[13px] text-ink-2">
            {changeOrders.length > 0
              ? `Contract ${money(contractTotal)} · ${changeOrders.length} change order${
                  changeOrders.length === 1 ? "" : "s"
                } ${money(changeOrderTotal)}`
              : project.spec}
          </div>
          <div className="my-5 h-[9px] overflow-hidden rounded-full bg-surface3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold-bright transition-[width] duration-[1.4s]"
              style={{ width: `${billing.percent}%` }}
            />
          </div>
          <div className="flex justify-between text-[13px] text-ink-2">
            <span>
              Paid to date <b className="text-gold-deep">{money(billing.paid)}</b>
            </span>
            <span>
              Remaining <b className="text-ink">{money(billing.remaining)}</b>
            </span>
          </div>
        </div>

        <div className="flex flex-col rounded-[22px] border border-line bg-surface p-6">
          <div className="mb-3.5 text-[11px] uppercase tracking-[0.2em] text-ink-3">
            Awaiting Approval
          </div>
          {awaiting ? (
            <>
              <div className="font-display text-[32px] font-semibold text-ink">
                {money(awaiting.amount)}
              </div>
              {awaitingSchedule && (
                <div className="mt-1.5 text-[12px] font-medium uppercase tracking-[0.1em] text-gold-deep">
                  {awaitingSchedule.name}
                </div>
              )}
              <div className="mt-1 text-[13.5px] text-ink-2">
                Draw {awaiting.draw} · {awaiting.milestone}
                {awaiting.percent > 0 ? ` (${awaiting.percent}%)` : ""}
              </div>
              {awaiting.dueDate && (
                <div className="mt-3.5 flex items-center gap-2 text-[13px] text-gold-deep">
                  <Icon.calendar className="h-[15px] w-[15px]" />{" Due "}
                  {formatDate(awaiting.dueDate)}
                </div>
              )}
              <div className="mt-5 rounded-xl border border-gold/25 bg-gold/[0.08] px-4 py-3 text-center text-sm text-gold-deep">
                Submitted — your PM will confirm shortly.
              </div>
            </>
          ) : (
            <div className="mt-2 text-[13.5px] text-ink-2">
              Nothing is waiting on approval right now.
            </div>
          )}
        </div>
      </div>

      {schedules.map((schedule) => {
        const totals = getScheduleTotals(project.id, schedule.id);
        return (
          <section key={schedule.id} className="mt-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-[20px] font-medium text-ink">
                  {schedule.name}
                </h2>
                <span className="badge border border-gold/25 bg-gold/12 text-gold-deep">
                  {schedule.kind === "MAIN"
                    ? "Main Contract"
                    : schedule.kind === "CHANGE_ORDER"
                      ? "Change Order"
                      : "Separate Scope"}
                </span>
              </div>
              <div className="text-[13px] text-ink-2">
                {money(totals.paid)} paid · {money(totals.total)} total
              </div>
            </div>

            <div className="overflow-hidden rounded-[16px] border border-line bg-surface">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-surface2 text-left text-[11px] uppercase tracking-[0.12em] text-ink-3">
                    <th className="px-5 py-3 font-semibold">Draw</th>
                    <th className="px-5 py-3 font-semibold">Milestone</th>
                    <th className="px-5 py-3 font-semibold">Amount</th>
                    <th className="hidden px-5 py-3 font-semibold sm:table-cell">
                      Due Date
                    </th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {getPayments(project.id, schedule.id).map((payment) => (
                    <PaymentRow
                      key={payment.id}
                      payment={payment}
                      highlight={payment.id === awaiting?.id}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function PaymentRow({
  payment,
  highlight,
}: {
  payment: Payment;
  /** The one draw shown in the "Awaiting Approval" card, washed to read as live. */
  highlight: boolean;
}) {
  return (
    <tr
      className={`border-t border-line text-sm transition hover:bg-surface2 ${
        highlight ? "bg-gold/[0.05]" : ""
      }`}
    >
      <td className="px-5 py-3.5">
        <span className="font-display font-semibold text-gold-deep">
          Draw {payment.draw}
        </span>
      </td>
      <td className="px-5 py-3.5">
        <span className="font-medium text-ink">{payment.milestone}</span>{" "}
        {/* Contract execution is a fixed fee outside the 100%, so it has no
            percentage to show and "· 0%" would read as a billing error. */}
        <span className="text-xs text-ink-3">
          {payment.percent > 0 ? `· ${payment.percent}%` : "· fixed fee"}
        </span>
      </td>
      <td className="px-5 py-3.5 font-semibold tabular-nums text-ink">
        {money(payment.amount)}
      </td>
      <td className="hidden px-5 py-3.5 text-ink-2 sm:table-cell">
        {payment.dueDate ? formatDate(payment.dueDate) : "—"}
      </td>
      <td className="px-5 py-3.5">
        <span className={`badge ${STATUS_BADGE[payment.status]}`}>
          {STATUS_LABEL[payment.status]}
        </span>
      </td>
      <td className="px-5 py-3.5">
        {payment.status === "PAID" ? (
          <button className="inline-flex items-center gap-1 text-[12.5px] font-medium text-gold-deep hover:underline">
            <Icon.download className="h-3.5 w-3.5" /> Receipt
          </button>
        ) : (
          <span className="text-ink-3">—</span>
        )}
      </td>
    </tr>
  );
}
