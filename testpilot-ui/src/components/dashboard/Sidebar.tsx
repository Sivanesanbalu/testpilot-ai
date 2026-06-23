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
  Bot,
  Sparkles,
  MessageCircle,
  Activity,
  Radio,
  TestTube,
  Eye,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { AIBotCharacter } from "@/components/ai-agent/AIBotCharacter";
import { useBotAnimation } from "@/components/ai-agent/useBotAnimation";
import { useAIAgent } from "@/components/ai-agent/AIAgentProvider";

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
    section: "Monitor",
    items: [
      {
        label: "Real User Monitoring",
        href: "/monitoring/real-user-monitoring",
        icon: Eye,
        hint: "RUM, vitals, sessions",
      },
      {
        label: "Synthetic Monitoring",
        href: "/monitoring/synthetic-monitoring",
        icon: TestTube,
        hint: "Journey checks",
      },
      {
        label: "Production Monitoring",
        href: "/monitoring/production-monitoring",
        icon: Radio,
        hint: "Infra, uptime, backends",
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
  const { animationData } = useBotAnimation();
  const { setOpen: setAIOpen, isOpen: isAIOpen } = useAIAgent();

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
          "fixed lg:sticky top-0 left-0 z-40 h-screen w-80 shrink-0 flex flex-col shadow-2xl shadow-black/20",
          "bg-sidebar/95 border-r border-sidebar-border",
          open
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* ── Logo / Header ── */}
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

        {/* ── Navigation ── */}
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

        {/* ── AI Assistant Section (always at bottom) ── */}
        <div className="shrink-0 px-3 pb-4 pt-2 border-t border-sidebar-border">
          <motion.button
            onClick={() => {
              setOpen(false);
              setAIOpen(true);
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "w-full relative overflow-hidden rounded-2xl p-3.5 text-left transition-all duration-300 group",
              "bg-gradient-to-br from-emerald-500/[0.06] to-emerald-400/[0.02]",
              "border border-emerald-500/10 hover:border-emerald-500/25",
              "hover:shadow-lg hover:shadow-emerald-500/5",
              isAIOpen && "ring-1 ring-emerald-500/30",
            )}
          >
            {/* Hover glow */}
            <div className="absolute -inset-2 bg-emerald-500/5 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Subtle border glow on hover */}
            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-emerald-500/5 via-transparent to-emerald-500/5" />

            <div className="relative flex items-center gap-3.5">
              {/* Lottie Bot Avatar */}
              <div className="relative shrink-0">
                <AIBotCharacter
                  size={52}
                  status="idle"
                  animationData={animationData}
                  showGlow={true}
                />
              </div>

              {/* Text Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[13px] font-bold text-white/90 tracking-tight">
                    TestPilot AI Agent
                  </span>
                  <span className="size-1.5 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50 animate-pulse shrink-0" />
                </div>
                <p className="text-[11px] text-white/40 leading-relaxed">
                  Ask me anything about testing
                </p>

                {/* Action hint */}
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/10">
                    <MessageCircle className="size-2.5 text-emerald-400" />
                    <span className="text-[8px] font-semibold text-emerald-400 uppercase tracking-wider">
                      Click to chat
                    </span>
                  </span>
                </div>
              </div>

              {/* Top-right sparkle */}
              <div className="absolute top-0 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Sparkles className="size-3 text-emerald-400/50" />
              </div>
            </div>

            {/* Bottom gradient line */}
            <div className="absolute bottom-0 left-3 right-3 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </motion.button>
        </div>
      </aside>

      {/* Mobile overlay backdrop */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="lg:hidden fixed inset-0 z-30 bg-background/60 backdrop-blur-sm"
        />
      )}
    </>
  );
}
