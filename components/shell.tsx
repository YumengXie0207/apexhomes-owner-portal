"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { initials } from "@/lib/format";
import { signOut } from "@/app/auth-actions";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  group?: string;
  badge?: number;
}

interface ShellProps {
  nav: NavItem[];
  user: { name: string; role: string };
  subtitle: string;
  /** PM contact card pinned above "Sign out" in the customer sidebar. */
  pmFooter?: { name: string; sub: string; phone?: string };
  children: ReactNode;
}

/**
 * App frame: sticky sidebar on desktop, slide-over drawer plus a five-slot tab
 * bar on mobile.
 */
export function Shell({ nav, user, subtitle, pmFooter, children }: ShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Longest href wins, so /admin/tickets highlights Tickets rather than the
  // /admin entry it also sits under.
  const active =
    [...nav]
      .sort((a, b) => b.href.length - a.href.length)
      .find(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
      ) ?? nav[0];

  // Walk the flat nav and bundle consecutive items sharing a group heading.
  const groups: { label?: string; items: NavItem[] }[] = [];
  for (const item of nav) {
    const last = groups[groups.length - 1];
    if (last && last.label === item.group) last.items.push(item);
    else groups.push({ label: item.group, items: [item] });
  }

  const sidebar = (
    <>
      <div className="px-3 pb-7 pt-1">
        <Logo className="h-[30px] w-auto text-ink" />
        <div className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-[0.3em] text-gold">
          {subtitle}
        </div>
      </div>

      <nav className="flex flex-col gap-5">
        {groups.map((group, i) => (
          <div key={i} className="flex flex-col gap-0.5">
            {group.label && (
              <div className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-3">
                {group.label}
              </div>
            )}
            {group.items.map((item) => {
              const Glyph = Icon[item.icon];
              const isActive = item === active;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`group relative flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-[14.5px] font-medium transition ${
                    isActive
                      ? "bg-[#CFE0A8] text-ink"
                      : "text-ink-2 hover:bg-black/[0.035] hover:text-ink"
                  }`}
                >
                  {isActive && (
                    <span className="absolute -left-[18px] top-1/2 h-[24px] w-[3px] -translate-y-1/2 rounded-r bg-gold" />
                  )}
                  <Glyph
                    className={`h-[18px] w-[18px] ${
                      isActive ? "text-gold" : "text-ink-3"
                    }`}
                  />
                  {item.label}
                  {item.badge ? (
                    <span className="ml-auto grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold/85 px-1.5 text-[10.5px] font-bold text-onGold">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="mt-auto border-t border-line px-1 pb-1 pt-3.5">
        {pmFooter && (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-line bg-white/60 p-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold/15 text-xs font-semibold text-gold-deep">
              {initials(pmFooter.name)}
            </span>
            <div className="leading-tight">
              <div className="text-[10px] uppercase tracking-wide text-ink-3">
                {pmFooter.sub}
              </div>
              <div className="text-[13px] font-semibold text-ink">
                {pmFooter.name}
              </div>
              {pmFooter.phone && (
                <div className="text-[11.5px] text-ink-2">{pmFooter.phone}</div>
              )}
            </div>
          </div>
        )}
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-[14px] font-medium text-ink-2 transition hover:bg-black/[0.035] hover:text-ink"
          >
            <Icon.logout className="h-[18px] w-[18px] text-ink-3" /> Sign out
          </button>
        </form>
      </div>
    </>
  );

  return (
    <div className="relative flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[256px] flex-none flex-col border-r border-line bg-sidebar px-[18px] pb-5 pt-7 lg:flex">
        {sidebar}
      </aside>

      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed left-0 top-0 z-50 flex h-screen w-[280px] flex-col border-r border-line bg-sidebar px-[18px] pb-5 pt-7 lg:hidden">
            {sidebar}
          </aside>
        </>
      )}

      <main className="min-w-0 flex-1 bg-bg pb-28 lg:pb-12">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-line bg-bg/85 px-5 py-4 backdrop-blur-md sm:px-9">
          <button
            onClick={() => setDrawerOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-[11px] border border-line bg-surface lg:hidden"
          >
            <Icon.menu className="h-5 w-5" />
          </button>
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-3">
            ApexHomes <span className="text-gold">/ {active.label}</span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-2.5">
            <span className="hidden text-right text-xs leading-tight text-ink-2 sm:block">
              <b className="block text-ink">{user.name}</b>
              {user.role.replace("_", " ").toLowerCase()}
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gold/15 text-xs font-semibold text-gold-deep">
              {initials(user.name)}
            </span>
          </div>
        </header>

        <div className="mx-auto max-w-[1180px] px-5 sm:px-9">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-line bg-sidebar/95 px-1.5 pb-[max(9px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden">
        {nav.slice(0, 5).map((item) => {
          const Glyph = Icon[item.icon];
          const isActive = item === active;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-1 flex-col items-center gap-1 py-1.5 ${
                isActive ? "text-gold" : "text-ink-3"
              }`}
            >
              {isActive && (
                <span className="absolute -top-2 h-[3px] w-5 rounded bg-gold" />
              )}
              <Glyph className="h-[21px] w-[21px]" />
              <span className="text-[9.5px] font-medium">
                {item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
