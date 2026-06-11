"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  createWorkflow,
  updateWorkflow,
} from "@/app/actions/workflows.actions";
import { workflowSchema } from "@/lib/validations/workflow";
import type { FormFieldType } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface UserOption {
  id: string;
  name: string;
  role: string;
}

interface StepDraft {
  approverType: "ROLE" | "SPECIFIC_USER" | "DIRECT_MANAGER";
  approverRole: string;
  approverId: string;
  slaHours: number;
  conditional: boolean;
  conditionField: string;
  conditionOperator: string;
  conditionValue: string;
}

interface FieldDraft {
  name: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  optionsText: string;
}

export interface WorkflowFormInitial {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  steps: StepDraft[];
  fields: FieldDraft[];
}

const EMPTY_STEP: StepDraft = {
  approverType: "DIRECT_MANAGER",
  approverRole: "",
  approverId: "",
  slaHours: 24,
  conditional: false,
  conditionField: "",
  conditionOperator: "GT",
  conditionValue: "",
};

const EMPTY_FIELD: FieldDraft = {
  name: "",
  label: "",
  type: "text",
  required: true,
  optionsText: "",
};

const OPERATOR_LABELS: Record<string, string> = {
  GT: "> (lebih besar)",
  LT: "< (lebih kecil)",
  EQ: "= (sama dengan)",
  GTE: ">= (lebih besar/sama)",
  LTE: "<= (lebih kecil/sama)",
};

