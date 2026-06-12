import Link from "next/link";
import { Plus } from "lucide-react";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  WorkflowActiveToggle,
  WorkflowRowActions,
} from "@/components/workflow/workflow-row-actions";

export default async function WorkflowsPage() {
  const user = await requireRole("ADMIN");

  const workflows = await prisma.workflow.findMany({
    where: { organizationId: user.organizationId },
    include: {
      _count: { select: { steps: true } },
      requests: {
        where: { status: "PENDING" },
        select: { id: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Workflow</h1>
          <p className="text-muted-foreground">
            Kelola alur persetujuan yang tersedia untuk requester.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/workflows/new">
            <Plus className="h-4 w-4" />
            Workflow Baru
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {workflows.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">
              Belum ada workflow. Buat yang pertama!
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead className="text-center">Jumlah Langkah</TableHead>
                  <TableHead className="text-center">Request Aktif</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflows.map((wf) => (
                  <TableRow key={wf.id}>
                    <TableCell>
                      <Link
                        href={`/admin/workflows/${wf.id}`}
                        className="font-medium hover:underline"
                      >
                        {wf.name}
                      </Link>
                      {wf.description && (
                        <p className="text-xs text-muted-foreground">
                          {wf.description}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {wf._count.steps}
                    </TableCell>
                    <TableCell className="text-center">
                      {wf.requests.length}
                    </TableCell>
                    <TableCell>
                      <WorkflowActiveToggle
                        workflowId={wf.id}
                        isActive={wf.isActive}
                      />
                    </TableCell>
                    <TableCell>
                      <WorkflowRowActions workflowId={wf.id} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
