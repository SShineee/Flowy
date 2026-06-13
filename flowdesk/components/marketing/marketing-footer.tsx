import Link from "next/link";
import { Logo } from "@/components/marketing/logo";

const COLUMNS = [
  {
    title: "Produk",
    links: [
      { label: "Fitur", href: "#features" },
      { label: "Cara Kerja", href: "#how" },
      { label: "Harga", href: "#pricing" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang", href: "#" },
      { label: "Karier", href: "#" },
      { label: "Kontak", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privasi", href: "#" },
      { label: "Ketentuan", href: "#" },
      { label: "Keamanan", href: "#" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-xs text-sm text-muted-foreground">
              Platform otomatisasi alur persetujuan untuk perusahaan modern.
              Rancang, jalankan, dan pantau workflow tanpa menulis kode.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} FlowDesk. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-xs text-muted-foreground">
            Dibuat dengan Next.js, Prisma & Supabase.
          </p>
        </div>
      </div>
    </footer>
  );
}
