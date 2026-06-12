import { notFound } from "next/navigation";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { FormField } from "@/types";
import {
  WorkflowForm,
  type WorkflowFormInitial,
} from "@/components/workflow/workflow-form";

export default async function EditWorkflowPage({
  params,
}: {
  params: { id: string };
}) {
  const me = await requireRole("ADMIN");

  const [workflow, users] = await Promise.all([
    prisma.workflow.findFirst({
      where: { id: params.id, organizationId: me.organizationId },
      include: {
        steps: { orderBy: { stepOrder: "asc" } },
        formTemplate: true,
      },
    }),
    prisma.user.findMany({
      where: { isActive: true, organizationId: me.organizationId },
      select: { id: true, name: true, role: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!workflow) notFound();

  const fields = (workflow.formTemplate?.fields as unknown as FormField[]) ?? [];

  const initial: WorkflowFormInitial = {
    id: workflow.id,
    name: workflow.name,
    description: workflow.description ?? "",
    isActive: workflow.isActive,
    steps: workflow.steps.map((s) => ({
      approverType: s.approverType,
      approverRole: s.approverRole ?? "",
      approverId: s.approverId ?? "",
      slaHours: s.slaHours,
      conditional: !!s.conditionField,
      conditionField: s.conditionField ?? "",
      conditionOperator: s.conditionOperator ?? "GT",
      conditionValue: s.conditionValue ?? "",
    })),
    fields: fields.map((f) => ({
      name: f.name,
      label: f.label,
      type: f.type,
      required: f.required,
      optionsText: (f.options ?? []).join(", "),
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Workflow</h1>
        <p className="text-muted-foreground">{workflow.name}</p>
      </div>
      <WorkflowForm users={users} initial={initial} />
    </div>
  );
}
