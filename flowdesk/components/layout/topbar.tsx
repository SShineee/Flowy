"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import type { Role } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NotificationBell } from "@/components/layout/notification-bell";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { PAGE_TITLES } from "@/components/layout/nav-config";

export function Topbar({
  role,
  pendingApprovals,
}: {
  role: Role;
  pendingApprovals: number;
}) {
  const pathname = usePathname();
  const title =
    PAGE_TITLES.find((t) => pathname.startsWith(t.prefix))?.title ??
    "FlowDesk";

  return (
    <header className="flex h-16 items-center gap-3 border-b border-border/70 glass px-4 md:px-6">
      {/* Mobile nav */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SheetTitle className="flex h-16 items-center border-b px-6 text-base font-bold">
            FlowDesk
          </SheetTitle>
          <SidebarNav role={role} pendingApprovals={pendingApprovals} />
        </SheetContent>
      </Sheet>

      <h1 className="text-lg font-semibold tracking-tight">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />
      </div>
    </header>
  );
}
