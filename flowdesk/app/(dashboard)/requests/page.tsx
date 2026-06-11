import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/requests/status-badge";

export default async function RequestsPage() {
  const user = await requireUser();

  const requests = await prisma.request.findMany({
    where: { requesterId: user.id },
    include: { workflow: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Permintaan Saya</h1>
          <p className="text-muted-foreground">
            Semua permintaan yang Anda ajukan.
          </p>
        </div>
        <Button asChild>
          <Link href="/requests/new">
            <FilePlus2 className="h-4 w-4" />
            Permintaan Baru
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {requests.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <FilePlus2 className="h-10 w-10 text-muted-foreground" />
              <p className="text-muted-foreground">
                Belum ada permintaan. Ajukan permintaan pertama Anda!
              </p>
              <Button asChild>
                <Link href="/requests/new">Buat Permintaan</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal Dibuat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((r) => (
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
    </div>
  );
}
