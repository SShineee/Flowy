import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Display format used across the app: `dd MMM yyyy`. */
export function formatDate(date: Date | string | number): string {
  return format(new Date(date), "dd MMM yyyy");
}

export function formatDateTime(date: Date | string | number): string {
  return format(new Date(date), "dd MMM yyyy, HH:mm");
}

/** Format a number as Indonesian Rupiah. */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
