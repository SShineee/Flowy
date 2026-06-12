"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import type { Role, User } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { notify } from "@/lib/notifications";
import { createUserSchema } from "@/lib/validations/user";
import type { ActionResult } from "@/types";

type SafeUser = Omit<User, "passwordHash">;

function stripHash(user: User): SafeUser {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session) return { session: null, error: "Unauthorized" };
  if (session.user.role !== "ADMIN")
    return { session: null, error: "Hanya admin yang diizinkan" };
  return { session, error: null };
}

export async function createUser(
  input: unknown
): Promise<ActionResult<SafeUser>> {
  const { session, error } = await requireAdmin();
  if (!session) return { success: false, error: error ?? "Unauthorized" };

  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }
  const { name, email, role, departmentId, password } = parsed.data;

  const orgId = session.user.organizationId;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return { success: false, error: "Email sudah terdaftar" };

    // A chosen department must belong to the caller's organization.
    if (departmentId) {
      const dept = await prisma.department.findFirst({
        where: { id: departmentId, organizationId: orgId },
        select: { id: true },
      });
      if (!dept) return { success: false, error: "Departemen tidak valid" };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        role,
        departmentId: departmentId || null,
        passwordHash,
        organizationId: orgId,
      },
    });

    await notify(
      user.id,
      orgId,
      "USER_INVITED",
      "Selamat datang di FlowDesk",
      "Akun Anda telah dibuat. Segera ganti password sementara Anda.",
      "/dashboard"
    );
    await createAuditLog(session.user.id, orgId, "CREATE", "User", user.id, {
      email,
      role,
    });

    revalidatePath("/admin/users");
    return { success: true, data: stripHash(user) };
  } catch (e) {
    console.error("createUser failed:", e);
    return { success: false, error: "Gagal membuat pengguna" };
  }
}

export async function toggleUserActive(
  userId: string
): Promise<ActionResult<SafeUser>> {
  const { session, error } = await requireAdmin();
  if (!session) return { success: false, error: error ?? "Unauthorized" };

  if (userId === session.user.id) {
    return { success: false, error: "Tidak bisa menonaktifkan akun sendiri" };
  }

  try {
    const existing = await prisma.user.findFirst({
      where: { id: userId, organizationId: session.user.organizationId },
    });
    if (!existing) return { success: false, error: "Pengguna tidak ditemukan" };

    const user = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !existing.isActive },
    });

    await createAuditLog(
      session.user.id,
      session.user.organizationId,
      "UPDATE",
      "User",
      userId,
      { isActive: user.isActive }
    );
    revalidatePath("/admin/users");
    return { success: true, data: stripHash(user) };
  } catch (e) {
    console.error("toggleUserActive failed:", e);
    return { success: false, error: "Gagal mengubah status pengguna" };
  }
}

export async function updateUserRole(
  userId: string,
  role: Role
): Promise<ActionResult<SafeUser>> {
  const { session, error } = await requireAdmin();
  if (!session) return { success: false, error: error ?? "Unauthorized" };

  if (userId === session.user.id) {
    return { success: false, error: "Tidak bisa mengubah role akun sendiri" };
  }

  try {
    const owned = await prisma.user.findFirst({
      where: { id: userId, organizationId: session.user.organizationId },
      select: { id: true },
    });
    if (!owned) return { success: false, error: "Pengguna tidak ditemukan" };

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    await createAuditLog(
      session.user.id,
      session.user.organizationId,
      "UPDATE",
      "User",
      userId,
      { role }
    );
    revalidatePath("/admin/users");
    return { success: true, data: stripHash(user) };
  } catch (e) {
    console.error("updateUserRole failed:", e);
    return { success: false, error: "Gagal mengubah role pengguna" };
  }
}
