"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Workflow as WorkflowIcon } from "lucide-react";
import { createRequest } from "@/app/actions/requests.actions";
import type { FormField } from "@/types";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface WorkflowOption {
  id: string;
  name: string;
  description: string | null;
  fields: FormField[];
}

export function NewRequestForm({ workflows }: { workflows: WorkflowOption[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<WorkflowOption | null>(null);
  const [title, setTitle] = useState("");
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function setValue(name: string, value: unknown) {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function validate(): boolean {
    if (!selected) return false;
    const next: Record<string, string> = {};
    if (title.trim().length < 3) {
      next.__title = "Judul minimal 3 karakter";
    }
    for (const field of selected.fields) {
      if (!field.required) continue;
      const v = values[field.name];
      if (v === undefined || v === null || String(v).trim() === "") {
        next[field.name] = `${field.label} wajib diisi`;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    if (!validate()) {
      toast.error("Periksa kembali isian formulir.");
      return;
    }

    setSubmitting(true);
    const result = await createRequest({
      workflowId: selected.id,
      title,
      formData: values,
    });
    setSubmitting(false);

    if (result.success && result.data) {
      toast.success("Permintaan berhasil diajukan.");
      router.push(`/requests/${result.data.id}`);
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal mengajukan permintaan.");
    }
  }

  // ── Step 1: choose a workflow ────────────────────────────────
  if (!selected) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {workflows.length === 0 && (
          <p className="col-span-full py-12 text-center text-muted-foreground">
            Tidak ada workflow aktif. Hubungi admin.
          </p>
        )}
        {workflows.map((wf) => (
          <Card
            key={wf.id}
            role="button"
            tabIndex={0}
            className="cursor-pointer transition-colors hover:border-primary"
            onClick={() => setSelected(wf)}
            onKeyDown={(e) => e.key === "Enter" && setSelected(wf)}
          >
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                <WorkflowIcon className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">{wf.name}</CardTitle>
              <CardDescription>{wf.description ?? "—"}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    );
  }

  // ── Step 2: dynamic form ─────────────────────────────────────
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <Button
          variant="ghost"
          size="sm"
          className="w-fit -ml-2 mb-1"
          onClick={() => setSelected(null)}
        >
          <ArrowLeft className="h-4 w-4" />
          Pilih workflow lain
        </Button>
        <CardTitle className="text-lg">{selected.name}</CardTitle>
        <CardDescription>{selected.description ?? ""}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="__title">
              Judul Permintaan <span className="text-destructive">*</span>
            </Label>
            <Input
              id="__title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="cth. Pengadaan laptop tim Engineering"
            />
            {errors.__title && (
              <p className="text-sm text-destructive">{errors.__title}</p>
            )}
          </div>

          {selected.fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>
                {field.label}{" "}
                {field.required && <span className="text-destructive">*</span>}
              </Label>

              {field.type === "text" && (
                <Input
                  id={field.name}
                  value={(values[field.name] as string) ?? ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                />
              )}
              {field.type === "number" && (
                <Input
                  id={field.name}
                  type="number"
                  value={(values[field.name] as string | number) ?? ""}
                  onChange={(e) =>
                    setValue(
                      field.name,
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                />
              )}
              {field.type === "textarea" && (
                <Textarea
                  id={field.name}
                  rows={4}
                  value={(values[field.name] as string) ?? ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                />
              )}
              {field.type === "date" && (
                <Input
                  id={field.name}
                  type="date"
                  value={(values[field.name] as string) ?? ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                />
              )}
              {field.type === "select" && (
                <Select
                  value={(values[field.name] as string) ?? ""}
                  onValueChange={(v) => setValue(field.name, v)}
                >
                  <SelectTrigger id={field.name}>
                    <SelectValue placeholder="Pilih..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(field.options ?? []).map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {field.type === "file" && (
                <Input
                  id={field.name}
                  type="file"
                  onChange={(e) =>
                    // File storage is out of scope — keep the filename only.
                    setValue(field.name, e.target.files?.[0]?.name ?? "")
                  }
                />
              )}

              {errors[field.name] && (
                <p className="text-sm text-destructive">{errors[field.name]}</p>
              )}
            </div>
          ))}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/requests")}
            >
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Ajukan Permintaan
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
