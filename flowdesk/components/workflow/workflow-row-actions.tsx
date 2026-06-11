"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Power, Trash2 } from "lucide-react";
import {
  deleteWorkflow,
  toggleWorkflowActive,
} from "@/app/actions/workflows.actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function WorkflowActiveToggle({
  workflowId,
  isActive,
}: {
  workflowId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onToggle() {
    setBusy(true);
    const result = await toggleWorkflowActive(workflowId);
    setBusy(false);
    if (result.success) {
      toast.success(
        result.data?.isActive ? "Workflow diaktifkan." : "Workflow dinonaktifkan."
      );
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal mengubah status.");
    }
  }

  return (
    <button
      onClick={onToggle}
      disabled={busy}
      title="Klik untuk mengubah status"
      className="disabled:opacity-50"
    >
      <Badge variant={isActive ? "success" : "outline"} className="gap-1">
        <Power className="h-3 w-3" />
        {isActive ? "Aktif" : "Nonaktif"}
      </Badge>
    </button>
  );
}

export function WorkflowRowActions({ workflowId }: { workflowId: string }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    setBusy(true);
    const result = await deleteWorkflow(workflowId);
    setBusy(false);
    setConfirmOpen(false);
    if (result.success) {
      toast.success("Workflow dihapus.");
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal menghapus workflow.");
    }
  }

  return (
    <div className="flex justify-end gap-1">
      <Button asChild variant="ghost" size="icon" className="h-8 w-8">
        <Link href={`/admin/workflows/${workflowId}`} title="Edit">
          <Pencil className="h-4 w-4" />
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-destructive"
        title="Hapus"
        onClick={() => setConfirmOpen(true)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus workflow ini?</DialogTitle>
            <DialogDescription>
              Tindakan ini tidak bisa dibatalkan. Workflow dengan request
              terkait tidak bisa dihapus.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={onDelete} disabled={busy}>
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
