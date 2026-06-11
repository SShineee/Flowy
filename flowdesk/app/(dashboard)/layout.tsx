import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  let pendingApprovals = 0;
  if (user.role === "ADMIN" || user.role === "APPROVER") {
    pendingApprovals = await prisma.requestStep.count({
      where: {
        assigneeId: user.id,
        status: "PENDING",
        request: { status: "PENDING" },
      },
    });
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        name={user.name ?? "Pengguna"}
        role={user.role}
        pendingApprovals={pendingApprovals}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar role={user.role} pendingApprovals={pendingApprovals} />
        <main className="flex-1 overflow-y-auto scrollbar-slim bg-background">
          <div className="mx-auto w-full max-w-[1280px] p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
