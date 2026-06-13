import Link from "next/link";
import {
  ArrowRight,
  Workflow,
  GitBranch,
  Clock,
  ShieldCheck,
  BarChart3,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { AppPreview } from "@/components/marketing/app-preview";

const FEATURES = [
  {
    icon: Workflow,
    title: "Visual Workflow Builder",
    desc: "Susun alur persetujuan multi-langkah dengan drag, atur urutan, tanpa satu baris kode pun.",
  },
  {
    icon: GitBranch,
    title: "Logika Kondisional",
    desc: "Tambah langkah otomatis berdasarkan nilai form — mis. anggaran > Rp50jt butuh approval direksi.",
  },
  {
    icon: Clock,
    title: "SLA & Eskalasi",
    desc: "Setiap langkah punya target waktu. Indikator hijau/kuning/merah dan notifikasi otomatis.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    desc: "Admin, Approver, Requester, Viewer. Setiap peran melihat tepat yang mereka butuhkan.",
  },
  {
    icon: BarChart3,
    title: "Analitik Real-time",
    desc: "Volume permintaan, tingkat persetujuan, bottleneck per langkah, dan kepatuhan SLA.",
  },
  {
    icon: ShieldCheck,
    title: "Audit Trail Lengkap",
    desc: "Setiap aksi tercatat dan bisa diekspor ke CSV — siap untuk kepatuhan & audit.",
  },
];

const WORKFLOWS = [
  {
    tag: "Sekuensial",
    title: "Permintaan Pembelian",
    steps: ["Atasan Langsung", "Finance", "Direksi"],
    color: "from-primary/20 to-transparent",
  },
  {
    tag: "Kondisional",
    title: "Persetujuan Anggaran",
    steps: ["Manajer", "Finance", "Admin (jika > Rp50jt)"],
    color: "from-violet-500/20 to-transparent",
  },
  {
    tag: "Paralel",
    title: "Onboarding Karyawan",
    steps: ["HR & IT (bersamaan)", "Manajer"],
    color: "from-cyan-500/20 to-transparent",
  },
];

const STATS = [
  { value: "92%", label: "Lebih cepat dari email" },
  { value: "4.2j", label: "Rata-rata waktu approval" },
  { value: "100%", label: "Aksi tercatat di audit log" },
  { value: "0", label: "Baris kode untuk konfigurasi" },
];

const PRICING = [
  {
    name: "Starter",
    price: "Gratis",
    period: "",
    desc: "Untuk tim kecil yang baru mulai.",
    features: ["Hingga 10 pengguna", "3 workflow aktif", "Analitik dasar", "Email support"],
    cta: "Mulai gratis",
    href: "/register",
    highlight: false,
  },
  {
    name: "Business",
    price: "Rp499rb",
    period: "/bulan",
    desc: "Untuk perusahaan yang sedang bertumbuh.",
    features: [
      "Pengguna tak terbatas",
      "Workflow tak terbatas",
      "Logika kondisional & SLA",
      "Audit log + ekspor CSV",
      "Priority support",
    ],
    cta: "Mulai sekarang",
    href: "/register",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    desc: "Untuk kebutuhan skala besar & keamanan.",
    features: ["SSO / SAML", "SLA kontraktual", "Dedicated manager", "On-premise opsional"],
    cta: "Hubungi sales",
    href: "/login",
    highlight: false,
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute -left-40 -top-40 h-[40rem] w-[40rem] animate-aurora rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute -right-40 top-20 h-[36rem] w-[36rem] animate-aurora rounded-full bg-violet-600/15 blur-[120px] [animation-delay:-6s]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      </div>

      <MarketingHeader />

      <main>
        {/* ── Hero ── */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-36 sm:pt-44">
          <div className="mx-auto max-w-3xl text-center">
            <Link
              href="#features"
              className="animate-fade-in inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Kini dengan visual workflow builder
              <ArrowRight className="h-3 w-3" />
            </Link>

            <h1 className="animate-fade-up mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
              <span className="text-gradient">Otomatisasi persetujuan</span>
              <br />
              <span className="text-gradient-brand">untuk perusahaan modern.</span>
            </h1>

            <p className="animate-fade-up mx-auto mt-6 max-w-xl text-lg text-muted-foreground [animation-delay:100ms]">
              FlowDesk menggantikan rantai email yang berantakan dengan alur
              persetujuan visual — sekuensial, paralel, atau kondisional — yang
              bisa dikonfigurasi tanpa menulis kode.
            </p>

            <div className="animate-fade-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row [animation-delay:200ms]">
              <Button asChild size="xl">
                <Link href="/register">
                  Mulai gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link href="/login">Lihat demo langsung</Link>
              </Button>
            </div>
            <p className="animate-fade-in mt-4 text-xs text-muted-foreground [animation-delay:300ms]">
              Demo: admin@flowdesk.id · password123 — tanpa kartu kredit
            </p>
          </div>

          {/* Product preview */}
          <div className="animate-scale-in relative mx-auto mt-16 max-w-5xl [animation-delay:200ms]">
            <div className="absolute -inset-x-10 -top-10 bottom-0 -z-10 bg-radial-fade" />
            <AppPreview />
          </div>
        </section>

        {/* ── Social proof ── */}
        <section className="border-y border-border/50 bg-card/30 py-10">
          <div className="mx-auto max-w-6xl px-6">
            <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Dipercaya tim operasional di berbagai industri
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 opacity-70">
              {["NusantaraCorp", "Garuda Tech", "Sentosa Group", "Meridian", "BumiData", "AltaVista"].map(
                (name) => (
                  <span
                    key={name}
                    className="font-display text-lg font-semibold tracking-tight text-muted-foreground"
                  >
                    {name}
                  </span>
                )
              )}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading
            eyebrow="Fitur"
            title="Semua yang dibutuhkan untuk approval skala perusahaan"
            subtitle="Dari konfigurasi visual hingga audit trail yang patuh regulasi — dalam satu platform."
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group card-premium p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it works ── */}
        <section id="how" className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading
            eyebrow="Cara Kerja"
            title="Tiga jenis alur, satu mesin"
            subtitle="Engine routing FlowDesk menentukan approver berikutnya secara otomatis di setiap langkah."
          />
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {WORKFLOWS.map((wf) => (
              <div key={wf.title} className="card-premium overflow-hidden p-6">
                <div
                  className={`-m-6 mb-6 bg-gradient-to-b ${wf.color} px-6 pb-6 pt-6`}
                >
                  <span className="inline-flex rounded-full border border-border/60 bg-background/60 px-2.5 py-0.5 text-xs font-medium text-primary">
                    {wf.tag}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-semibold">
                    {wf.title}
                  </h3>
                </div>
                <ol className="space-y-3">
                  {wf.steps.map((step, i) => (
                    <li key={step} className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-xs font-semibold text-primary">
                        {i + 1}
                      </span>
                      <span className="text-sm">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* ── Stats ── */}
        <section className="border-y border-border/50 bg-card/30 py-16">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display text-4xl font-bold text-gradient-brand">
                  {s.value}
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Pricing ── */}
        <section id="pricing" className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading
            eyebrow="Harga"
            title="Sederhana, transparan, sesuai skala"
            subtitle="Mulai gratis. Tingkatkan saat tim Anda bertumbuh."
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PRICING.map((tier) => (
              <div
                key={tier.name}
                className={`relative flex flex-col rounded-2xl border p-7 ${
                  tier.highlight
                    ? "border-primary/50 bg-card shadow-glow"
                    : "border-border bg-card/60"
                }`}
              >
                {tier.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-gradient px-3 py-1 text-xs font-semibold text-primary-foreground shadow-glow-sm">
                    Paling populer
                  </span>
                )}
                <h3 className="font-display text-lg font-semibold">
                  {tier.name}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{tier.desc}</p>
                <div className="mt-5 flex items-end gap-1">
                  <span className="font-display text-4xl font-bold">
                    {tier.price}
                  </span>
                  <span className="pb-1 text-sm text-muted-foreground">
                    {tier.period}
                  </span>
                </div>
                <ul className="mt-6 space-y-3">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  className="mt-8 w-full"
                  variant={tier.highlight ? "default" : "outline"}
                >
                  <Link href={tier.href}>{tier.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="mx-auto max-w-6xl px-6 pb-28">
          <div className="card-premium relative overflow-hidden px-8 py-16 text-center sm:px-16">
            <div className="absolute inset-0 -z-10 bg-grid opacity-30" />
            <div className="absolute left-1/2 top-0 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/25 blur-[100px]" />
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Hentikan rantai email. Mulai alur yang terukur.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Coba FlowDesk dengan data demo siap pakai — login dan jelajahi
              seluruh fitur dalam hitungan detik.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="xl">
                <Link href="/login">
                  Masuk ke aplikasi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 text-xs font-medium uppercase tracking-[0.15em] text-primary">
        {eyebrow}
      </span>
      <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-muted-foreground">{subtitle}</p>
    </div>
  );
}
