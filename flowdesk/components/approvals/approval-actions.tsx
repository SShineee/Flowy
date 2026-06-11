"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { approveStep, rejectStep } from "@/app/actions/approvals.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ApprovalActions({ requestStepId }: { requestStepId: string }) {
  const router = useRouter();
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [rejectComment, setRejectComment] = useState("");
  const [busy, setBusy] = useState(false);

  async function onApprove() {
    setBusy(true);
    const result = await approveStep({
      requestStepId,
      comment: comment.trim() || undefined,
    });
    setBusy(false);
    if (result.success) {
      toast.success("Permintaan disetujui.");
      setApproveOpen(false);
      router.push("/approvals");
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal menyetujui.");
    }
  }

  async function onReject() {
    if (rejectComment.trim().length < 3) {
      toast.error("Komentar penolakan wajib diisi (min. 3 karakter).");
      return;
    }
    setBusy(true);
    const result = await rejectStep({
      requestStepId,
      comment: rejectComment.trim(),
    });
    setBusy(false);
    if (result.success) {
      toast.success("Permintaan ditolak.");
      setRejectOpen(false);
      router.push("/approvals");
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal menolak.");
    }
  }

  return (
    <div className="flex gap-3">
      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogTrigger asChild>
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Setujui
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Setujui permintaan ini?</DialogTitle>
            <DialogDescription>
              Permintaan akan diteruskan ke langkah berikutnya (atau selesai
              jika ini langkah terakhir).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="approve-comment">Komentar (opsional)</Label>
            <Textarea
              id="approve-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Catatan untuk pemohon..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveOpen(false)}>
              Batal
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={onApprove}
              disabled={busy}
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Setujui
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogTrigger asChild>
          <Button variant="destructive">
            <XCircle className="h-4 w-4" />
            Tolak
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tolak permintaan ini?</DialogTitle>
            <DialogDescription>
              Seluruh permintaan akan ditolak dan pemohon diberi tahu. Komentar
              wajib diisi.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-comment">
              Alasan penolakan <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="reject-comment"
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              placeholder="Jelaskan alasan penolakan..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={onReject} disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Tolak Permintaan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
