import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Shell, type NavItem } from "@/components/shell";
import { getSessionUser } from "@/lib/auth";
import { getPendingCount, getProjectForCustomer, getUserById } from "@/lib/store";

export default function PortalLayout({ children }: { children: ReactNode }) {
  const user = getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "CUSTOMER") redirect("/admin");
  // The real control. Hiding the portal in the UI would not be one.
  if (user.mustChangePassword) redirect("/set-password");

  const project = getProjectForCustomer(user.id);
  if (!project) redirect("/login");

  const pm = getUserById(project.pmId);
  const pending = getPendingCount(project.id);

  const nav: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: "dashboard", group: "Project" },
    { href: "/timeline", label: "Milestones", icon: "timeline", group: "Project" },
    { href: "/payments", label: "Billing", icon: "pay", group: "Project" },
    { href: "/documents", label: "Documents", icon: "doc", group: "Resources" },
    {
      href: "/pending",
      label: "Pending Actions",
      icon: "bell",
      badge: pending || undefined,
      group: "Resources",
    },
    { href: "/tickets", label: "Tickets", icon: "ticket", group: "Resources" },
    {
      href: "/floorplans",
      label: "Saved Floorplans",
      icon: "floorplan",
      group: "My Account",
    },
    { href: "/referral", label: "Refer & Earn", icon: "gift", group: "My Account" },
    {
      href: "/account",
      label: "Account Settings",
      icon: "settings",
      group: "My Account",
    },
  ];

  return (
    <Shell
      nav={nav}
      subtitle="Customer Portal"
      user={{ name: user.name, role: user.role }}
      pmFooter={
        pm
          ? { name: pm.name, phone: pm.phone, sub: "Your Project Manager" }
          : undefined
      }
    >
      {children}
    </Shell>
  );
}
