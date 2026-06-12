import Link from "next/link";
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Timer,
  Inbox,
} from "lucide-react";
import { format, subDays, startOfDay, startOfMonth } from "date-fns";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/requests/status-badge";
import { VolumeLineChart, SimpleBarChart } from "@/components/charts/charts";
import type { LucideIcon } from "lucide-react";

function KpiCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

// ── REQUESTER / VIEWER ─────────────────────────────────────────

async function RequesterDashboard({ userId }: { userId: string }) {
  const monthStart = startOfMonth(new Date());
  const [total, pending, approvedThisMonth, rejectedThisMonth, recent] =
    await Promise.all([
      prisma.request.count({ where: { requesterId: userId } }),
      prisma.request.count({
        where: { requesterId: userId, status: "PENDING" },
      }),
      prisma.request.count({
        where: {
          requesterId: userId,
          status: "APPROVED",
          updatedAt: { gte: monthStart },
        },
      }),
      prisma.request.count({
        where: {
          requesterId: userId,
          status: "REJECTED",
          updatedAt: { gte: monthStart },
        },
      }),
      prisma.request.findMany({
        where: { requesterId: userId },
        include: { workflow: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Permintaan" value={total} icon={FileText} />
        <KpiCard label="Menunggu" value={pending} icon={Clock} />
        <KpiCard
          label="Disetujui Bulan Ini"
          value={approvedThisMonth}
          icon={CheckCircle2}
        />
        <KpiCard
          label="Ditolak Bulan Ini"
          value={rejectedThisMonth}
          icon={XCircle}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Permintaan Terbaru</CardTitle>
            <CardDescription>5 permintaan terakhir Anda</CardDescription>
          </div>
          <Button asChild size="sm">
            <Link href="/requests/new">Buat Permintaan</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Belum ada permintaan.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <Link
                        href={`/requests/${r.id}`}
                        className="font-medium hover:underline"
                      >
                        {r.title}
                      </Link>
                    </TableCell>
                    <TableCell>{r.workflow.name}</TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>
                    <TableCell>{formatDate(r.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}

// ── APPROVER ───────────────────────────────────────────────────

async function ApproverDashboard({ userId }: { userId: string }) {
  const todayStart = startOfDay(new Date());
  const [pendingMine, approvedToday, actioned, queue] = await Promise.all([
    prisma.requestStep.count({
      where: {
        assigneeId: userId,
        status: "PENDING",
        request: { status: "PENDING" },
      },
    }),
    prisma.requestStep.count({
      where: {
        assigneeId: userId,
        status: "APPROVED",
        actionAt: { gte: todayStart },
      },
    }),
    prisma.requestStep.findMany({
      where: { assigneeId: userId, actionAt: { not: null } },
      select: { createdAt: true, actionAt: true },
      take: 200,
      orderBy: { actionAt: "desc" },
    }),
    prisma.requestStep.findMany({
      where: {
        assigneeId: userId,
        status: "PENDING",
        request: { status: "PENDING" },
      },
      include: {
        request: {
          include: {
            workflow: { select: { name: true } },
            requester: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 5,
    }),
  ]);

  const avgHours =
    actioned.length === 0
      ? 0
      : actioned.reduce(
          (sum, s) =>
            sum +
            ((s.actionAt as Date).getTime() - s.createdAt.getTime()) / 3600_000,
          0
        ) / actioned.length;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Menunggu Persetujuan Saya"
          value={pendingMine}
          icon={Inbox}
        />
        <KpiCard
          label="Disetujui Hari Ini"
          value={approvedToday}
          icon={CheckCircle2}
        />
        <KpiCard
          label="Rata-rata Waktu Respons"
          value={`${avgHours.toFixed(1)} jam`}
          icon={Timer}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Antrean Persetujuan</CardTitle>
            <CardDescription>Permintaan yang menunggu Anda</CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/approvals">Lihat Semua</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {queue.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Tidak ada permintaan yang menunggu. 🎉
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Pemohon</TableHead>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Diajukan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {queue.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <Link
                        href={`/approvals/${s.id}`}
                        className="font-medium hover:underline"
                      >
                        {s.request.title}
                      </Link>
                    </TableCell>
                    <TableCell>{s.request.requester.name}</TableCell>
                    <TableCell>{s.request.workflow.name}</TableCell>
                    <TableCell>{formatDate(s.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}

// ── ADMIN ──────────────────────────────────────────────────────

async function AdminDashboard({ organizationId }: { organizationId: string }) {
  const since = subDays(startOfDay(new Date()), 29);

  const [recentRequests, workflows, actionedSteps] = await Promise.all([
    prisma.request.findMany({
      where: { organizationId, createdAt: { gte: since } },
      select: { createdAt: true },
    }),
    prisma.workflow.findMany({
      where: { organizationId },
      include: {
        requests: { select: { status: true } },
      },
    }),
    prisma.requestStep.findMany({
      where: { actionAt: { not: null }, request: { organizationId } },
      include: {
        workflowStep: {
          include: { workflow: { select: { name: true } } },
        },
      },
      take: 500,
      orderBy: { actionAt: "desc" },
    }),
  ]);

  // Request volume per day (last 30 days).
  const volume: { label: string; value: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = subDays(startOfDay(new Date()), i);
    const next = subDays(startOfDay(new Date()), i - 1);
    const count = recentRequests.filter(
      (r) => r.createdAt >= day && r.createdAt < next
    ).length;
    volume.push({ label: format(day, "dd MMM"), value: count });
  }

  // Approval rate per workflow.
  const approvalRate = workflows.map((wf) => {
    const done = wf.requests.filter(
      (r) => r.status === "APPROVED" || r.status === "REJECTED"
    );
    const approved = done.filter((r) => r.status === "APPROVED").length;
    return {
      name: wf.name,
      value: done.length === 0 ? 0 : Math.round((approved / done.length) * 100),
    };
  });

  // Bottleneck steps: slowest average action time.
  const byStep = new Map<
    string,
    { workflow: string; stepOrder: number; totalH: number; n: number }
  >();
  for (const s of actionedSteps) {
    const key = s.workflowStepId;
    const hours =
      ((s.actionAt as Date).getTime() - s.createdAt.getTime()) / 3600_000;
    const entry = byStep.get(key) ?? {
      workflow: s.workflowStep.workflow.name,
      stepOrder: s.workflowStep.stepOrder,
      totalH: 0,
      n: 0,
    };
    entry.totalH += hours;
    entry.n += 1;
    byStep.set(key, entry);
  }
  const bottlenecks = [...byStep.values()]
    .map((e) => ({ ...e, avgH: e.totalH / e.n }))
    .sort((a, b) => b.avgH - a.avgH)
    .slice(0, 5);

  // SLA compliance: % of actioned steps done within their SLA.
  const withSla = actionedSteps.filter((s) => s.workflowStep.slaHours > 0);
  const withinSla = withSla.filter(
    (s) =>
      ((s.actionAt as Date).getTime() - s.createdAt.getTime()) / 3600_000 <=
      s.workflowStep.slaHours
  ).length;
  const slaCompliance =
    withSla.length === 0 ? 100 : Math.round((withinSla / withSla.length) * 100);

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Volume Permintaan</CardTitle>
            <CardDescription>30 hari terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            <VolumeLineChart data={volume} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tingkat Persetujuan</CardTitle>
            <CardDescription>% disetujui per workflow (dari yang selesai)</CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={approvalRate} name="Disetujui" unit="%" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Langkah Terlambat (Bottleneck)</CardTitle>
            <CardDescription>Rata-rata waktu aksi terlama</CardDescription>
          </CardHeader>
          <CardContent>
            {bottlenecks.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Belum ada data.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Workflow</TableHead>
                    <TableHead>Langkah</TableHead>
                    <TableHead className="text-right">Rata-rata</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bottlenecks.map((b, i) => (
                    <TableRow key={i}>
                      <TableCell>{b.workflow}</TableCell>
                      <TableCell>Langkah {b.stepOrder}</TableCell>
                      <TableCell className="text-right">
                        {b.avgH.toFixed(1)} jam
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Kepatuhan SLA</CardTitle>
            <CardDescription>
              Persentase langkah yang diselesaikan dalam batas SLA
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="text-5xl font-bold">{slaCompliance}%</div>
            <Progress value={slaCompliance} />
            <p className="text-sm text-muted-foreground">
              {withinSla} dari {withSla.length} langkah selesai tepat waktu.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

// ── Page ───────────────────────────────────────────────────────

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Halo, {user.name?.split(" ")[0] ?? "Pengguna"} 👋
        </h1>
        <p className="text-muted-foreground">
          {user.role === "ADMIN"
            ? "Ringkasan analitik seluruh sistem."
            : user.role === "APPROVER"
              ? "Ringkasan antrean persetujuan Anda."
              : "Ringkasan permintaan Anda."}
        </p>
      </div>

      {user.role === "ADMIN" ? (
        <AdminDashboard organizationId={user.organizationId} />
      ) : user.role === "APPROVER" ? (
        <ApproverDashboard userId={user.id} />
      ) : (
        <RequesterDashboard userId={user.id} />
      )}
    </div>
  );
}
