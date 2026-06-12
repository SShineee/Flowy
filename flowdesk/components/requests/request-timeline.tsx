import {
  CheckCircle2,
  XCircle,
  Clock,
  SkipForward,
  Circle,
  UserRound,
} from "lucide-react";
import type { Prisma } from "@prisma/client";
import { cn, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/requests/status-badge";

type TimelineStep = Prisma.RequestStepGetPayload<{
  include: { workflowStep: true; assignee: true };
}>;

const APPROVER_TYPE_LABELS: Record<string, string> = {
  ROLE: "Berdasarkan role",
  SPECIFIC_USER: "Pengguna tertentu",
  DIRECT_MANAGER: "Atasan langsung",
};

function StepIcon({ status, isCurrent }: { status: string; isCurrent: boolean }) {
  if (status === "APPROVED")
    return <CheckCircle2 className="h-5 w-5 text-success" />;
  if (status === "REJECTED")
    return <XCircle className="h-5 w-5 text-destructive" />;
  if (status === "SKIPPED")
    return <SkipForward className="h-5 w-5 text-muted-foreground" />;
  if (status === "PENDING" && isCurrent)
    return <Clock className="h-5 w-5 text-warning" />;
  return <Circle className="h-5 w-5 text-muted-foreground" />;
}

export function RequestTimeline({
  steps,
  currentStepOrder,
  requestStatus,
}: {
  steps: TimelineStep[];
  currentStepOrder: number;
  requestStatus: string;
}) {
  const sorted = [...steps].sort(
    (a, b) => a.workflowStep.stepOrder - b.workflowStep.stepOrder
  );

  return (
    <ol className="space-y-0">
      {sorted.map((step, idx) => {
        const isCurrent =
          requestStatus === "PENDING" &&
          step.status === "PENDING" &&
          step.workflowStep.stepOrder === currentStepOrder;

        return (
          <li key={step.id} className="relative flex gap-4 pb-6 last:pb-0">
            {idx < sorted.length - 1 && (
              <span className="absolute left-[9px] top-7 h-full w-0.5 bg-border" />
            )}
            <div className="relative z-10 bg-card">
              <StepIcon status={step.status} isCurrent={isCurrent} />
            </div>
            <div
              className={cn(
                "flex-1 rounded-lg border p-3 transition-colors",
                isCurrent && "border-warning/40 bg-warning/10"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  Langkah {step.workflowStep.stepOrder} —{" "}
                  {APPROVER_TYPE_LABELS[step.workflowStep.approverType] ??
                    step.workflowStep.approverType}
                </p>
                <StatusBadge status={step.status} />
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <UserRound className="h-3.5 w-3.5" />
                {step.assignee?.name ?? "—"}
              </div>
              {step.comment && (
                <p className="mt-2 rounded bg-muted px-2 py-1 text-sm">
                  &ldquo;{step.comment}&rdquo;
                </p>
              )}
              {step.actionAt && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDateTime(step.actionAt)}
                </p>
              )}
              {isCurrent && (
                <p className="mt-1 text-xs font-medium text-warning">
                  Langkah saat ini — menunggu tindakan
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
