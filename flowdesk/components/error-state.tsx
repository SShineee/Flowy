"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <AlertTriangle className="h-12 w-12 text-destructive" />
      <div>
        <h2 className="text-lg font-semibold">Terjadi kesalahan</h2>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {error.message || "Sesuatu tidak berjalan semestinya. Coba lagi."}
        </p>
      </div>
      <Button onClick={reset} variant="outline">
        <RotateCcw className="h-4 w-4" />
        Coba Lagi
      </Button>
    </div>
  );
}