export function WorkflowForm({
  users,
  initial,
}: {
  users: UserOption[];
  initial?: WorkflowFormInitial;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [steps, setSteps] = useState<StepDraft[]>(
    initial?.steps ?? [{ ...EMPTY_STEP }]
  );
  const [fields, setFields] = useState<FieldDraft[]>(initial?.fields ?? []);
  const [submitting, setSubmitting] = useState(false);

  // ── steps helpers ────────────────────────────────────────────
  function patchStep(i: number, patch: Partial<StepDraft>) {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  }
  function moveStep(i: number, dir: -1 | 1) {
    setSteps((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  // ── fields helpers ───────────────────────────────────────────
  function patchField(i: number, patch: Partial<FieldDraft>) {
    setFields((prev) =>
      prev.map((f, idx) => (idx === i ? { ...f, ...patch } : f))
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const payload = {
      name,
      description: description || undefined,
      isActive,
      steps: steps.map((s, i) => ({
        stepOrder: i + 1,
        approverType: s.approverType,
        approverRole:
          s.approverType === "ROLE" && s.approverRole
            ? (s.approverRole as "ADMIN" | "APPROVER" | "REQUESTER" | "VIEWER")
            : null,
        approverId: s.approverType === "SPECIFIC_USER" ? s.approverId || null : null,
        slaHours: Number(s.slaHours) || 24,
        conditionField: s.conditional ? s.conditionField || null : null,
        conditionOperator: s.conditional
          ? (s.conditionOperator as "GT" | "LT" | "EQ" | "GTE" | "LTE") || null
          : null,
        conditionValue: s.conditional ? s.conditionValue || null : null,
      })),
      formFields: fields.map((f) => ({
        name: f.name,
        label: f.label,
        type: f.type,
        required: f.required,
        options:
          f.type === "select"
            ? f.optionsText
                .split(",")
                .map((o) => o.trim())
                .filter(Boolean)
            : undefined,
      })),
    };

    const parsed = workflowSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Form tidak valid");
      return;
    }

    setSubmitting(true);
    const result = initial
      ? await updateWorkflow(initial.id, parsed.data)
      : await createWorkflow(parsed.data);
    setSubmitting(false);

    if (result.success) {
      toast.success(initial ? "Workflow diperbarui." : "Workflow dibuat.");
      router.push("/admin/workflows");
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal menyimpan workflow.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {/* ── Workflow info ── */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informasi Workflow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="wf-name">
                Nama <span className="text-destructive">*</span>
              </Label>
              <Input
                id="wf-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="cth. Permintaan Pembelian"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wf-desc">Deskripsi</Label>
              <Textarea
                id="wf-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4"
              />
              Workflow aktif (bisa dipakai requester)
            </label>
          </CardContent>
        </Card>

        {/* ── Steps builder ── */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Langkah Persetujuan</CardTitle>
              <CardDescription>Urutan menentukan alur sekuensial</CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSteps((p) => [...p, { ...EMPTY_STEP }])}
            >
              <Plus className="h-4 w-4" />
              Tambah Langkah
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {steps.map((step, i) => (
              <div key={i} className="rounded-lg border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-medium">Langkah {i + 1}</p>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => moveStep(i, -1)}
                      disabled={i === 0}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => moveStep(i, 1)}
                      disabled={i === steps.length - 1}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() =>
                        setSteps((p) => p.filter((_, idx) => idx !== i))
                      }
                      disabled={steps.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Tipe Approver</Label>
                    <Select
                      value={step.approverType}
                      onValueChange={(v) =>
                        patchStep(i, {
                          approverType: v as StepDraft["approverType"],
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DIRECT_MANAGER">
                          Atasan langsung
                        </SelectItem>
                        <SelectItem value="SPECIFIC_USER">
                          Pengguna tertentu
                        </SelectItem>
                        <SelectItem value="ROLE">Berdasarkan role</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {step.approverType === "SPECIFIC_USER" && (
                    <div className="space-y-1.5">
                      <Label>Pengguna</Label>
                      <Select
                        value={step.approverId}
                        onValueChange={(v) => patchStep(i, { approverId: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih pengguna..." />
                        </SelectTrigger>
                        <SelectContent>
                          {users.map((u) => (
                            <SelectItem key={u.id} value={u.id}>
                              {u.name} ({u.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {step.approverType === "ROLE" && (
                    <div className="space-y-1.5">
                      <Label>Role</Label>
                      <Select
                        value={step.approverRole}
                        onValueChange={(v) => patchStep(i, { approverRole: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih role..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ADMIN">ADMIN</SelectItem>
                          <SelectItem value="APPROVER">APPROVER</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label>SLA (jam)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={step.slaHours}
                      onChange={(e) =>
                        patchStep(i, { slaHours: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>

                <Separator className="my-3" />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={step.conditional}
                    onChange={(e) =>
                      patchStep(i, { conditional: e.target.checked })
                    }
                    className="h-4 w-4"
                  />
                  Langkah kondisional (hanya jika kondisi terpenuhi)
                </label>

                {step.conditional && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label>Field formulir</Label>
                      <Input
                        placeholder="cth. amount"
                        value={step.conditionField}
                        onChange={(e) =>
                          patchStep(i, { conditionField: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Operator</Label>
                      <Select
                        value={step.conditionOperator}
                        onValueChange={(v) =>
                          patchStep(i, { conditionOperator: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(OPERATOR_LABELS).map(([k, label]) => (
                            <SelectItem key={k} value={k}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Nilai</Label>
                      <Input
                        placeholder="cth. 5000000"
                        value={step.conditionValue}
                        onChange={(e) =>
                          patchStep(i, { conditionValue: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* ── Form template builder ── */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Template Formulir</CardTitle>
              <CardDescription>
                Field yang diisi requester saat mengajukan
              </CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setFields((p) => [...p, { ...EMPTY_FIELD }])}
            >
              <Plus className="h-4 w-4" />
              Tambah Field
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Belum ada field. Tambahkan minimal satu agar formulir berguna.
              </p>
            )}
            {fields.map((field, i) => (
              <div key={i} className="rounded-lg border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-medium">Field {i + 1}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() =>
                      setFields((p) => p.filter((_, idx) => idx !== i))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Nama (snake_case)</Label>
                    <Input
                      placeholder="cth. amount"
                      value={field.name}
                      onChange={(e) => patchField(i, { name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Label</Label>
                    <Input
                      placeholder="cth. Estimasi Biaya"
                      value={field.label}
                      onChange={(e) => patchField(i, { label: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tipe</Label>
                    <Select
                      value={field.type}
                      onValueChange={(v) =>
                        patchField(i, { type: v as FormFieldType })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Teks</SelectItem>
                        <SelectItem value="number">Angka</SelectItem>
                        <SelectItem value="textarea">Teks panjang</SelectItem>
                        <SelectItem value="select">Pilihan</SelectItem>
                        <SelectItem value="date">Tanggal</SelectItem>
                        <SelectItem value="file">Berkas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {field.type === "select" && (
                  <div className="mt-3 space-y-1.5">
                    <Label>Opsi (pisahkan dengan koma)</Label>
                    <Input
                      placeholder="cth. Annual, Sick, Personal"
                      value={field.optionsText}
                      onChange={(e) =>
                        patchField(i, { optionsText: e.target.value })
                      }
                    />
                  </div>
                )}
                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) =>
                      patchField(i, { required: e.target.checked })
                    }
                    className="h-4 w-4"
                  />
                  Wajib diisi
                </label>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/workflows")}
          >
            Batal
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {initial ? "Simpan Perubahan" : "Buat Workflow"}
          </Button>
        </div>
      </div>

      {/* ── Live preview ── */}
      <div className="space-y-4">
        <Card className="sticky top-4">
          <CardHeader>
            <CardTitle className="text-lg">Pratinjau Formulir</CardTitle>
            <CardDescription>
              Seperti yang akan dilihat requester
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>
                Judul Permintaan <span className="text-destructive">*</span>
              </Label>
              <Input disabled placeholder="Judul..." />
            </div>
            {fields.map((f, i) => (
              <div key={i} className="space-y-1.5">
                <Label>
                  {f.label || `(field ${i + 1})`}{" "}
                  {f.required && <span className="text-destructive">*</span>}
                </Label>
                {f.type === "textarea" ? (
                  <Textarea disabled rows={3} />
                ) : f.type === "select" ? (
                  <Select disabled>
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          f.optionsText
                            ? f.optionsText.split(",")[0]?.trim()
                            : "Pilih..."
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__preview">Pratinjau</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    disabled
                    type={
                      f.type === "number"
                        ? "number"
                        : f.type === "date"
                          ? "date"
                          : f.type === "file"
                            ? "file"
                            : "text"
                    }
                  />
                )}
              </div>
            ))}
            <Separator />
            <div className="text-sm text-muted-foreground">
              <p className="mb-1 font-medium text-foreground">Alur persetujuan:</p>
              <ol className="list-inside list-decimal space-y-0.5">
                {steps.map((s, i) => (
                  <li key={i}>
                    {s.approverType === "DIRECT_MANAGER"
                      ? "Atasan langsung"
                      : s.approverType === "ROLE"
                        ? `Role ${s.approverRole || "?"}`
                        : users.find((u) => u.id === s.approverId)?.name ??
                          "Pengguna ?"}
                    {s.conditional &&
                      ` — jika ${s.conditionField || "?"} ${
                        s.conditionOperator
                      } ${s.conditionValue || "?"}`}
                  </li>
                ))}
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
