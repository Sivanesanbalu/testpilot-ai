"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  CreditCard,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Plug,
  Settings,
  X,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";

const navGroups = [
  {
    section: "Operate",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        hint: "Command center",
      },
      {
        label: "Projects",
        href: "/projects",
        icon: FolderKanban,
        hint: "Apps and test scopes",
      },
      {
        label: "Reports",
        href: "/reports",
        icon: FileText,
        hint: "Evidence and defects",
      },
    ],
  },
  {
    section: "Insights",
    items: [
      {
        label: "Analytics",
        href: "/analytics",
        icon: BarChart3,
        hint: "Quality trends",
      },
      {
        label: "Integrations",
        href: "/integrations",
        icon: Plug,
        hint: "CI, Jira, Slack",
      },
    ],
  },
  {
    section: "Admin",
    items: [
      {
        label: "Billing",
        href: "/billing",
        icon: CreditCard,
        hint: "Usage and plan",
      },
      {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        hint: "Workspace controls",
      },
    ],
  },
];

export function Sidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <button
        onClick={() => setOpen((value) => !value)}
        className="lg:hidden fixed top-4 left-4 z-50 glass rounded-lg p-2 text-foreground"
        aria-label="Toggle navigation"
      >
        {open ? (
          <X className="size-5" />
        ) : (
          <Menu className="size-5" />
        )}
      </button>

      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-40 h-screen w-80 shrink-0 transition-transform duration-300",
          "bg-sidebar/95 border-r border-sidebar-border flex flex-col shadow-2xl shadow-black/20",
          open
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="px-5 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-gradient-primary shadow-glow flex items-center justify-center">
              <Zap className="size-5 text-white" />
            </div>

            <div>
              <div className="font-semibold tracking-tight">
                TestPilot AI
              </div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Autonomous QA Platform
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.section}>
              <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {group.section}
              </div>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = pathname === item.href;

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                    >
                      <motion.div
                        whileHover={{ x: 3 }}
                        whileTap={{ scale: 0.98 }}
                        className={cn(
                          "w-full relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors",
                          active
                            ? "bg-sidebar-accent text-sidebar-accent-foreground"
                            : "text-sidebar-foreground/75 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="sidebar-active"
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-7 w-1 rounded-r-full bg-primary"
                          />
                        )}

                        <div
                          className={cn(
                            "size-9 rounded-lg flex items-center justify-center border",
                            active
                              ? "border-primary/30 bg-primary/15 text-primary-glow"
                              : "border-white/5 bg-white/[0.03]",
                          )}
                        >
                          <item.icon className="size-4 shrink-0" />
                        </div>

                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">
                            {item.label}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.hint}
                          </span>
                        </span>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="m-3 mt-0 p-3 rounded-xl glass flex items-center gap-3">
          <div className="size-10 rounded-full bg-gradient-primary flex items-center justify-center text-sm font-semibold text-white">
            SB
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">
              Sivanesan B
            </div>
            <div className="text-xs text-muted-foreground truncate">
              TestPilot Admin
            </div>
          </div>

          <div className="size-2 rounded-full bg-green-500" />
        </div>
      </aside>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="lg:hidden fixed inset-0 z-30 bg-background/60 backdrop-blur-sm"
        />
      )}
    </>
  );
}
