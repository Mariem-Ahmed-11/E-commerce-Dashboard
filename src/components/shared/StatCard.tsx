import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string;
  delta?: number;
  icon: LucideIcon;
  accent?: "primary" | "success" | "warning" | "info";
  index?: number;
}

const ACCENTS = {
  primary: "from-primary/15 to-primary/0 text-primary",
  success: "from-success/15 to-success/0 text-success",
  warning: "from-warning/20 to-warning/0 text-warning",
  info: "from-info/15 to-info/0 text-info",
};

export function StatCard({ label, value, delta, icon: Icon, accent = "primary", index = 0 }: StatCardProps) {
  const positive = (delta ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: "easeOut" }}
      className="relative overflow-hidden rounded-xl border border-border bg-card p-5 card-glow"
    >
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-60", ACCENTS[accent])} />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-2 font-display text-3xl font-bold tracking-tight">{value}</div>
          {delta !== undefined && (
            <div className={cn("mt-2 inline-flex items-center gap-1 text-xs font-medium", positive ? "text-success" : "text-destructive")}>
              {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {positive ? "+" : ""}{delta.toFixed(1)}% vs last month
            </div>
          )}
        </div>
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-lg bg-background/80 backdrop-blur")}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
