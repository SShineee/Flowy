"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, ShieldCheck, Workflow, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/marketing/logo";

const HIGHLIGHTS = [
  { icon: Workflow, text: "Workflow visual tanpa kode" },
  { icon: ShieldCheck, text: "Audit trail & role-based access" },
  { icon: BarChart3, text: "Analitik approval real-time" },
];

export default function LoginPage() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    const res = await signIn("credentials", { ...values, redirect: false });
    if (res?.error) {
      toast.error("Email atau password salah.");
      return;
    }
    toast.success("Berhasil masuk.");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* ── Brand panel ── */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border/60 bg-card/40 p-12 lg:flex">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="absolute -left-20 top-10 h-96 w-96 animate-aurora rounded-full bg-primary/25 blur-[110px]" />
          <div className="absolute bottom-0 right-0 h-80 w-80 animate-aurora rounded-full bg-violet-600/20 blur-[110px] [animation-delay:-7s]" />
        </div>

        <Link href="/" className="w-fit">
          <Logo textClassName="text-xl" />
        </Link>

        <div>
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight">
            Otomatisasi persetujuan,
            <br />
            <span className="text-gradient-brand">tanpa rantai email.</span>
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Masuk untuk mengelola workflow, antrean persetujuan, dan analitik
            tim Anda dalam satu platform.
          </p>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((h) => (
              <li key={h.text} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-primary/10 text-primary">
                  <h.icon className="h-4 w-4" />
                </span>
                <span className="text-sm">{h.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} FlowDesk — Enterprise Approval Automation
        </p>
      </div>

      {/* ── Form panel ── */}
      <div className="relative flex items-center justify-center p-6 sm:p-12">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-20 lg:hidden" />
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke beranda
          </Link>

          <div className="lg:hidden">
            <Logo className="mb-6" textClassName="text-xl" />
          </div>

          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Selamat datang kembali
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Masukkan kredensial Anda untuk melanjutkan.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="nama@perusahaan.co.id"
                autoComplete="email"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <span className="text-xs text-muted-foreground">Lupa password?</span>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Masuk
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-medium text-primary hover:underline"
            >
              Daftar gratis
            </Link>
          </p>

          <div className="mt-6 rounded-xl border border-border/60 bg-card/50 p-4">
            <p className="text-xs font-medium text-foreground">Akun demo</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              admin@flowdesk.id · password123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
