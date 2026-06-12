import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { UsersTable, type UserRow } from "@/components/admin/users-table";

export default async function UsersPage() {
  const me = await requireRole("ADMIN");

  const [users, departments] = await Promise.all([
    prisma.user.findMany({
      where: { organizationId: me.organizationId },
      include: { department: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.department.findMany({
      where: { organizationId: me.organizationId },
      orderBy: { name: "asc" },
    }),
  ]);

  const rows: UserRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    departmentName: u.department?.name ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pengguna</h1>
        <p className="text-muted-foreground">
          Kelola akun, role, dan status pengguna.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <UsersTable
            users={rows}
            departments={departments}
            currentUserId={me.id}
          />
        </CardContent>
      </Card>
    </div>
  );
}
