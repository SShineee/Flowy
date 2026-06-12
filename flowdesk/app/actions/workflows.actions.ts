"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { Prisma, type Workflow } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { workflowSchema } from "@/lib/validations/workflow";
import type { ActionResult } from "@/types";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session) return { session: null, error: "Unauthorized" };
  if (session.user.role !== "ADMIN")
    return { session: null, error: "Hanya admin yang diizinkan" };
  return { session, error: null };
}

export async function createWorkflow(
  input: unknown
): Promise<ActionResult<Workflow>> {
  const { session, error } = await requireAdmin();
  if (!session) return { success: false, error: error ?? "Unauthorized" };

  const parsed = workflowSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }
  const { name, description, isActive, steps, formFields } = parsed.data;

  try {
    const workflow = await prisma.workflow.create({
      data: {
        name,
        description,
        isActive,
        createdById: session.user.id,
        organizationId: session.user.organizationId,
        steps: {
          create: steps.map((s, i) => ({
            stepOrder: i + 1,
            approverType: s.approverType,
            approverRole: s.approverType === "ROLE" ? s.approverRole : null,
            approverId:
              s.approverType === "SPECIFIC_USER" ? s.approverId : null,
            slaHours: s.slaHours,
            conditionField: s.conditionField || null,
            conditionOperator: s.conditionOperator || null,
            conditionValue: s.conditionValue || null,
          })),
        },
        formTemplate: {
          create: { fields: formFields as unknown as Prisma.InputJsonValue },
        },
      },
    });

    await createAuditLog(
      session.user.id,
      session.user.organizationId,
      "CREATE",
      "Workflow",
      workflow.id,
      { name }
    );
    revalidatePath("/admin/workflows");
    return { success: true, data: workflow };
  } catch (e) {
    console.error("createWorkflow failed:", e);
    return { success: false, error: "Gagal membuat workflow" };
  }
}

export async function updateWorkflow(
  workflowId: string,
  input: unknown
): Promise<ActionResult<Workflow>> {
  const { session, error } = await requireAdmin();
  if (!session) return { success: false, error: error ?? "Unauthorized" };

  const parsed = workflowSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }
  const { name, description, isActive, steps, formFields } = parsed.data;

  try {
    const workflow = await prisma.$transaction(async (tx) => {
      // Tenant ownership guard — workflow must belong to the caller's org.
      const owned = await tx.workflow.findFirst({
        where: { id: workflowId, organizationId: session.user.organizationId },
        select: { id: true },
      });
      if (!owned) throw new Error("NOT_FOUND");

      // Replacing steps fails (FK) when requests already reference them.
      const usedSteps = await tx.requestStep.count({
        where: { workflowStep: { workflowId } },
      });
      if (usedSteps > 0) {
        throw new Error("WORKFLOW_IN_USE");
      }

      await tx.workflowStep.deleteMany({ where: { workflowId } });
      const updated = await tx.workflow.update({
        where: { id: workflowId },
        data: {
          name,
          description,
          isActive,
          steps: {
            create: steps.map((s, i) => ({
              stepOrder: i + 1,
              approverType: s.approverType,
              approverRole: s.approverType === "ROLE" ? s.approverRole : null,
              approverId:
                s.approverType === "SPECIFIC_USER" ? s.approverId : null,
              slaHours: s.slaHours,
              conditionField: s.conditionField || null,
              conditionOperator: s.conditionOperator || null,
              conditionValue: s.conditionValue || null,
            })),
          },
          formTemplate: {
            upsert: {
              create: { fields: formFields as unknown as Prisma.InputJsonValue },
              update: { fields: formFields as unknown as Prisma.InputJsonValue },
            },
          },
        },
      });
      return updated;
    });

    await createAuditLog(
      session.user.id,
      session.user.organizationId,
      "UPDATE",
      "Workflow",
      workflowId,
      { name }
    );
    revalidatePath("/admin/workflows");
    revalidatePath(`/admin/workflows/${workflowId}`);
    return { success: true, data: workflow };
  } catch (e) {
    if (e instanceof Error && e.message === "WORKFLOW_IN_USE") {
      return {
        success: false,
        error:
          "Workflow sudah dipakai request — langkah tidak bisa diubah. Nonaktifkan dan buat workflow baru.",
      };
    }
    if (e instanceof Error && e.message === "NOT_FOUND") {
      return { success: false, error: "Workflow tidak ditemukan" };
    }
    console.error("updateWorkflow failed:", e);
    return { success: false, error: "Gagal memperbarui workflow" };
  }
}

export async function toggleWorkflowActive(
  workflowId: string
): Promise<ActionResult<Workflow>> {
  const { session, error } = await requireAdmin();
  if (!session) return { success: false, error: error ?? "Unauthorized" };

  try {
    const existing = await prisma.workflow.findFirst({
      where: { id: workflowId, organizationId: session.user.organizationId },
    });
    if (!existing) return { success: false, error: "Workflow tidak ditemukan" };

    const workflow = await prisma.workflow.update({
      where: { id: workflowId },
      data: { isActive: !existing.isActive },
    });

    await createAuditLog(
      session.user.id,
      session.user.organizationId,
      "UPDATE",
      "Workflow",
      workflowId,
      { isActive: workflow.isActive }
    );
    revalidatePath("/admin/workflows");
    return { success: true, data: workflow };
  } catch (e) {
    console.error("toggleWorkflowActive failed:", e);
    return { success: false, error: "Gagal mengubah status workflow" };
  }
}

export async function deleteWorkflow(
  workflowId: string
): Promise<ActionResult<Workflow>> {
  const { session, error } = await requireAdmin();
  if (!session) return { success: false, error: error ?? "Unauthorized" };

  try {
    const owned = await prisma.workflow.findFirst({
      where: { id: workflowId, organizationId: session.user.organizationId },
      select: { id: true },
    });
    if (!owned) return { success: false, error: "Workflow tidak ditemukan" };

    const requestCount = await prisma.request.count({ where: { workflowId } });
    if (requestCount > 0) {
      return {
        success: false,
        error: "Workflow punya request terkait — nonaktifkan saja.",
      };
    }

    const workflow = await prisma.workflow.delete({
      where: { id: workflowId },
    });

    await createAuditLog(
      session.user.id,
      session.user.organizationId,
      "DELETE",
      "Workflow",
      workflowId,
      { name: workflow.name }
    );
    revalidatePath("/admin/workflows");
    return { success: true, data: workflow };
  } catch (e) {
    console.error("deleteWorkflow failed:", e);
    return { success: false, error: "Gagal menghapus workflow" };
  }
}
