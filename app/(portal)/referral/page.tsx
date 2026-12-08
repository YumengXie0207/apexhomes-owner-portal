import { Icon } from "@/components/icons";
import { InviteForm, ReferralLink } from "@/components/referral-forms";
import { formatDate, initials, money } from "@/lib/format";
import { referralCode, referralRewards } from "@/lib/mock-data";
import { getReferrals, getReferralStats } from "@/lib/store";
import type { ReferralStatus } from "@/lib/types";

const MAX_REWARD = Math.max(...referralRewards.map((r) => r.fastClose));

const STATUS_LABEL: Record<ReferralStatus, string> = {
  INVITED: "Invited",
  BUILDING: "Building",
  REWARDED: "Rewarded",
};

const STATUS_BADGE: Record<ReferralStatus, string> = {
  INVITED: "bg-surface3 text-ink-3 border-line",
  BUILDING: "bg-good/12 text-good border-good/30",
  REWARDED: "bg-good/12 text-good border-good/30",
};

const STEPS = [
  "Refer a friend or family member",
  "They sign an ADU contract with ApexHomes",
  "You get your cash referral bonus",
];

export default function ReferralPage() {
  const referrals = getReferrals();
  const stats = getReferralStats();
  const url = `https://apexhomes-portal-app.vercel.app/r/${referralCode}`;

  return (
    <div className="py-6">
      <div className="stagger">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">
          Refer a Friend, Earn Cash Rewards
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-ink-2">
          Refer someone to build an ADU with ApexHomes. When they sign an ADU
          contract, you earn cash —{" "}
          <b className="text-ink">up to {money(MAX_REWARD)}</b> per referral.
        </p>
      </div>

      <section
        className="mt-6 overflow-hidden rounded-[22px] border border-gold/25 p-6 sm:p-8"
        style={{
          background: "linear-gradient(150deg,rgba(130,162,76,.24),#F8FAF3)",
        }}
      >
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
          <Icon.gift className="h-4 w-4" /> Your referral link
        </div>
        <h2 className="mt-2 font-display text-2xl font-medium text-ink sm:text-[28px]">
          Earn up to <span className="text-gold-deep">{money(MAX_REWARD)}</span>{" "}
          per friend.
        </h2>
        <p className="mt-1.5 max-w-lg text-[14px] text-ink-2">
          Cash, paid when your referral signs. Sign within 1 month and the
          Fast-Close bonus kicks in — the faster they close, the more you earn.
        </p>
        <ReferralLink url={url} />
      </section>

      <section className="mt-5 rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7">
        <h3 className="mb-5 font-display text-[19px] font-medium text-ink">
          How it works
        </h3>
        <div className="grid gap-5 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step} className="flex gap-3.5">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full border-2 border-gold font-display text-[15px] font-semibold text-gold-deep">
                {i + 1}
              </span>
              <p className="pt-1 text-[14px] text-ink-2">{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7">
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-[19px] font-medium text-ink">
            Reward by ADU model
          </h3>
          <span className="text-[12.5px] text-ink-2">
            Base reward at signing · Fast-Close bonus if signed within 1 month
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-[14px] border border-line">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-surface2 text-left text-[11px] uppercase tracking-[0.12em] text-ink-3">
                <th className="px-5 py-3 font-semibold">ADU Model</th>
                <th className="px-5 py-3 font-semibold">You Earn</th>
                <th className="px-5 py-3 font-semibold text-gold-deep">
                  Fast-Close Bonus
                </th>
              </tr>
            </thead>
            <tbody>
              {referralRewards.map((row) => (
                <tr
                  key={row.model}
                  className="border-t border-line text-sm transition hover:bg-surface2"
                >
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-ink">{row.model}</span>
                    <span className="ml-2 rounded-full border border-line bg-surface2 px-2 py-0.5 text-[10.5px] uppercase tracking-wide text-ink-3">
                      {row.stories}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-display text-[16px] font-semibold tabular-nums text-ink">
                    {money(row.earn)}
                  </td>
                  <td className="px-5 py-3.5 font-display text-[16px] font-semibold tabular-nums text-gold-deep">
                    {money(row.fastClose)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-3 gap-4">
        <Stat label="Friends Invited" value={String(stats.invited)} />
        <Stat label="Now Building" value={String(stats.building)} />
        <Stat label="Total Earned" value={money(stats.earned)} accent />
      </section>

      <section className="mt-5 rounded-[20px] border border-line bg-surface p-6 shadow-luxsm">
        <h3 className="mb-4 font-display text-[19px] font-medium text-ink">
          Invite a friend directly
        </h3>
        <InviteForm />
      </section>

      <section className="mt-5 rounded-[20px] border border-line bg-surface p-6 shadow-luxsm">
        <h3 className="mb-4 font-display text-[19px] font-medium text-ink">
          Your referrals
        </h3>
        <div className="flex flex-col">
          {referrals.map((referral) => (
            <div
              key={referral.id}
              className="flex items-center gap-3 border-b border-line py-3.5 last:border-0"
            >
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-gold/15 text-xs font-semibold text-gold-deep">
                {initials(referral.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium text-ink">
                  {referral.name}
                </div>
                <div className="truncate text-[12px] text-ink-3">
                  {referral.email} · invited {formatDate(referral.invitedAt)}
                </div>
              </div>
              {referral.reward ? (
                <span className="text-[13px] font-semibold text-good">
                  +{money(referral.reward)}
                </span>
              ) : null}
              <span className={`badge border ${STATUS_BADGE[referral.status]}`}>
                {STATUS_LABEL[referral.status]}
              </span>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-6 max-w-3xl text-[11.5px] leading-relaxed text-ink-3">
        Referral rewards are paid in cash upon the referred client&apos;s
        contract signing. The Fast-Close bonus applies when the new client signs
        within 1 month of the initial referral. Rewards cannot be combined with
        other promotional offers. ApexHomes reserves the right to modify or
        discontinue this program at any time, and retains the sole right to the
        final interpretation of all program terms. Questions? Call (408) 877-8080
        or email info@apex-homes.us.
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-[18px] bg-cream p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3">
        {label}
      </div>
      <div
        className={`mt-2.5 font-display text-[26px] font-semibold leading-none ${
          accent ? "text-gold-deep" : "text-ink"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
