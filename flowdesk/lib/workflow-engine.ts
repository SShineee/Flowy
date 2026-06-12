import type { ConditionOperator, WorkflowStep } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Core routing logic: given a workflow and a step order, decide who should
 * action that step — skipping conditional steps whose condition is not met.
 */

export interface NextAssigneeResult {
  /** Resolved assignee for the step at `nextStepOrder` (null when none/complete). */
  assigneeId: string | null;
  /** The step order that should become active, or null when the workflow is complete. */
  nextStepOrder: number | null;
  /** True when the step at the REQUESTED stepOrder was skipped by its condition. */
  shouldSkip: boolean;
  /** Step orders that were skipped while resolving (for SKIPPED timeline records). */
  skippedStepOrders: number[];
}

/** Compare a form value against a condition value using the step operator. */
export function evaluateCondition(
  fieldValue: unknown,
  operator: ConditionOperator,
  conditionValue: string
): boolean {
  const a = Number(fieldValue);
  const b = Number(conditionValue);

  switch (operator) {
    case "GT":
      return a > b;
    case "LT":
      return a < b;
    case "GTE":
      return a >= b;
    case "LTE":
      return a <= b;
    case "EQ":
      // Numeric compare when both sides are numbers, else string equality.
      if (!Number.isNaN(a) && !Number.isNaN(b)) return a === b;
      return String(fieldValue ?? "") === conditionValue;
    default:
      return false;
  }
}

/** Whether a step applies to a request given its form data. */
export function stepApplies(
  step: Pick<
    WorkflowStep,
    "conditionField" | "conditionOperator" | "conditionValue"
  >,
  formData: Record<string, unknown>
): boolean {
  if (!step.conditionField || !step.conditionOperator) return true;
  return evaluateCondition(
    formData[step.conditionField],
    step.conditionOperator,
    step.conditionValue ?? ""
  );
}

/** Resolve who should action a single step (scoped to the organization). */
export async function resolveStepAssignee(
  step: WorkflowStep,
  requesterId: string,
  organizationId: string
): Promise<string | null> {
  switch (step.approverType) {
    case "SPECIFIC_USER":
      return step.approverId ?? null;
    case "DIRECT_MANAGER": {
      const requester = await prisma.user.findUnique({
        where: { id: requesterId },
        select: { managerId: true },
      });
      return requester?.managerId ?? null;
    }
    case "ROLE": {
      if (!step.approverRole) return null;
      const user = await prisma.user.findFirst({
        where: { role: step.approverRole, isActive: true, organizationId },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      return user?.id ?? null;
    }
    default:
      return null;
  }
}

/**
 * Determine the assignee for the step at `stepOrder` in a workflow.
 *
 * - If the step's condition fails, it is skipped and the next steps are
 *   evaluated in order (their orders are returned in `skippedStepOrders`).
 * - Returns `{ assigneeId: null, nextStepOrder: null }` when there are no
 *   more applicable steps (i.e. the workflow is complete).
 * - When the resolved step exists but no user matches (e.g. requester has no
 *   manager), falls back to the first active ADMIN so requests never stall.
 */
export async function determineNextAssignee(
  workflowId: string,
  stepOrder: number,
  requesterId: string,
  formData: Record<string, unknown>,
  organizationId: string
): Promise<NextAssigneeResult> {
  const steps = await prisma.workflowStep.findMany({
    where: { workflowId, workflow: { organizationId } },
    orderBy: { stepOrder: "asc" },
  });

  const skippedStepOrders: number[] = [];
  let shouldSkip = false;

  for (const step of steps) {
    if (step.stepOrder < stepOrder) continue;

    if (!stepApplies(step, formData)) {
      if (step.stepOrder === stepOrder) shouldSkip = true;
      skippedStepOrders.push(step.stepOrder);
      continue;
    }

    let assigneeId = await resolveStepAssignee(step, requesterId, organizationId);
    if (!assigneeId) {
      const fallbackAdmin = await prisma.user.findFirst({
        where: { role: "ADMIN", isActive: true, organizationId },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      assigneeId = fallbackAdmin?.id ?? null;
    }

    return {
      assigneeId,
      nextStepOrder: step.stepOrder,
      shouldSkip,
      skippedStepOrders,
    };
  }

  return {
    assigneeId: null,
    nextStepOrder: null,
    shouldSkip,
    skippedStepOrders,
  };
}
