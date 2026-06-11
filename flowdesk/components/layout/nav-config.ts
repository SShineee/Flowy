import type { NavItem } from "@/types";

/** Main sidebar navigation, filtered by role. */
export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    roles: ["ADMIN", "APPROVER", "REQUESTER", "VIEWER"],
  },
  {
    label: "Permintaan Saya",
    href: "/requests",
    icon: "FileText",
    roles: ["ADMIN", "APPROVER", "REQUESTER", "VIEWER"],
  },
  {
    label: "Persetujuan",
    href: "/approvals",
    icon: "CheckSquare",
    roles: ["ADMIN", "APPROVER"],
    badge: "approvals",
  },
  {
    label: "Notifikasi",
    href: "/notifications",
    icon: "Bell",
    roles: ["ADMIN", "APPROVER", "REQUESTER", "VIEWER"],
  },
  {
    label: "Laporan",
    href: "/reports",
    icon: "BarChart3",
    roles: ["ADMIN", "APPROVER", "REQUESTER", "VIEWER"],
  },
];

/** Admin-only section. */
export const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    label: "Workflow",
    href: "/admin/workflows",
    icon: "Workflow",
    roles: ["ADMIN"],
  },
  {
    label: "Pengguna",
    href: "/admin/users",
    icon: "Users",
    roles: ["ADMIN"],
  },
  {
    label: "Audit Log",
    href: "/admin/audit-log",
    icon: "ScrollText",
    roles: ["ADMIN"],
  },
];

/** Longest-prefix map used by the topbar to show the current page title. */
export const PAGE_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/admin/workflows", title: "Workflow" },
  { prefix: "/admin/users", title: "Pengguna" },
  { prefix: "/admin/audit-log", title: "Audit Log" },
  { prefix: "/requests/new", title: "Permintaan Baru" },
  { prefix: "/requests", title: "Permintaan Saya" },
  { prefix: "/approvals", title: "Persetujuan" },
  { prefix: "/notifications", title: "Notifikasi" },
  { prefix: "/reports", title: "Laporan" },
  { prefix: "/dashboard", title: "Dashboard" },
];
