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
        "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
        active
          ? "bg-primary/12 text-foreground"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
      )}
    >
      {active && (
        <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary shadow-glow-sm" />
      )}
      <Icon
        className={cn(
          "h-4 w-4 transition-colors",
          active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
        )}
      />
      <span className="flex-1">{item.label}</span>
      {item.badge === "approvals" && pendingApprovals > 0 && (
        <Badge
          variant={active ? "default" : "destructive"}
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
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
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
          <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground/70">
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
