"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterGroup {
  key: string;
  label: string;
  options: FilterOption[];
}

interface FilterBarProps {
  groups: FilterGroup[];
  values: Record<string, string[]>;
  onChange: (key: string, values: string[]) => void;
  onClear: () => void;
  className?: string;
}

export function FilterBar({ groups, values, onChange, onClear, className }: FilterBarProps) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const hasActiveFilters = Object.values(values).some((v) => v.length > 0);

  const toggleValue = (key: string, value: string) => {
    const current = values[key] ?? [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    onChange(key, next);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {groups.map((group) => {
        const isOpen = openGroup === group.key;
        const selected = values[group.key] ?? [];
        return (
          <div key={group.key} className="relative">
            <button
              onClick={() => setOpenGroup(isOpen ? null : group.key)}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all",
                selected.length > 0
                  ? "bg-primary/10 border-primary/25 text-primary"
                  : "bg-white/[0.04] border-white/[0.08] text-white/50 hover:text-white/70 hover:border-white/[0.15]",
              )}
            >
              {group.label}
              {selected.length > 0 && (
                <span className="flex items-center justify-center size-5 rounded-md bg-primary/20 text-[10px] font-bold">
                  {selected.length}
                </span>
              )}
              <ChevronDown className={cn("size-3 transition-transform", isOpen && "rotate-180")} />
            </button>

            {isOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setOpenGroup(null)} />
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full left-0 mt-1.5 z-50 min-w-[180px] rounded-xl border border-white/[0.08] bg-[#0c0e1a]/95 backdrop-blur-xl shadow-xl shadow-black/40 p-2"
                >
                  {group.options.map((opt) => {
                    const isSelected = selected.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        onClick={() => toggleValue(group.key, opt.value)}
                        className={cn(
                          "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors",
                          isSelected ? "text-primary bg-primary/10" : "text-white/60 hover:text-white/80 hover:bg-white/[0.04]",
                        )}
                      >
                        <div className={cn(
                          "size-4 rounded border flex items-center justify-center transition-colors shrink-0",
                          isSelected ? "border-primary bg-primary/20" : "border-white/[0.15]",
                        )}>
                          {isSelected && <div className="size-2 rounded-sm bg-primary" />}
                        </div>
                        {opt.label}
                      </button>
                    );
                  })}
                </motion.div>
              </>
            )}
          </div>
        );
      })}

      {hasActiveFilters && (
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-white/40 hover:text-white/60 hover:bg-white/[0.04] transition-all"
        >
          <X className="size-3" />
          Clear all
        </button>
      )}
    </div>
  );
}
