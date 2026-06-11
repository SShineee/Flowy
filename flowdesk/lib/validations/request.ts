import { z } from "zod";

export const createRequestSchema = z.object({
  workflowId: z.string().min(1, "Workflow wajib dipilih"),
  title: z.string().min(3, "Judul minimal 3 karakter"),
  formData: z.record(z.string(), z.unknown()),
});

export const approveStepSchema = z.object({
  requestStepId: z.string().min(1),
  comment: z.string().optional(),
});

export const rejectStepSchema = z.object({
  requestStepId: z.string().min(1),
  comment: z.string().min(3, "Komentar penolakan wajib diisi"),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type ApproveStepInput = z.infer<typeof approveStepSchema>;
export type RejectStepInput = z.infer<typeof rejectStepSchema>;
