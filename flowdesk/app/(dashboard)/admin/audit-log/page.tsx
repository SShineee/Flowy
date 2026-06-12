import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AuditExportButton,
  type AuditCsvRow,
} from "@/components/admin/audit-export-button";

const ACTION_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "success" | "warning" | "outline"
> = {
  CREATE: "default",
  UPDATE: "secondary",
  DELETE: "destructive",
  APPROVE: "success",
  REJECT: "destructive",
  SEED: "outline",
};

interface SearchParams {
  from?: string;
  to?: string;
  action?: string;
  entityType?: string;
}

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const me = await requireRole("ADMIN");

  const where: {
    organizationId: string;
    createdAt?: { gte?: Date; lte?: Date };
    action?: string;
    entityType?: string;
  } = { organizationId: me.organizationId };
  if (searchParams.from || searchParams.to) {
    where.createdAt = {};
    if (searchParams.from) where.createdAt.gte = new Date(searchParams.from);
    if (searchParams.to) {
      const to = new Date(searchParams.to);
      to.setHours(23, 59, 59, 999);
      where.createdAt.lte = to;
    }
  }
  if (searchParams.action) where.action = searchParams.action.toUpperCase();
  if (searchParams.entityType) where.entityType = searchParams.entityType;

  const logs = await prisma.auditLog.findMany({
    where,
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const entityTypes = await prisma.auditLog.findMany({
    where: { organizationId: me.organizationId },
    select: { entityType: true },
    distinct: ["entityType"],
  });

  const csvRows: AuditCsvRow[] = logs.map((log) => ({
    timestamp: log.createdAt.toISOString(),
    user: log.user?.name ?? "—",
    action: log.action,
    entityType: log.entityType,
    entityId: log.entityId,
    metadata: JSON.stringify(log.metadata),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Audit Log</h1>
          <p className="text-muted-foreground">
            Jejak semua mutasi data penting (maks. 200 entri terakhir).
          </p>
        </div>
        <AuditExportButton rows={csvRows} />
      </div>

      {/* Filters — plain GET form, server-rendered */}
      <Card>
        <CardContent className="pt-6">
          <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" method="GET">
            <div className="space-y-1.5">
              <Label htmlFor="from">Dari Tanggal</Label>
              <Input
                id="from"
                type="date"
                name="from"
                defaultValue={searchParams.from ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="to">Sampai Tanggal</Label>
              <Input
                id="to"
                type="date"
                name="to"
                defaultValue={searchParams.to ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="action">Aksi</Label>
              <select
                id="action"
                name="action"
                defaultValue={searchParams.action ?? ""}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Semua</option>
                {["CREATE", "UPDATE", "DELETE", "APPROVE", "REJECT"].map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="entityType">Tipe Entitas</Label>
              <select
                id="entityType"
                name="entityType"
                defaultValue={searchParams.entityType ?? ""}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Semua</option>
                {entityTypes.map((e) => (
                  <option key={e.entityType} value={e.entityType}>
                    {e.entityType}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Terapkan Filter
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          {logs.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">
              Tidak ada entri yang cocok.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Aksi</TableHead>
                  <TableHead>Entitas</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Metadata</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </TableCell>
                    <TableCell>{log.user?.name ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={ACTION_VARIANTS[log.action] ?? "outline"}>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell>{log.entityType}</TableCell>
                    <TableCell className="max-w-32 truncate font-mono text-xs">
                      {log.entityId}
                    </TableCell>
                    <TableCell className="max-w-56 truncate font-mono text-xs text-muted-foreground">
                      {JSON.stringify(log.metadata)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
