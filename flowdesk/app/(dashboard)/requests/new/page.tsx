import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { FormField } from "@/types";
import {
  NewRequestForm,
  type WorkflowOption,
} from "@/components/requests/new-request-form";

export default async function NewRequestPage() {
  const user = await requireUser();

  const workflows = await prisma.workflow.findMany({
    where: { isActive: true, organizationId: user.organizationId },
    include: { formTemplate: true },
    orderBy: { name: "asc" },
  });

  const options: WorkflowOption[] = workflows.map((wf) => ({
    id: wf.id,
    name: wf.name,
    description: wf.description,
    fields: (wf.formTemplate?.fields as unknown as FormField[]) ?? [],
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Permintaan Baru</h1>
        <p className="text-muted-foreground">
          Pilih jenis workflow, lalu lengkapi formulirnya.
        </p>
      </div>
      <NewRequestForm workflows={options} />
    </div>
  );
}
