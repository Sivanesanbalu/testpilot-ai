"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ResponsiveContainer } from "recharts";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

import {
  MousePointerClick,
  Flame,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RUMSection } from "../rum-shared/RUMSection";
import { RUMDrilldownModal } from "../rum-shared/RUMDrilldownModal";
import * as React from "react";

type RageClickEvent = {
  id: string;
  at: string;
  elementSelector: string;
  location: { x: number; y: number };
  browser: string;
  device: string;
  country: string;
  sessionId: string;
  deadClick: boolean;
  rageClick: boolean;
  severity?: "Low" | "Medium" | "High" | "Critical";
};


function severityBadgeClass(sev: RageClickEvent["severity"]) {
  switch (sev) {
    case "Critical":
      return "bg-rose-500/20 text-rose-400 border-rose-500/20";
    case "High":
      return "bg-amber-500/20 text-amber-400 border-amber-500/20";
    case "Medium":
      return "bg-blue-500/20 text-blue-400 border-blue-500/20";
    case "Low":
    default:
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/20";
  }
}

function formatPct(n: number) {
  return `${n.toFixed(1)}%`;
}

export default function UserFrustrationAnalytics() {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<RageClickEvent[]>([]);

  const [selected, setSelected] = useState<RageClickEvent | null>(null);
  const [drillOpen, setDrillOpen] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 650);
    return () => window.clearTimeout(t);
  }, []);

  // TODO: Replace mock real-time updates with Socket.IO streaming from the backend.
  // Expected behavior:
  // - connect for the selected projectId
  // - receive rage/dead click events and aggregates
  // - update `events` (and derived KPIs/heatmap/table)


  const metrics = useMemo(() => {
    const totalRage = events.filter((e) => e.rageClick).length;
    const dead = events.filter((e) => e.deadClick).length;
    const frustratedSessions = new Set(
      events.filter((e) => e.rageClick || e.deadClick).map((e) => e.sessionId)
    ).size;
    const totalSessions = 180; // mock denominator
    const rate = totalSessions ? (frustratedSessions / totalSessions) * 100 : 0;
    return {
      totalRage,
      dead,
      frustratedSessions,
      rate,
    };
  }, [events]);

  const frustrationTrend = useMemo(() => {
    // mock: last 12 points (deterministic)
    return Array.from({ length: 12 }, (_, i) => {
      const t = i * 15;
      const base = 6 + Math.sin(i / 2) * 3;
      const extra = events.length * 0.05;
      const jitter = ((i * 73) % 11) / 10 - 0.5; // [-0.5..+0.5)
      const v = Math.max(0, Math.round(base + extra + jitter * 2));
      return { time: `${t}m`, events: v };
    });
  }, [events.length]);

  const heatmapCells = useMemo(() => {
    const grid = Array.from({ length: 10 }, () => Array.from({ length: 10 }, () => 0));
    for (const ev of events) {
      const xIdx = Math.min(9, Math.max(0, Math.floor(ev.location.x / 10)));
      const yIdx = Math.min(9, Math.max(0, Math.floor(ev.location.y / 10)));
      grid[yIdx][xIdx] += 1;
    }
    const max = Math.max(1, ...grid.flat());
    return { grid, max };
  }, [events]);

  const topFrustrating = useMemo(() => {
    const map = new Map<string, { selector: string; count: number; dead: number; rage: number; critical: number }>();
    for (const ev of events) {
      const k = ev.elementSelector;
      const cur = map.get(k) ?? { selector: k, count: 0, dead: 0, rage: 0, critical: 0 };
      cur.count += 1;
      if (ev.deadClick) cur.dead += 1;
      if (ev.rageClick) cur.rage += 1;
      if (ev.severity === "Critical") cur.critical += 1;
      map.set(k, cur);
    }

    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [events]);

  const topRage = useMemo(() => {
    const map = new Map<string, number>();
    for (const ev of events) {
      if (!ev.rageClick) continue;
      map.set(ev.elementSelector, (map.get(ev.elementSelector) ?? 0) + 1);
    }

    return Array.from(map.entries())
      .map(([selector, count]) => ({ selector, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [events]);

  const openDrill = (ev: RageClickEvent) => {
    setSelected(ev);
    setDrillOpen(true);
  };

  const investigationStats = useMemo(() => {
    if (!selected) return undefined;
    return [
      { label: "Severity", value: selected.severity },
      { label: "Browser", value: selected.browser },
      { label: "Device", value: selected.device },
      { label: "Country", value: selected.country },
      { label: "Session", value: selected.sessionId },
      { label: "Dead/Rage", value: `${selected.deadClick ? "Dead" : "-"}/${selected.rageClick ? "Rage" : "-"}` },
    ];
  }, [selected]);

  const investigationTimeline = useMemo(() => {
    if (!selected) return undefined;
    const at = selected.at || "Just now";
    return [
      { at, event: "User triggered rapid click sequence" },
      { at: "+8s", event: selected.deadClick ? "No navigation or action observed (dead click)" : "Action observed after interaction" },
      { at: "+18s", event: `Confidence raised: ${selected.severity} severity` },
    ];
  }, [selected]);

  const userFrustrationTable = (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Element</TableHead>
            <TableHead className="text-right">Rage Clicks</TableHead>
            <TableHead className="text-right">Dead Clicks</TableHead>
            <TableHead className="text-center">Severity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {topFrustrating.length ? (
            topFrustrating.map((row) => {
              const sev: RageClickEvent["severity"] =
                row.critical > 0 ? "Critical" : row.rage >= row.dead ? "High" : "Medium";

              return (
                <TableRow
                  key={row.selector}
                  className="cursor-pointer"
                  onClick={() => {
                    const ev = events.find((e) => e.elementSelector === row.selector);
                    openDrill(
                      ev ?? {
                        id: "x",
                        at: "",
                        elementSelector: row.selector,
                        location: { x: 50, y: 50 },
                        browser: "",
                        device: "",
                        country: "",
                        sessionId: "",
                        deadClick: row.dead > 0,
                        rageClick: row.rage > 0,
                        severity: sev,
                      }
                    );
                  }}
                >
                  <TableCell className="max-w-[240px] truncate">{row.selector}</TableCell>
                  <TableCell className="text-right text-amber-400 font-medium">{row.rage}</TableCell>
                  <TableCell className="text-right text-rose-400 font-medium">{row.dead}</TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${severityBadgeClass(sev)}`}
                    >
                      {sev}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-muted-foreground text-sm">
                No frustration events in the selected window.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <>
      <RUMSection
        title="User Frustration Analytics"
        subtitle="Detect rage clicks, dead clicks, and quantify user frustration with enterprise-grade drill-down."
        icon={<Flame className="size-5 text-orange-500" />}
      >
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-1/2" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-24" />
              ))}
            </div>
            <Skeleton className="h-[260px] w-full" />
          </div>
        ) : (
          <>
            {/* KPI SUMMARY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Rage Clicks</div>
                <div className="text-2xl font-bold text-white mt-1">{metrics.totalRage}</div>
              </div>
              <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Dead Click Count</div>
                <div className="text-2xl font-bold text-white mt-1">{metrics.dead}</div>
              </div>
              <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Frustrated Sessions</div>
                <div className="text-2xl font-bold text-white mt-1">{metrics.frustratedSessions}</div>
              </div>
              <div className="p-4 rounded-lg bg-white/5 border border-white/5">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">User Frustration Rate</div>
                <div className="text-2xl font-bold text-white mt-1">{formatPct(metrics.rate)}</div>
              </div>
            </div>

            {/* MAIN GRID */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-6">
                {/* HEATMAP */}
                <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MousePointerClick className="size-4 text-orange-400" />
                      <h3 className="text-sm font-semibold text-white">Rage-Click Heatmap</h3>
                    </div>
                    <span className="text-xs text-muted-foreground">Higher intensity = more rage</span>
                  </div>

                  <div className="bg-slate-950/40 border border-white/5 rounded-lg p-3">
                    <div className="grid grid-cols-10 gap-[2px]">
                      {heatmapCells.grid.flatMap((row, y) =>
                        row.map((v, x) => {
                          const ratio = v / heatmapCells.max;
                          const alpha = 0.12 + ratio * 0.65;
                          const isHot = ratio > 0.6;
                          return (
                            <div
                              key={`${x}-${y}`}
                              className={`h-5 rounded-[3px] transition-all duration-300 ${
                                isHot
                                  ? `bg-rose-500/50`
                                  : ratio > 0
                                    ? `bg-orange-400/${Math.min(75, Math.round(alpha * 100))}`
                                    : `bg-white/5`
                              }`}
                              title={`Cell (${x + 1},${y + 1}): ${v}`}
                            />
                          );
                        })
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                  </div>
                </div>

                {/* TREND + TABLE */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="size-4 text-emerald-400" />
                        <h3 className="text-sm font-semibold text-white">Frustration Trend</h3>
                      </div>
                      <span className="text-xs text-muted-foreground">Last 3 hours (mock)</span>
                    </div>

                    <div className="h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={frustrationTrend}>
                          <defs>
                            <linearGradient id="frustLine" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f97316" stopOpacity={0.45} />
                              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="#ffffff10" strokeDasharray="3 3" />
                          <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{ background: "rgba(2,6,23,.85)", border: "1px solid rgba(255,255,255,.08)" }}
                            labelStyle={{ color: "#cbd5e1" }}
                            itemStyle={{ color: "#f8fafc" }}
                          />
                          <Area type="monotone" dataKey="events" stroke="#fb923c" fillOpacity={1} fill="url(#frustLine)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="size-4 text-amber-400" />
                        <h3 className="text-sm font-semibold text-white">Most Frustrating Elements</h3>
                      </div>
                      <span className="text-xs text-muted-foreground">Top selectors</span>
                    </div>

                    <div className="max-h-[260px] overflow-auto pr-2">{userFrustrationTable}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* TOP RAGE CLICKED */}
                <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MousePointerClick className="size-4 text-orange-400" />
                      <h3 className="text-sm font-semibold text-white">Top Rage Clicked Elements</h3>
                    </div>
                    <span className="text-xs text-muted-foreground">By rage frequency</span>
                  </div>

                  <div className="space-y-2">
                    {topRage.length ? (
                      topRage.map((r) => (
                        <button
                          key={r.selector}
                          className="w-full text-left p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition"
                          onClick={() => {
                            const ev = events.find((e) => e.elementSelector === r.selector);
                            if (ev) openDrill(ev);
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-sm text-white truncate">{r.selector}</div>
                            <div className="text-sm font-semibold text-orange-400">{r.count}</div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="text-muted-foreground text-sm">No rage click data.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </RUMSection>

      <RUMDrilldownModal
        open={drillOpen}
        onOpenChange={setDrillOpen}
        title={selected ? `Investigation: ${selected.elementSelector}` : "Investigation"}
        description={selected ? `Rage/Dead click analysis for selector ${selected.elementSelector}` : undefined}
        severity={selected?.severity}
        stats={investigationStats}
        timeline={investigationTimeline}
      />
    </>
  );
}

