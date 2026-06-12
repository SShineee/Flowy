import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import type { FormField } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/requests/status-badge";
import { RequestTimeline } from "@/components/requests/request-timeline";

export default async function RequestDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();

  const request = await prisma.request.findFirst({
    where: { id: params.id, organizationId: user.organizationId },
    include: {
      workflow: { include: { formTemplate: true } },
      requester: { include: { department: true } },
      steps: { include: { workflowStep: true, assignee: true } },
    },
  });

  if (!request) notFound();
  // Requesters can only open their own requests; approvers/admins may view all.
  if (
    request.requesterId !== user.id &&
    user.role !== "ADMIN" &&
    user.role !== "APPROVER"
  ) {
    notFound();
  }

  const fields =
    (request.workflow.formTemplate?.fields as unknown as FormField[]) ?? [];
  const formData = (request.formData ?? {}) as Record<string, unknown>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{request.title}</h1>
          <p className="text-muted-foreground">
            {request.workflow.name} · diajukan {formatDate(request.createdAt)}{" "}
            oleh {request.requester.name}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Data Formulir</CardTitle>
            <CardDescription>Isian yang diajukan pemohon</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {fields.length === 0 && (
              <p className="text-sm text-muted-foreground">Tidak ada data.</p>
            )}
            {fields.map((f) => (
              <div key={f.name}>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {f.label}
                </p>
                <p className="text-sm">
                  {formData[f.name] === undefined ||
                  formData[f.name] === null ||
                  String(formData[f.name]) === ""
                    ? "—"
                    : f.type === "number"
                      ? Number(formData[f.name]).toLocaleString("id-ID")
                      : String(formData[f.name])}
                </p>
                <Separator className="mt-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Linimasa Persetujuan</CardTitle>
            <CardDescription>Status setiap langkah</CardDescription>
          </CardHeader>
          <CardContent>
            {request.steps.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Belum ada langkah.
              </p>
            ) : (
              <RequestTimeline
                steps={request.steps}
                currentStepOrder={request.currentStepOrder}
                requestStatus={request.status}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
