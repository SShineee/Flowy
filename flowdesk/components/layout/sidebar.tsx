"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import type { Role } from "@prisma/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarNav } from "@/components/layout/sidebar-nav";

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin",
  APPROVER: "Approver",
  REQUESTER: "Requester",
  VIEWER: "Viewer",
};

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Sidebar({
  name,
  role,
  pendingApprovals,
}: {
  name: string;
  role: Role;
  pendingApprovals: number;
}) {
  return (
    <aside className="hidden shrink-0 border-r border-border/70 glass md:flex md:w-[280px] md:flex-col">
      <div className="flex h-16 items-center border-b border-border/70 px-6">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-primary-foreground shadow-brand">
            F
          </div>
          FlowDesk
        </Link>
      </div>

      <SidebarNav role={role} pendingApprovals={pendingApprovals} />

      <Separator />
      <div className="flex items-center gap-3 p-4">
        <Avatar className="h-9 w-9">
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{name}</p>
          <Badge variant="secondary" className="mt-0.5 text-[10px]">
            {ROLE_LABELS[role]}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          title="Keluar"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </aside>
  );
}
