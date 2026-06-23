"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function Toggle({
  enabled,
  onChange,
  label,
  description,
  disabled = false,
  size = "md",
}: ToggleProps) {
  const height = size === "sm" ? 22 : 28;
  const width = size === "sm" ? 38 : 48;
  const thumb = size === "sm" ? 16 : 22;
  const translateX = size === "sm" ? 16 : 22;

  return (
    <div className={cn("flex items-center gap-3", disabled && "opacity-50")}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && onChange(!enabled)}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          disabled && "cursor-not-allowed",
        )}
        style={{ height, width }}
        role="switch"
        aria-checked={enabled}
      >
        <span className="sr-only">{label || "Toggle"}</span>
        <motion.span
          animate={{
            backgroundColor: enabled ? "rgb(139, 92, 246)" : "rgb(75, 85, 99)",
          }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 rounded-full"
        />
        <motion.span
          animate={{
            x: enabled ? translateX : 0,
            backgroundColor: "#ffffff",
          }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="relative inline-block rounded-full shadow-md"
          style={{ height: thumb, width: thumb }}
        />
      </button>
      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <span className="text-sm font-medium text-foreground">{label}</span>
          )}
          {description && (
            <span className="text-xs text-muted-foreground/70">{description}</span>
          )}
        </div>
      )}
    </div>
  );
}
