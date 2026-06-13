import { cn } from "@/lib/utils";

export function Logo({
  className,
  textClassName,
}: {
  className?: string;
  textClassName?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-base font-bold text-primary-foreground shadow-glow-sm">
        F
        <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20" />
      </span>
      <span
        className={cn(
          "font-display text-lg font-semibold tracking-tight",
          textClassName
        )}
      >
        FlowDesk
      </span>
    </span>
  );
}
