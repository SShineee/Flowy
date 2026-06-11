"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, UserPlus } from "lucide-react";
import type { Role } from "@prisma/client";
import {
  createUser,
  toggleUserActive,
  updateUserRole,
} from "@/app/actions/users.actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  departmentName: string | null;
}

export interface DepartmentOption {
  id: string;
  name: string;
}

const ROLES: Role[] = ["ADMIN", "APPROVER", "REQUESTER", "VIEWER"];

const ROLE_VARIANTS: Record<Role, "default" | "secondary" | "warning" | "outline"> = {
  ADMIN: "default",
  APPROVER: "warning",
  REQUESTER: "secondary",
  VIEWER: "outline",
};

export function UsersTable({
  users,
  departments,
  currentUserId,
}: {
  users: UserRow[];
  departments: DepartmentOption[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "REQUESTER" as Role,
    departmentId: "",
    password: "",
  });

  async function onInvite() {
    setBusy(true);
    const result = await createUser({
      name: form.name,
      email: form.email,
      role: form.role,
      departmentId: form.departmentId || null,
      password: form.password,
    });
    setBusy(false);
    if (result.success) {
      toast.success(`Pengguna ${form.email} dibuat.`);
      setInviteOpen(false);
      setForm({
        name: "",
        email: "",
        role: "REQUESTER",
        departmentId: "",
        password: "",
      });
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal membuat pengguna.");
    }
  }

  async function onToggleActive(id: string) {
    const result = await toggleUserActive(id);
    if (result.success) {
      toast.success(
        result.data?.isActive ? "Pengguna diaktifkan." : "Pengguna dinonaktifkan."
      );
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal mengubah status.");
    }
  }

  async function onChangeRole(id: string, role: Role) {
    const result = await updateUserRole(id, role);
    if (result.success) {
      toast.success("Role diperbarui.");
      router.refresh();
    } else {
      toast.error(result.error ?? "Gagal mengubah role.");
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => setInviteOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Undang Pengguna
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Departemen</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell className="font-medium">{u.name}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>
                {u.id === currentUserId ? (
                  <Badge variant={ROLE_VARIANTS[u.role]}>{u.role}</Badge>
                ) : (
                  <Select
                    value={u.role}
                    onValueChange={(v) => onChangeRole(u.id, v as Role)}
                  >
                    <SelectTrigger className="h-8 w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </TableCell>
              <TableCell>{u.departmentName ?? "—"}</TableCell>
              <TableCell>
                <button
                  onClick={() => onToggleActive(u.id)}
                  disabled={u.id === currentUserId}
                  title={
                    u.id === currentUserId
                      ? "Tidak bisa menonaktifkan akun sendiri"
                      : "Klik untuk mengubah"
                  }
                  className="disabled:opacity-60"
                >
                  <Badge variant={u.isActive ? "success" : "destructive"}>
                    {u.isActive ? "Aktif" : "Nonaktif"}
                  </Badge>
                </button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Undang Pengguna Baru</DialogTitle>
            <DialogDescription>
              Buat akun dengan password sementara. Minta pengguna menggantinya
              setelah login pertama.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="inv-name">Nama</Label>
              <Input
                id="inv-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inv-email">Email</Label>
              <Input
                id="inv-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) => setForm({ ...form, role: v as Role })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Departemen</Label>
                <Select
                  value={form.departmentId}
                  onValueChange={(v) => setForm({ ...form, departmentId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih..." />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inv-pass">Password Sementara</Label>
              <Input
                id="inv-pass"
                type="text"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="min. 6 karakter"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>
              Batal
            </Button>
            <Button onClick={onInvite} disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Buat Akun
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
