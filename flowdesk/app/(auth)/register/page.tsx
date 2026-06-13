"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Building2, Rocket, Lock } from "lucide-react";
import { toast } from "sonner";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { registerOrganization } from "@/app/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/marketing/logo";

const HIGHLIGHTS = [
  { icon: Building2, text: "Satu workspace untuk seluruh tim Anda" },
  { icon: Rocket, text: "Siap pakai dalam hitungan menit, tanpa setup" },
  { icon: Lock, text: "Data terisolasi & aman per organisasi" },
];

export default function RegisterPage() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterInput) {
    const res = await registerOrganization(values);
    if (!res.success) {
      toast.error(res.error ?? "Gagal membuat akun.");
      return;
    }
    // Auto-login after successful signup.
    const login = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    if (login?.error) {
      toast.success("Akun dibuat. Silakan masuk.");
      router.push("/login");
      return;
    }
    toast.success("Organisasi Anda siap digunakan!");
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
            Mulai gratis hari ini,
            <br />
            <span className="text-gradient-brand">bawa tim Anda ke FlowDesk.</span>
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Buat organisasi Anda dan langsung rancang alur persetujuan pertama —
            tanpa kartu kredit.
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
            Buat organisasi baru
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Daftarkan tim atau perusahaan Anda di FlowDesk.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organizationName">Nama organisasi</Label>
              <Input
                id="organizationName"
                placeholder="PT Maju Jaya"
                {...register("organizationName")}
              />
              {errors.organizationName && (
                <p className="text-sm text-destructive">
                  {errors.organizationName.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Nama Anda</Label>
              <Input
                id="name"
                placeholder="Budi Santoso"
                autoComplete="name"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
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
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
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
              Buat organisasi
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
