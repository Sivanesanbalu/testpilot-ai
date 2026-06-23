"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbNavProps {
  items: BreadcrumbItem[];
  className?: string;
  showHome?: boolean;
}

export function BreadcrumbNav({
  items,
  className,
  showHome = true,
}: BreadcrumbNavProps) {
  return (
    <nav
      className={cn("flex items-center gap-1.5 text-sm", className)}
      aria-label="Breadcrumb"
    >
      {showHome && (
        <>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 text-white/30 hover:text-white/60 transition-colors shrink-0"
          >
            <Home className="size-3.5" />
          </Link>
          <ChevronRight className="size-3 text-white/15 shrink-0" />
        </>
      )}

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;

        return (
          <div key={item.label} className="flex items-center gap-1.5">
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="text-white/40 hover:text-white/70 transition-colors truncate max-w-[160px]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  "truncate max-w-[200px]",
                  isLast
                    ? "text-white/80 font-medium"
                    : "text-white/40",
                )}
              >
                {item.label}
              </span>
            )}

            {!isLast && (
              <ChevronRight className="size-3 text-white/15 shrink-0" />
            )}
          </div>
        );
      })}
    </nav>
  );
}
