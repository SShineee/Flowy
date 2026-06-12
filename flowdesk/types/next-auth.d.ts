import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      departmentId: string | null;
      organizationId: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: Role;
    departmentId: string | null;
    organizationId: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    departmentId: string | null;
    organizationId: string;
  }
}
