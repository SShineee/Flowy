import { z } from "zod";

export const workflowStepSchema = z
  .object({
    stepOrder: z.number().int().min(1),
    approverType: z.enum(["ROLE", "SPECIFIC_USER", "DIRECT_MANAGER"]),
    approverRole: z.enum(["ADMIN", "APPROVER", "REQUESTER", "VIEWER"]).nullish(),
    approverId: z.string().nullish(),
    slaHours: z.number().int().min(1).default(24),
    conditionField: z.string().nullish(),
    conditionOperator: z.enum(["GT", "LT", "EQ", "GTE", "LTE"]).nullish(),
    conditionValue: z.string().nullish(),
  })
  .superRefine((step, ctx) => {
    if (step.approverType === "SPECIFIC_USER" && !step.approverId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Langkah ${step.stepOrder}: pilih pengguna approver`,
        path: ["approverId"],
      });
    }
    if (step.approverType === "ROLE" && !step.approverRole) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Langkah ${step.stepOrder}: pilih role approver`,
        path: ["approverRole"],
      });
    }
    const hasAnyCondition =
      step.conditionField || step.conditionOperator || step.conditionValue;
    if (
      hasAnyCondition &&
      !(step.conditionField && step.conditionOperator && step.conditionValue)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Langkah ${step.stepOrder}: kondisi harus lengkap (field, operator, nilai)`,
        path: ["conditionField"],
      });
    }
  });

export const formFieldSchema = z
  .object({
    name: z
      .string()
      .min(1, "Nama field wajib diisi")
      .regex(/^[a-z0-9_]+$/, "Nama field: huruf kecil, angka, underscore"),
    label: z.string().min(1, "Label wajib diisi"),
    type: z.enum(["text", "number", "textarea", "select", "date", "file"]),
    required: z.boolean(),
    options: z.array(z.string()).optional(),
  })
  .superRefine((field, ctx) => {
    if (field.type === "select" && (!field.options || field.options.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Field "${field.label}": tipe select butuh minimal satu opsi`,
        path: ["options"],
      });
    }
  });

export const workflowSchema = z.object({
  name: z.string().min(1, "Nama workflow wajib diisi"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  steps: z.array(workflowStepSchema).min(1, "Minimal satu langkah persetujuan"),
  formFields: z.array(formFieldSchema).default([]),
});

export type WorkflowInput = z.infer<typeof workflowSchema>;
export type WorkflowStepInput = z.infer<typeof workflowStepSchema>;
export type FormFieldInput = z.infer<typeof formFieldSchema>;
