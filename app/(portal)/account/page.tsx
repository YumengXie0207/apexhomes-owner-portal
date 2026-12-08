import { AccountForm, OwnerInfoForm } from "@/components/account-forms";
import { Icon } from "@/components/icons";
import { getSessionUser } from "@/lib/auth";
import { getOwnerInfo } from "@/lib/store";

const ROLE_LABEL: Record<string, string> = {
  CUSTOMER: "Customer",
  PROJECT_MANAGER: "Project Manager",
  ADMIN: "Admin",
};

export default function AccountPage() {
  const user = getSessionUser()!;
  const owner = getOwnerInfo();

  return (
    <div className="py-6">
      <div className="stagger">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">
          Account Settings
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-ink-2">
          Manage your profile and how ApexHomes reaches you.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7">
            <h3 className="mb-5 font-display text-[19px] font-medium text-ink">
              Profile
            </h3>
            <AccountForm
              name={user.name}
              phone={user.phone ?? ""}
              email={user.email}
            />
          </section>

          <section className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm sm:p-7">
            <h3 className="mb-1.5 font-display text-[19px] font-medium text-ink">
              Property & Mailing
            </h3>
            <p className="mb-5 text-[13px] text-ink-2">
              The legal property owner and where we send official documents.
            </p>
            <OwnerInfoForm
              ownerName={owner.ownerName}
              mailingAddress={owner.mailingAddress}
            />
          </section>
        </div>

        <section className="flex flex-col gap-4">
          <div className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-gold/15 text-gold-deep">
                <Icon.users className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[11px] uppercase tracking-wide text-ink-3">
                  Account type
                </div>
                <div className="font-display text-lg font-medium text-ink">
                  {ROLE_LABEL[user.role] ?? user.role}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] border border-line bg-surface p-6 shadow-luxsm">
            <h3 className="mb-1.5 font-display text-[17px] font-medium text-ink">
              Security
            </h3>
            <p className="text-[13.5px] text-ink-2">
              Password changes and two-factor setup are handled with your project
              manager for now.
            </p>
            <button
              className="mt-4 w-full cursor-not-allowed rounded-xl border border-line bg-surface2 py-2.5 text-[13px] font-medium text-ink-3"
              disabled
            >
              Change password
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
