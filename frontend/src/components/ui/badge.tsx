import { cn, getMatchBg, getMatchColor } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "outline";
  className?: string;
}

const badgeVariants = {
  default: "bg-primary/20 text-primary border-primary/30",
  success: "bg-success/20 text-success border-success/30",
  warning: "bg-warning/20 text-warning border-warning/30",
  danger: "bg-danger/20 text-danger border-danger/30",
  outline: "bg-transparent border-border text-muted-foreground",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", badgeVariants[variant], className)}>
      {children}
    </span>
  );
}

export function MatchScore({ score, label }: { score: number; label?: string }) {
  return (
    <div className={cn("flex flex-col items-center rounded-lg border p-3", getMatchBg(score))}>
      <span className={cn("text-2xl font-bold", getMatchColor(score))}>{Math.round(score)}%</span>
      {label && <span className="text-xs text-muted-foreground mt-1">{label}</span>}
    </div>
  );
}
