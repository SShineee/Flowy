import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
  email: z.string().email("Email tidak valid"),
  role: z.enum(["ADMIN", "APPROVER", "REQUESTER", "VIEWER"]),
  departmentId: z.string().nullish(),
  password: z.string().min(6, "Password sementara minimal 6 karakter"),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
