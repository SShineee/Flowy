import { notFound } from "next/navigation";
import { requireRole } from "@/lib/session";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { StatusBadge } from "@/components/requests/status-badge";
import { RequestTimeline } from "@/components/requests/request-timeline";
import { ApprovalActions } from "@/components/approvals/approval-actions";

export default async function ApprovalDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireRole("ADMIN", "APPROVER");

  const step = await prisma.requestStep.findFirst({
    where: { id: params.id, request: { organizationId: user.organizationId } },
    include: {
      workflowStep: true,
      request: {
        include: {
          workflow: { include: { formTemplate: true } },
          requester: { include: { department: true } },
          steps: { include: { workflowStep: true, assignee: true } },
        },
      },
    },
  });

  if (!step) notFound();
  if (step.assigneeId !== user.id && user.role !== "ADMIN") notFound();

  const request = step.request;
  const fields =
    (request.workflow.formTemplate?.fields as unknown as FormField[]) ?? [];
  const formData = (request.formData ?? {}) as Record<string, unknown>;
  const actionable =
    step.status === "PENDING" && request.status === "PENDING";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{request.title}</h1>
          <p className="text-muted-foreground">
            {request.workflow.name} · Langkah {step.workflowStep.stepOrder} ·
            SLA {step.workflowStep.slaHours} jam
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      {!actionable && (
        <Alert>
          <AlertTitle>Langkah ini sudah diproses</AlertTitle>
          <AlertDescription>
            Status langkah: <StatusBadge status={step.status} />
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Info Pemohon</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>
                <span className="text-muted-foreground">Nama: </span>
                {request.requester.name}
              </p>
              <p>
                <span className="text-muted-foreground">Departemen: </span>
                {request.requester.department?.name ?? "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Diajukan: </span>
                {formatDate(request.createdAt)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Data Formulir</CardTitle>
              <CardDescription>Periksa sebelum mengambil tindakan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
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

          {actionable && <ApprovalActions requestStepId={step.id} />}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Linimasa Persetujuan</CardTitle>
          </CardHeader>
          <CardContent>
            <RequestTimeline
              steps={request.steps}
              currentStepOrder={request.currentStepOrder}
              requestStatus={request.status}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
