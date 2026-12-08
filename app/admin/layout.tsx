import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Shell, type NavItem } from "@/components/shell";
import { getSessionUser } from "@/lib/auth";

const nav: NavItem[] = [
  { href: "/admin", label: "Projects", icon: "folder" },
  { href: "/admin/tickets", label: "Tickets", icon: "ticket" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const user = getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "CUSTOMER") redirect("/dashboard");

  return (
    <Shell
      nav={nav}
      subtitle="Staff Console"
      user={{ name: user.name, role: user.role }}
    >
      {children}
    </Shell>
  );
}
