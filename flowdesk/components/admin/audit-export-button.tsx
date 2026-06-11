"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AuditCsvRow {
  timestamp: string;
  user: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: string;
}

function toCsv(rows: AuditCsvRow[]): string {
  const header = ["Timestamp", "User", "Action", "EntityType", "EntityId", "Metadata"];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [r.timestamp, r.user, r.action, r.entityType, r.entityId, r.metadata]
        .map(escape)
        .join(",")
    ),
  ];
  return lines.join("\r\n");
}

export function AuditExportButton({ rows }: { rows: AuditCsvRow[] }) {
  function onExport() {
    const blob = new Blob(["﻿" + toCsv(rows)], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button variant="outline" size="sm" onClick={onExport} disabled={rows.length === 0}>
      <Download className="h-4 w-4" />
      Export CSV
    </Button>
  );
}
