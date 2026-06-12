"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  PlayCircle,
  FileDown,
  GitBranch,
  Plus,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const actions: {
  label: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  href: string;
  primary?: boolean;
}[] = [
  {
    label: "Generate Tests",
    description: "Create AI test cases",
    icon: Sparkles,
    gradient: "bg-gradient-aurora",
    href: "/ai-generator",
    primary: true,
  },
  {
    label: "Run Scan",
    description: "Start a full QA check",
    icon: PlayCircle,
    gradient: "bg-gradient-violet",
    href: "/dashboard",
  },
  {
    label: "Export",
    description: "Download QA reports",
    icon: FileDown,
    gradient: "bg-gradient-indigo",
    href: "/reports",
  },
  {
    label: "GitHub",
    description: "Connect repositories",
    icon: GitBranch,
    gradient: "bg-gradient-emerald",
    href: "/integrations",
  },
  {
    label: "New Project",
    description: "Add a website workspace",
    icon: Plus,
    gradient: "bg-gradient-pink",
    href: "/projects",
  },
];

export function QuickActions() {
  const router = useRouter();

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold">Quick Actions</h3>
          <p className="text-xs text-muted-foreground">
            Shortcuts for common QA tasks
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {actions.map((a, i) => (
          <motion.button
            key={a.label}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => router.push(a.href)}
            className={cn(
              "group relative min-h-32 overflow-hidden rounded-xl border border-border/60 p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-primary/40",
              a.primary
                ? "bg-gradient-aurora text-white"
                : "glass hover:border-primary/40"
            )}
          >
            {!a.primary && (
              <div
                className={cn(
                  "absolute -top-8 -right-8 size-24 rounded-full opacity-10 blur-2xl transition-opacity group-hover:opacity-25",
                  a.gradient
                )}
              />
            )}

            <div
              className={cn(
                "mb-3 flex size-10 items-center justify-center rounded-lg",
                a.primary ? "bg-white/20" : a.gradient
              )}
            >
              <a.icon className="size-5 text-white" />
            </div>

            <div className="relative">
              <div className="text-sm font-medium">
                {a.label}
              </div>

              <div
                className={cn(
                  "mt-1 text-xs",
                  a.primary
                    ? "text-white/80"
                    : "text-muted-foreground"
                )}
              >
                {a.description}
              </div>
            </div>

            <ArrowRight
              className={cn(
                "absolute bottom-4 right-4 size-4 transition-transform group-hover:translate-x-1",
                a.primary
                  ? "text-white/80"
                  : "text-muted-foreground"
              )}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
