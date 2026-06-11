import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Inbox } from "lucide-react";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { cn, formatDate } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/requests/status-badge";

function slaState(createdAt: Date, slaHours: number) {
  const elapsedH = (Date.now() - createdAt.getTime()) / 3600_000;
  const ratio = slaHours > 0 ? elapsedH / slaHours : 0;
  if (ratio >= 1)
    return { color: "bg-red-500", label: "SLA terlampaui" };
  if (ratio >= 0.5)
    return { color: "bg-amber-500", label: "Mendekati SLA" };
  return { color: "bg-emerald-500", label: "Dalam SLA" };
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default async function ApprovalsPage() {
  const user = await requireRole("ADMIN", "APPROVER");

  const [pending, history] = await Promise.all([
    prisma.requestStep.findMany({
      where: {
        assigneeId: user.id,
        status: "PENDING",
        request: { status: "PENDING" },
      },
      include: {
        workflowStep: true,
        request: {
          include: {
            workflow: { select: { name: true } },
            requester: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.requestStep.findMany({
      where: { assigneeId: user.id, status: { not: "PENDING" } },
      include: {
        request: {
          include: {
            workflow: { select: { name: true } },
            requester: { select: { name: true } },
          },
        },
      },
      orderBy: { actionAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Persetujuan</h1>
        <p className="text-muted-foreground">
          Permintaan yang menunggu tindakan Anda dan riwayat aksi Anda.
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Menunggu Tindakan ({pending.length})
          </TabsTrigger>
          <TabsTrigger value="history">Riwayat</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-3">
          {pending.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-12">
                <Inbox className="h-10 w-10 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Tidak ada permintaan yang menunggu persetujuan Anda. 🎉
                </p>
              </CardContent>
            </Card>
          ) : (
            pending.map((step) => {
              const sla = slaState(step.createdAt, step.workflowStep.slaHours);
              return (
                <Link key={step.id} href={`/approvals/${step.id}`}>
                  <Card className="mb-3 transition-colors hover:border-primary">
                    <CardContent className="flex items-center gap-4 py-4">
                      <Avatar>
                        <AvatarFallback>
                          {initials(step.request.requester.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">
                          {step.request.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {step.request.requester.name} ·{" "}
                          {step.request.workflow.name} · diajukan{" "}
                          {formatDistanceToNow(step.createdAt, {
                            addSuffix: true,
                            locale: localeId,
                          })}
                        </p>
                      </div>
                      <div
                        className="flex items-center gap-2"
                        title={`${sla.label} (SLA ${step.workflowStep.slaHours} jam)`}
                      >
                        <span
                          className={cn("h-3 w-3 rounded-full", sla.color)}
                        />
                        <span className="hidden text-xs text-muted-foreground sm:inline">
                          {sla.label}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardContent className="pt-6">
              {history.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Belum ada riwayat.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Judul</TableHead>
                      <TableHead>Pemohon</TableHead>
                      <TableHead>Workflow</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Tanggal Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>
                          <Link
                            href={`/requests/${s.request.id}`}
                            className="font-medium hover:underline"
                          >
                            {s.request.title}
                          </Link>
                        </TableCell>
                        <TableCell>{s.request.requester.name}</TableCell>
                        <TableCell>{s.request.workflow.name}</TableCell>
                        <TableCell>
                          <StatusBadge status={s.status} />
                        </TableCell>
                        <TableCell>
                          {s.actionAt ? formatDate(s.actionAt) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
