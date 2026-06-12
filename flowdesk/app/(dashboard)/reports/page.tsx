import { format, subDays, startOfDay } from "date-fns";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  VolumeLineChart,
  SimpleBarChart,
  StatusPieChart,
} from "@/components/charts/charts";

export default async function ReportsPage() {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";

  const since = subDays(startOfDay(new Date()), 29);

  const orgId = user.organizationId;

  const [requests, workflows, actionedSteps, auditLogs] = await Promise.all([
    prisma.request.findMany({
      where: { organizationId: orgId },
      select: {
        status: true,
        createdAt: true,
        updatedAt: true,
        workflowId: true,
      },
    }),
    prisma.workflow.findMany({
      where: { organizationId: orgId },
      include: { steps: { orderBy: { stepOrder: "asc" } } },
    }),
    prisma.requestStep.findMany({
      where: { actionAt: { not: null }, request: { organizationId: orgId } },
      include: { workflowStep: true },
      take: 1000,
      orderBy: { actionAt: "desc" },
    }),
    prisma.auditLog.findMany({
      // Always org-scoped; non-admins additionally see only their own entries.
      where: { organizationId: orgId, ...(isAdmin ? {} : { userId: user.id }) },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  // ── Overview data ────────────────────────────────────────────
  const volume: { label: string; value: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = subDays(startOfDay(new Date()), i);
    const next = subDays(startOfDay(new Date()), i - 1);
    volume.push({
      label: format(day, "dd MMM"),
      value: requests.filter((r) => r.createdAt >= day && r.createdAt < next)
        .length,
    });
  }

  const byWorkflow = workflows.map((wf) => ({
    name: wf.name,
    value: requests.filter((r) => r.workflowId === wf.id).length,
  }));

  const statusDist = [
    {
      name: "Menunggu",
      value: requests.filter((r) => r.status === "PENDING").length,
    },
    {
      name: "Disetujui",
      value: requests.filter((r) => r.status === "APPROVED").length,
    },
    {
      name: "Ditolak",
      value: requests.filter((r) => r.status === "REJECTED").length,
    },
  ].filter((d) => d.value > 0);

  const total = requests.length;
  const decided = requests.filter(
    (r) => r.status === "APPROVED" || r.status === "REJECTED"
  );
  const approvalRate =
    decided.length === 0
      ? 0
      : Math.round(
          (decided.filter((r) => r.status === "APPROVED").length /
            decided.length) *
            100
        );
  const completed = requests.filter((r) => r.status === "APPROVED");
  const avgProcessingH =
    completed.length === 0
      ? 0
      : completed.reduce(
          (sum, r) =>
            sum + (r.updatedAt.getTime() - r.createdAt.getTime()) / 3600_000,
          0
        ) / completed.length;

  // ── By Workflow data ─────────────────────────────────────────
  const workflowRows = workflows.map((wf) => {
    const wfRequests = requests.filter((r) => r.workflowId === wf.id);
    const wfDecided = wfRequests.filter(
      (r) => r.status === "APPROVED" || r.status === "REJECTED"
    );
    const wfApproved = wfRequests.filter((r) => r.status === "APPROVED");
    const avgComplete =
      wfApproved.length === 0
        ? null
        : wfApproved.reduce(
            (sum, r) =>
              sum + (r.updatedAt.getTime() - r.createdAt.getTime()) / 3600_000,
            0
          ) / wfApproved.length;

    // Bottleneck: the step with the slowest average action time.
    let bottleneck: string | null = null;
    let worst = -1;
    for (const step of wf.steps) {
      const stepActions = actionedSteps.filter(
        (s) => s.workflowStepId === step.id
      );
      if (stepActions.length === 0) continue;
      const avg =
        stepActions.reduce(
          (sum, s) =>
            sum +
            ((s.actionAt as Date).getTime() - s.createdAt.getTime()) / 3600_000,
          0
        ) / stepActions.length;
      if (avg > worst) {
        worst = avg;
        bottleneck = `Langkah ${step.stepOrder} (${avg.toFixed(1)} jam)`;
      }
    }

    return {
      name: wf.name,
      total: wfRequests.length,
      approvedPct:
        wfDecided.length === 0
          ? "—"
          : `${Math.round(
              (wfRequests.filter((r) => r.status === "APPROVED").length /
                wfDecided.length) *
                100
            )}%`,
      avgComplete: avgComplete === null ? "—" : `${avgComplete.toFixed(1)} jam`,
      bottleneck: bottleneck ?? "—",
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Laporan</h1>
        <p className="text-muted-foreground">
          Analitik permintaan dan jejak audit.
        </p>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Ringkasan</TabsTrigger>
          <TabsTrigger value="by-workflow">Per Workflow</TabsTrigger>
          <TabsTrigger value="audit">Audit</TabsTrigger>
        </TabsList>

        {/* ── Overview ── */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Permintaan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Tingkat Persetujuan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{approvalRate}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Rata-rata Waktu Proses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {avgProcessingH.toFixed(1)}{" "}
                  <span className="text-base font-normal">jam</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Volume per Hari</CardTitle>
                <CardDescription>30 hari terakhir</CardDescription>
              </CardHeader>
              <CardContent>
                <VolumeLineChart data={volume} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Distribusi Status</CardTitle>
                <CardDescription>Semua permintaan</CardDescription>
              </CardHeader>
              <CardContent>
                {statusDist.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    Belum ada data.
                  </p>
                ) : (
                  <StatusPieChart data={statusDist} />
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Permintaan per Workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleBarChart data={byWorkflow} name="Permintaan" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── By Workflow ── */}
        <TabsContent value="by-workflow">
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Workflow</TableHead>
                    <TableHead className="text-center">Total Request</TableHead>
                    <TableHead className="text-center">% Disetujui</TableHead>
                    <TableHead className="text-center">
                      Rata-rata Penyelesaian
                    </TableHead>
                    <TableHead>Langkah Bottleneck</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workflowRows.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell className="text-center">{row.total}</TableCell>
                      <TableCell className="text-center">
                        {row.approvedPct}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.avgComplete}
                      </TableCell>
                      <TableCell>{row.bottleneck}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Audit (read-only; non-admin sees only own entries) ── */}
        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardDescription>
                {isAdmin
                  ? "Semua aktivitas terbaru (100 entri)."
                  : "Aktivitas akun Anda (100 entri terakhir)."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {auditLogs.length === 0 ? (
                <p className="py-12 text-center text-muted-foreground">
                  Belum ada aktivitas.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Waktu</TableHead>
                      <TableHead>Pengguna</TableHead>
                      <TableHead>Aksi</TableHead>
                      <TableHead>Entitas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatDateTime(log.createdAt)}
                        </TableCell>
                        <TableCell>{log.user?.name ?? "—"}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.action}</Badge>
                        </TableCell>
                        <TableCell>{log.entityType}</TableCell>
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
