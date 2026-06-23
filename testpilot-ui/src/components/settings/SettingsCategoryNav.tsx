"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { SettingCategoryId } from "./types";

interface CategoryNavItem {
  id: SettingCategoryId;
  label: string;
  icon: React.ReactNode;
  count?: number;
}

interface SettingsCategoryNavProps {
  categories: CategoryNavItem[];
  activeId: SettingCategoryId;
  onSelect: (id: SettingCategoryId) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function SettingsCategoryNav({
  categories,
  activeId,
  onSelect,
  searchQuery,
  onSearchChange,
}: SettingsCategoryNavProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="px-3 pb-4 border-b border-white/[0.06]">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/30"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search settings..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-white/70 placeholder:text-white/25 focus:outline-none focus:border-primary/40 focus:bg-white/[0.07] transition-all"
          />
        </div>
      </div>

      {/* Categories */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {categories.map((cat) => {
          const isActive = activeId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className={cn(
                "relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 group",
                isActive
                  ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary border border-primary/10"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.04] border border-transparent",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="settings-category-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-r-full bg-primary"
                />
              )}
              <span className={cn(
                "size-8 shrink-0 rounded-lg flex items-center justify-center border transition-all duration-200",
                isActive
                  ? "border-primary/25 bg-primary/10 text-primary"
                  : "border-white/[0.06] bg-white/[0.02] text-white/40 group-hover:text-white/60 group-hover:border-white/[0.10]",
              )}>
                {cat.icon}
              </span>
              <span className="text-sm font-medium truncate">{cat.label}</span>
              {cat.count !== undefined && (
                <span className={cn(
                  "ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-md",
                  isActive ? "bg-primary/20 text-primary" : "bg-white/[0.06] text-white/30",
                )}>
                  {cat.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer hint */}
      <div className="px-4 py-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-2 text-[10px] text-white/15">
          <span className="size-1.5 rounded-full bg-emerald-400/50" />
          <span>All settings are auto-saved</span>
        </div>
      </div>
    </div>
  );
}
