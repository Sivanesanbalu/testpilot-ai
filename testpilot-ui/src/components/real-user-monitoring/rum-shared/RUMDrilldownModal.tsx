"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type KeyVal = { label: string; value: string };

export function RUMDrilldownModal({
  open,
  onOpenChange,
  title,
  description,
  severity,
  stats,
  timeline,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  severity?: "Low" | "Medium" | "High" | "Critical";
  stats?: KeyVal[];
  timeline?: { at: string; event: string }[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("bg-slate-950/80 text-slate-100 border-white/10")}> 
        <DialogHeader>
          <DialogTitle className="text-white">{title}</DialogTitle>
          {description ? <DialogDescription className="text-muted-foreground">{description}</DialogDescription> : null}
        </DialogHeader>

        {severity ? (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Severity</span>
            <Badge
              className={cn(
                "text-[10px] px-2 py-1 rounded-full border font-bold uppercase tracking-wider",
                severity === "Critical" && "bg-rose-500/20 text-rose-400 border-rose-500/20",
                severity === "High" && "bg-amber-500/20 text-amber-400 border-amber-500/20",
                severity === "Medium" && "bg-blue-500/20 text-blue-400 border-blue-500/20",
                severity === "Low" && "bg-emerald-500/20 text-emerald-400 border-emerald-500/20",
              )}
              variant="outline"
            >
              {severity}
            </Badge>
          </div>
        ) : null}

        {stats?.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {stats.map((s, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</div>
                <div className="text-sm font-semibold text-white mt-1">{s.value}</div>
              </div>
            ))}
          </div>
        ) : null}

        {timeline?.length ? (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Investigation Timeline</div>
            <div className="space-y-2">
              {timeline.map((t, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
                  <div className="text-xs text-muted-foreground whitespace-nowrap">{t.at}</div>
                  <div className="text-sm text-white/90">{t.event}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

