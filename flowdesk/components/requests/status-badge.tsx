import type { RequestStatus, RequestStepStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

type AnyStatus = RequestStatus | RequestStepStatus;

const CONFIG: Record<
  AnyStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "outline" }
> = {
  DRAFT: { label: "Draf", variant: "secondary" },
  PENDING: { label: "Menunggu", variant: "warning" },
  APPROVED: { label: "Disetujui", variant: "success" },
  REJECTED: { label: "Ditolak", variant: "destructive" },
  CANCELLED: { label: "Dibatalkan", variant: "outline" },
  DELEGATED: { label: "Didelegasikan", variant: "secondary" },
  SKIPPED: { label: "Dilewati", variant: "outline" },
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  const { label, variant } = CONFIG[status] ?? {
    label: status,
    variant: "outline" as const,
  };
  return <Badge variant={variant}>{label}</Badge>;
}
