"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { Prisma, type Request } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { notify } from "@/lib/notifications";
import { determineNextAssignee } from "@/lib/workflow-engine";
import { createRequestSchema } from "@/lib/validations/request";
import type { ActionResult } from "@/types";

export async function createRequest(
  input: unknown
): Promise<ActionResult<Request>> {
  const session = await getServerSession(authOptions);
  if (!session) return { success: false, error: "Unauthorized" };

  const parsed = createRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }
  const { workflowId, title, formData } = parsed.data;

  const orgId = session.user.organizationId;

  try {
    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId, organizationId: orgId },
      include: { steps: { orderBy: { stepOrder: "asc" } } },
    });
    if (!workflow || !workflow.isActive) {
      return { success: false, error: "Workflow tidak ditemukan atau nonaktif" };
    }

    // Resolve the first applicable step (conditions may skip leading steps).
    const next = await determineNextAssignee(
      workflowId,
      1,
      session.user.id,
      formData,
      orgId
    );

    const request = await prisma.request.create({
      data: {
        workflowId,
        organizationId: orgId,
        requesterId: session.user.id,
        title,
        formData: formData as Prisma.InputJsonValue,
        status: next.nextStepOrder ? "PENDING" : "APPROVED",
        currentStepOrder: next.nextStepOrder ?? 1,
      },
    });

    // Record SKIPPED steps so the timeline stays complete.
    for (const order of next.skippedStepOrders) {
      const ws = workflow.steps.find((s) => s.stepOrder === order);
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
      const ws = workflow.steps.find((s) => s.stepOrder === next.nextStepOrder);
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
      if (next.assigneeId) {
        await notify(
          next.assigneeId,
          orgId,
          "APPROVAL_REQUESTED",
          "Permintaan baru menunggu persetujuan",
          `${session.user.name ?? "Seorang requester"} mengajukan "${title}" (${workflow.name}).`,
          `/approvals`
        );
      }
    } else {
      // No applicable steps at all — auto-approved.
      await notify(
        session.user.id,
        orgId,
        "REQUEST_APPROVED",
        "Permintaan disetujui",
        `Permintaan "${title}" disetujui otomatis (tidak ada langkah yang berlaku).`,
        `/requests/${request.id}`
      );
    }

    await createAuditLog(session.user.id, orgId, "CREATE", "Request", request.id, {
      title,
      workflowId,
    });

    revalidatePath("/requests");
    revalidatePath("/approvals");
    return { success: true, data: request };
  } catch (e) {
    console.error("createRequest failed:", e);
    return { success: false, error: "Gagal membuat permintaan" };
  }
}

export async function cancelRequest(
  requestId: string
): Promise<ActionResult<Request>> {
  const session = await getServerSession(authOptions);
  if (!session) return { success: false, error: "Unauthorized" };

  try {
    const request = await prisma.request.findFirst({
      where: { id: requestId, organizationId: session.user.organizationId },
    });
    if (!request) return { success: false, error: "Permintaan tidak ditemukan" };
    if (request.requesterId !== session.user.id && session.user.role !== "ADMIN") {
      return { success: false, error: "Tidak diizinkan" };
    }
    if (request.status !== "PENDING" && request.status !== "DRAFT") {
      return { success: false, error: "Permintaan sudah diproses" };
    }

    const updated = await prisma.request.update({
      where: { id: requestId },
      data: { status: "CANCELLED" },
    });
    await prisma.requestStep.updateMany({
      where: { requestId, status: "PENDING" },
      data: { status: "SKIPPED", actionAt: new Date() },
    });

    await createAuditLog(
      session.user.id,
      session.user.organizationId,
      "UPDATE",
      "Request",
      requestId,
      { action: "cancel" }
    );
    revalidatePath("/requests");
    revalidatePath("/approvals");
    return { success: true, data: updated };
  } catch (e) {
    console.error("cancelRequest failed:", e);
    return { success: false, error: "Gagal membatalkan permintaan" };
  }
}
