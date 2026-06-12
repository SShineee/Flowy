"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import type { RequestStep } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { notify } from "@/lib/notifications";
import { determineNextAssignee } from "@/lib/workflow-engine";
import {
  approveStepSchema,
  rejectStepSchema,
} from "@/lib/validations/request";
import type { ActionResult } from "@/types";

async function loadStepForAction(
  requestStepId: string,
  userId: string,
  role: string,
  organizationId: string
) {
  const step = await prisma.requestStep.findFirst({
    where: { id: requestStepId, request: { organizationId } },
    include: {
      workflowStep: true,
      request: {
        include: {
          workflow: { include: { steps: { orderBy: { stepOrder: "asc" } } } },
          requester: true,
        },
      },
    },
  });
  if (!step) return { step: null, error: "Langkah tidak ditemukan" };
  if (step.status !== "PENDING") return { step: null, error: "Langkah sudah diproses" };
  if (step.request.status !== "PENDING")
    return { step: null, error: "Permintaan sudah selesai diproses" };
  if (step.assigneeId !== userId && role !== "ADMIN")
    return { step: null, error: "Anda bukan assignee langkah ini" };
  return { step, error: null };
}

export async function approveStep(
  input: unknown
): Promise<ActionResult<RequestStep>> {
  const session = await getServerSession(authOptions);
  if (!session) return { success: false, error: "Unauthorized" };

  const parsed = approveStepSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }
  const { requestStepId, comment } = parsed.data;

  try {
    const orgId = session.user.organizationId;
    const { step, error } = await loadStepForAction(
      requestStepId,
      session.user.id,
      session.user.role,
      orgId
    );
    if (!step) return { success: false, error: error ?? "Tidak valid" };

    const updated = await prisma.requestStep.update({
      where: { id: step.id },
      data: { status: "APPROVED", comment: comment ?? null, actionAt: new Date() },
    });

    const request = step.request;
    const formData = (request.formData ?? {}) as Record<string, unknown>;

    const next = await determineNextAssignee(
      request.workflowId,
      step.workflowStep.stepOrder + 1,
      request.requesterId,
      formData,
      orgId
    );

    // Record steps skipped between this and the next applicable one.
    for (const order of next.skippedStepOrders) {
      const ws = request.workflow.steps.find((s) => s.stepOrder === order);
      if (ws) {
        await prisma.requestStep.create({
          data: {
            requestId: request.id,
            workflowStepId: ws.id,
            status: "SKIPPED",
            actionAt: new Date(),
            comment: "Dilewati otomatis (kondisi tidak terpenuhi)",
          },
        });
      }
    }

    if (next.nextStepOrder) {
      const ws = request.workflow.steps.find(
        (s) => s.stepOrder === next.nextStepOrder
      );
      if (ws) {
        await prisma.requestStep.create({
          data: {
            requestId: request.id,
            workflowStepId: ws.id,
            assigneeId: next.assigneeId,
            status: "PENDING",
          },
        });
      }
      await prisma.request.update({
        where: { id: request.id },
        data: { currentStepOrder: next.nextStepOrder },
      });
      if (next.assigneeId) {
        await notify(
          next.assigneeId,
          orgId,
          "APPROVAL_REQUESTED",
          "Permintaan menunggu persetujuan Anda",
          `"${request.title}" (${request.workflow.name}) sampai di langkah Anda.`,
          `/approvals`
        );
      }
    } else {
      await prisma.request.update({
        where: { id: request.id },
        data: { status: "APPROVED" },
      });
      await notify(
        request.requesterId,
        orgId,
        "REQUEST_APPROVED",
        "Permintaan disetujui",
        `Permintaan "${request.title}" telah disetujui sepenuhnya.`,
        `/requests/${request.id}`
      );
    }

    await createAuditLog(session.user.id, orgId, "APPROVE", "RequestStep", step.id, {
      requestId: request.id,
      stepOrder: step.workflowStep.stepOrder,
    });

    revalidatePath("/approvals");
    revalidatePath("/requests");
    revalidatePath(`/requests/${request.id}`);
    return { success: true, data: updated };
  } catch (e) {
    console.error("approveStep failed:", e);
    return { success: false, error: "Gagal menyetujui langkah" };
  }
}

export async function rejectStep(
  input: unknown
): Promise<ActionResult<RequestStep>> {
  const session = await getServerSession(authOptions);
  if (!session) return { success: false, error: "Unauthorized" };

  const parsed = rejectStepSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }
  const { requestStepId, comment } = parsed.data;

  try {
    const orgId = session.user.organizationId;
    const { step, error } = await loadStepForAction(
      requestStepId,
      session.user.id,
      session.user.role,
      orgId
    );
    if (!step) return { success: false, error: error ?? "Tidak valid" };

    const updated = await prisma.requestStep.update({
      where: { id: step.id },
      data: { status: "REJECTED", comment, actionAt: new Date() },
    });

    await prisma.request.update({
      where: { id: step.request.id },
      data: { status: "REJECTED" },
    });

    // Cancel any other pending steps on this request.
    await prisma.requestStep.updateMany({
      where: {
        requestId: step.request.id,
        status: "PENDING",
        id: { not: step.id },
      },
      data: { status: "SKIPPED", actionAt: new Date() },
    });

    await notify(
      step.request.requesterId,
      orgId,
      "REQUEST_REJECTED",
      "Permintaan ditolak",
      `Permintaan "${step.request.title}" ditolak: ${comment}`,
      `/requests/${step.request.id}`
    );

    await createAuditLog(session.user.id, orgId, "REJECT", "RequestStep", step.id, {
      requestId: step.request.id,
      comment,
    });

    revalidatePath("/approvals");
    revalidatePath("/requests");
    revalidatePath(`/requests/${step.request.id}`);
    return { success: true, data: updated };
  } catch (e) {
    console.error("rejectStep failed:", e);
    return { success: false, error: "Gagal menolak langkah" };
  }
}
