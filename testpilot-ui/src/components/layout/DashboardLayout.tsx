"use client";

import type { ReactNode } from "react";
import { Sidebar, COLLAPSED_WIDTH, EXPANDED_WIDTH } from "./Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { useSidebar } from "@/hooks/useSidebar";
import { motion } from "framer-motion";

interface DashboardLayoutProps {
  children: ReactNode;
  className?: string;
}

const ANIMATION_DURATION = 0.25;

/**
 * Shared dashboard layout that provides the sidebar + topbar structure.
 * Use this in every authenticated page that needs the navigation chrome.
 */
export function DashboardLayout({ children, className }: DashboardLayoutProps) {
  const { isExpanded } = useSidebar();

  return (
    <div className="min-h-screen flex bg-background">
      {/* Collapsible sidebar */}
      <Sidebar />

      {/* Dynamic spacer that expands/contracts with sidebar */}
      <motion.div
        animate={{ width: isExpanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH }}
        transition={{ duration: ANIMATION_DURATION, ease: [0.16, 1, 0.3, 1] }}
        className="shrink-0"
        aria-hidden
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />

        <main className={`flex-1 p-5 lg:p-8 ${className ?? ""}`}>
          {children}
        </main>
      </div>

      {/* AI Assistant panel and floating button — rendered globally via Providers */}
    </div>
  );
}
