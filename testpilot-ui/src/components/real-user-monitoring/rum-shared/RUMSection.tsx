"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function RUMSection({
  title,
  subtitle,
  icon,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("glass rounded-xl p-6 border border-white/5", className)}>
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            {icon}
            {title}
          </h2>
          {subtitle ? (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}

