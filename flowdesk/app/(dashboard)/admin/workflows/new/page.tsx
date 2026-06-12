import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { WorkflowForm } from "@/components/workflow/workflow-form";

export default async function NewWorkflowPage() {
  const me = await requireRole("ADMIN");

  const users = await prisma.user.findMany({
    where: { isActive: true, organizationId: me.organizationId },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Workflow Baru</h1>
        <p className="text-muted-foreground">
          Susun langkah persetujuan dan formulir tanpa menulis kode.
        </p>
      </div>
      <WorkflowForm users={users} />
    </div>
  );
}
