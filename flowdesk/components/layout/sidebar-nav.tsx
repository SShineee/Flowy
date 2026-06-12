"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Bell,
  BarChart3,
  Workflow,
  Users,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { NAV_ITEMS, ADMIN_NAV_ITEMS } from "@/components/layout/nav-config";
import type { NavItem } from "@/types";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Bell,
  BarChart3,
  Workflow,
  Users,
  ScrollText,
};

function NavLink({
  item,
  active,
  pendingApprovals,
}: {
  item: NavItem;
  active: boolean;
  pendingApprovals: number;
}) {
  const Icon = ICONS[item.icon] ?? FileText;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
        active
          ? "bg-brand-gradient text-primary-foreground shadow-brand"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="flex-1">{item.label}</span>
      {item.badge === "approvals" && pendingApprovals > 0 && (
        <Badge
          variant={active ? "secondary" : "destructive"}
          className="h-5 min-w-5 justify-center px-1.5"
        >
          {pendingApprovals}
        </Badge>
      )}
    </Link>
  );
}

export function SidebarNav({
  role,
  pendingApprovals,
}: {
  role: Role;
  pendingApprovals: number;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const main = NAV_ITEMS.filter((i) => i.roles.includes(role));
  const admin = ADMIN_NAV_ITEMS.filter((i) => i.roles.includes(role));

  return (
    <nav className="flex-1 space-y-1 overflow-y-auto p-4">
      {main.map((item) => (
        <NavLink
          key={item.href}
          item={item}
          active={isActive(item.href)}
          pendingApprovals={pendingApprovals}
        />
      ))}

      {admin.length > 0 && (
        <>
          <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin
          </p>
          {admin.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={isActive(item.href)}
              pendingApprovals={pendingApprovals}
            />
          ))}
        </>
      )}
    </nav>
  );
}
