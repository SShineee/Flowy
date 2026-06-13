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
import { Logo } from "@/components/marketing/logo";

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
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border/60 bg-card/40 md:flex">
      <div className="flex h-16 items-center border-b border-border/60 px-5">
        <Link href="/dashboard">
          <Logo />
        </Link>
      </div>

      <SidebarNav role={role} pendingApprovals={pendingApprovals} />

      <Separator className="bg-border/60" />
      <div className="flex items-center gap-3 p-3">
        <Avatar className="h-9 w-9 border border-border/60">
          <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
            {initials(name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{name}</p>
          <Badge variant="outline" className="mt-0.5 h-4 px-1.5 text-[10px]">
            {ROLE_LABELS[role]}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          title="Keluar"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </aside>
  );
}
