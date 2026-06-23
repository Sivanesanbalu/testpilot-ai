"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  BarChart3,
  FlaskConical,
  Settings,
  Pin,
  PinOff,
  Sparkles,
  MessageCircle,
  Bug,
  ClipboardList,
  BrainCircuit,
  Rocket,
  GitBranch,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AIBotCharacter } from "@/components/ai-agent/AIBotCharacter";
import { useBotAnimation } from "@/components/ai-agent/useBotAnimation";
import { useAIAgent } from "@/components/ai-agent/AIAgentProvider";
import { useSidebar } from "@/hooks/useSidebar";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Test Runs", href: "/test-runs", icon: FlaskConical },
  { label: "Issues", href: "/issues", icon: Bug },
  { label: "Test Cases", href: "/test-cases", icon: ClipboardList },
  { label: "AI Insights", href: "/insights", icon: BrainCircuit },
  { label: "Release Center", href: "/releases", icon: Rocket },
  { label: "Trace Explorer", href: "/monitoring/traces", icon: GitBranch },
  { separator: true },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const COLLAPSED_WIDTH = 70;
export const EXPANDED_WIDTH = 280;
const PEEK_THRESHOLD = 15;
const ANIMATION_DURATION = 0.25;

export function Sidebar() {
  const pathname = usePathname();
  const { animationData } = useBotAnimation();
  const { setOpen: setAIOpen, isOpen: isAIOpen } = useAIAgent();
  const { isExpanded, isPinned, setIsExpanded, togglePin } = useSidebar();
  const [showBotTooltip, setShowBotTooltip] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isPinned) return;
    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientX <= PEEK_THRESHOLD) {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = setTimeout(() => setIsExpanded(true), 50);
      }
    };
    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, [isPinned, setIsExpanded]);

  const handleMouseEnter = useCallback(() => {
    if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    if (!isPinned) setIsExpanded(true);
  }, [isPinned, setIsExpanded]);

  const handleMouseLeave = useCallback(() => {
    setShowBotTooltip(false);
    if (isPinned) return;
    leaveTimeoutRef.current = setTimeout(() => setIsExpanded(false), 100);
  }, [isPinned, setIsExpanded]);

  useEffect(() => {
    return () => {
      if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  const sidebarWidth = isExpanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH;

  return (
    <>
      <motion.aside
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        animate={{ width: sidebarWidth }}
        transition={{ duration: ANIMATION_DURATION, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed left-0 top-0 z-50 h-screen flex flex-col overflow-hidden",
          "bg-[#0c0e1a]/90 backdrop-blur-2xl border-r border-white/[0.06]",
          "shadow-2xl shadow-black/30",
        )}
        style={{ minWidth: COLLAPSED_WIDTH }}
      >
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-purple-500/[0.04] blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-emerald-500/[0.03] blur-3xl pointer-events-none" />

        <div className="relative shrink-0 px-4 py-4 border-b border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-9 shrink-0 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-purple-500/25 flex items-center justify-center">
                <Sparkles className="size-4 text-white" />
              </div>
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden"
                  >
                    <div className="text-sm font-bold text-white tracking-tight font-display leading-tight">TestPilot</div>
                    <div className="text-[9px] uppercase tracking-[0.18em] text-white/30 font-medium leading-tight">AI QA Platform</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {isExpanded && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={togglePin}
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center transition-all duration-200 shrink-0",
                  isPinned ? "bg-primary/15 text-primary border border-primary/20" : "text-white/20 hover:text-white/50 hover:bg-white/5",
                )}
                title={isPinned ? "Unpin sidebar" : "Pin sidebar"}
              >
                {isPinned ? <Pin className="size-3.5" /> : <PinOff className="size-3.5" />}
              </motion.button>
            )}
          </div>
        </div>

        <nav className="relative flex-1 px-2.5 py-3 space-y-1 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map((item: any) => {
            if (item.separator) {
              return isExpanded ? (
                <div key="sep" className="px-3 py-1"><div className="h-px bg-white/[0.06]" /></div>
              ) : (
                <div key="sep" className="py-1 flex justify-center"><div className="w-4 h-px bg-white/[0.06]" /></div>
              );
            }
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link key={item.label} href={item.href}>
                <motion.div
                  whileHover={{ x: isExpanded ? 3 : 0 }}
                  whileTap={{ scale: 0.97 }}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl transition-colors duration-150 cursor-pointer group",
                    isExpanded ? "px-3 py-2.5" : "justify-center py-2.5",
                    isActive ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary border border-primary/10" : "text-white/40 hover:text-white/70 hover:bg-white/[0.04] border border-transparent",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-indicator"
                      className={cn("absolute top-1/2 -translate-y-1/2 bg-primary rounded-full", isExpanded ? "left-0 h-6 w-0.5" : "left-0.5 h-4 w-0.5")}
                    />
                  )}
                  <div className={cn(
                    "size-9 shrink-0 rounded-lg flex items-center justify-center border transition-all duration-200",
                    isActive ? "border-primary/25 bg-primary/10 text-primary" : "border-white/[0.06] bg-white/[0.02] text-white/40 group-hover:text-white/60 group-hover:border-white/[0.10]",
                  )}>
                    <item.icon className="size-4" />
                  </div>
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.12 }}
                        className="text-sm font-medium truncate"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}
        </nav>

        <div className="relative shrink-0 px-2.5 pb-3 pt-2 border-t border-white/[0.06]">
          <div className="absolute top-0 left-3 right-3 h-px bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent pointer-events-none" />
          <div
            onMouseEnter={() => { if (!isExpanded) setShowBotTooltip(true); }}
            onMouseLeave={() => setShowBotTooltip(false)}
            className="relative"
          >
            <motion.button
              onClick={() => setAIOpen(true)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className={cn(
                "w-full relative overflow-hidden rounded-2xl text-left transition-all duration-300 group",
                "bg-gradient-to-br from-emerald-500/[0.08] to-emerald-400/[0.02]",
                "border border-emerald-500/10 hover:border-emerald-500/25",
                isExpanded ? "p-3" : "p-2.5 flex justify-center",
                isAIOpen && "ring-1 ring-emerald-500/30",
              )}
            >
              <div className="absolute -inset-2 bg-emerald-500/5 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className={cn("relative flex items-center gap-3", isExpanded ? "" : "flex-col")}>
                <div className={cn("relative shrink-0", isExpanded ? "" : "size-10")}>
                  <AIBotCharacter size={isExpanded ? 48 : 40} status="idle" animationData={animationData} showGlow={true} />
                  <span className={cn("absolute bottom-0 right-0 block rounded-full bg-emerald-400 ring-2 ring-[#0c0e1a]", isExpanded ? "size-3" : "size-2.5")}>
                    <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
                  </span>
                </div>
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.15 }}
                      className="min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[12px] font-bold text-white/90 tracking-tight">AI Engineer</span>
                        <span className="size-1.5 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50 animate-pulse shrink-0" />
                      </div>
                      <p className="text-[9px] text-white/30 leading-tight font-medium">AI-Powered QA Assistant</p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/10">
                          <MessageCircle className="size-2.5 text-emerald-400" />
                          <span className="text-[7px] font-semibold text-emerald-400 uppercase tracking-wider">Click</span>
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="absolute bottom-0 left-3 right-3 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            </motion.button>

            <AnimatePresence>
              {showBotTooltip && !isExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-full ml-3 top-1/2 -translate-y-1/2 z-50 pointer-events-none"
                >
                  <div className="bg-[#0c0e1a]/95 backdrop-blur-xl border border-white/[0.10] rounded-xl px-3.5 py-2.5 shadow-xl shadow-black/40 min-w-[160px]">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-white/90">TestPilot AI Engineer</span>
                      <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <p className="text-[11px] text-white/40">Online</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <MessageCircle className="size-2.5 text-emerald-400" />
                      <span className="text-[8px] font-semibold text-emerald-400 uppercase tracking-wider">Click to chat</span>
                    </div>
                    <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 size-2 rotate-45 bg-[#0c0e1a] border-l border-b border-white/[0.10]" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="mt-2 px-3"
              >
                <div className="flex items-center gap-2 text-[9px] text-white/15">
                  <span>v2.0.0</span>
                  <span className="size-0.5 rounded-full bg-white/20" />
                  <span>QA Engineering Platform</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </>
  );
}
