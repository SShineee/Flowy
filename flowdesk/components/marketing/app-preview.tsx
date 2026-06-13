import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  BarChart3,
  Workflow,
  CheckCircle2,
  Clock,
} from "lucide-react";

/** A stylized, static product mockup used in the landing hero. */
export function AppPreview() {
  const bars = [38, 52, 44, 70, 60, 82, 75, 95, 68, 88, 78, 100];
  const nav = [
    { icon: LayoutDashboard, label: "Dashboard", active: true },
    { icon: FileText, label: "Permintaan" },
    { icon: CheckSquare, label: "Persetujuan" },
    { icon: Workflow, label: "Workflow" },
    { icon: BarChart3, label: "Laporan" },
  ];

  return (
    <div className="card-premium overflow-hidden">
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-border/60 bg-background/40 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-destructive/70" />
        <span className="h-3 w-3 rounded-full bg-warning/70" />
        <span className="h-3 w-3 rounded-full bg-success/70" />
        <div className="ml-3 h-6 flex-1 rounded-md border border-border/60 bg-background/60" />
      </div>

      <div className="grid grid-cols-[180px_1fr]">
        {/* sidebar */}
        <div className="hidden flex-col gap-1 border-r border-border/60 p-3 sm:flex">
          <div className="mb-2 flex items-center gap-2 px-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-gradient text-[10px] font-bold text-primary-foreground">
              F
            </span>
            <span className="text-sm font-semibold">FlowDesk</span>
          </div>
          {nav.map((n) => (
            <div
              key={n.label}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                n.active
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground"
              }`}
            >
              <n.icon className="h-3.5 w-3.5" />
              {n.label}
            </div>
          ))}
        </div>

        {/* main */}
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="h-3 w-32 rounded bg-foreground/80" />
              <div className="h-2 w-44 rounded bg-muted-foreground/40" />
            </div>
            <div className="h-7 w-24 rounded-lg bg-primary/90" />
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { v: "1.284", l: "Total", c: "text-foreground" },
              { v: "96%", l: "Disetujui", c: "text-success" },
              { v: "3.4j", l: "Avg SLA", c: "text-primary" },
            ].map((k) => (
              <div
                key={k.l}
                className="rounded-xl border border-border/60 bg-background/40 p-3"
              >
                <div className={`text-lg font-bold ${k.c}`}>{k.v}</div>
                <div className="text-[10px] text-muted-foreground">{k.l}</div>
              </div>
            ))}
          </div>

          {/* chart */}
          <div className="rounded-xl border border-border/60 bg-background/40 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="h-2.5 w-24 rounded bg-muted-foreground/40" />
              <div className="h-2.5 w-12 rounded bg-muted-foreground/30" />
            </div>
            <div className="flex h-24 items-end gap-1.5">
              {bars.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-primary/30 to-primary"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>

          {/* approval rows */}
          <div className="space-y-2">
            {[
              { icon: CheckCircle2, c: "text-success", w: "w-40" },
              { icon: Clock, c: "text-warning", w: "w-28" },
            ].map((r, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2"
              >
                <r.icon className={`h-4 w-4 ${r.c}`} />
                <div className={`h-2.5 ${r.w} rounded bg-muted-foreground/40`} />
                <div className="ml-auto h-5 w-16 rounded-full bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
