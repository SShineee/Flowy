"use server";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";
import type { ActionResult } from "@/types";

/** Turns "PT Maju Jaya" into "pt-maju-jaya". */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/**
 * Self-serve signup: creates a new Organization and its first user (ADMIN),
 * transactionally. No session required — this is the public entry point.
 */
export async function registerOrganization(
  input: unknown
): Promise<ActionResult<{ email: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }
  const { organizationName, name, email, password } = parsed.data;

  // Email is globally unique — one person belongs to one organization.
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "Email sudah terdaftar." };
  }

  // Build a unique slug from the org name.
  const base = slugify(organizationName) || "org";
  let slug = base;
  for (let i = 0; i < 5; i++) {
    const taken = await prisma.organization.findUnique({ where: { slug } });
    if (!taken) break;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: { name: organizationName, slug },
      });
      await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "ADMIN",
          organizationId: org.id,
        },
      });
    });
    return { success: true, data: { email } };
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return { success: false, error: "Email sudah terdaftar." };
    }
    console.error("registerOrganization failed:", e);
    return { success: false, error: "Gagal membuat akun. Coba lagi." };
  }
}
