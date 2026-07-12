import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getMatchColor(score: number): string {
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-warning";
  return "text-danger";
}

export function getMatchBg(score: number): string {
  if (score >= 80) return "bg-success/20 border-success/30";
  if (score >= 60) return "bg-warning/20 border-warning/30";
  return "bg-danger/20 border-danger/30";
}
