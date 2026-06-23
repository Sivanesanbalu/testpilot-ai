"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  ChevronLeft, Server, Activity, AlertTriangle, CheckCircle2,
  XCircle, Clock, RefreshCw, Download, ArrowUpRight, ArrowDownRight,
  Globe, Database, Shield, Zap, Bell, History, GitBranch,
  Gauge, BarChart3, Cpu, HardDrive, Network, Container,
  Route, AlertCircle, Info, Layers, Radio, TrendingUp,
  ArrowRight, Circle, Wifi, Terminal, Map, CreditCard,
} from "lucide-react";

import { MOCK_PRODUCTION_DATA } from "@/data/mock-production-data";
import type { ServiceStatus, AlertSeverity, IncidentType, ServiceHealth } from "@/types/production-monitoring";
import { cn } from "@/lib/utils";

// ─── Colour Helpers ─────────────────────────────────
const statusColors: Record<ServiceStatus, string> = {
  Healthy: "text-emerald-500",
  Warning: "text-amber-500",
  Critical: "text-rose-500",
};

const statusBg: Record<ServiceStatus, string> = {
  Healthy: "bg-emerald-500/20 border-emerald-500/30",
  Warning: "bg-amber-500/20 border-amber-500/30",
  Critical: "bg-rose-500/20 border-rose-500/30",
};

const severityColors: Record<AlertSeverity, string> = {
  Critical: "text-rose-500 bg-rose-500/20 border-rose-500/30",
  Warning: "text-amber-500 bg-amber-500/20 border-amber-500/30",
  Info: "text-blue-500 bg-blue-500/20 border-blue-500/30",
};

const incidentColors: Record<IncidentType, string> = {
  Deployment: "text-indigo-500 bg-indigo-500/20",
  Failure: "text-rose-500 bg-rose-500/20",
  Recovery: "text-emerald-500 bg-emerald-500/20",
  "Traffic Spike": "text-amber-500 bg-amber-500/20",
  "Scaling Event": "text-cyan-500 bg-cyan-500/20",
};

const incidentIcons: Record<IncidentType, React.ElementType> = {
  Deployment: GitBranch,
  Failure: XCircle,
  Recovery: CheckCircle2,
  "Traffic Spike": TrendingUp,
  "Scaling Event": Layers,
};

function StatusDot({ status, pulse = false }: { status: ServiceStatus; pulse?: boolean }) {
  return (
    <span className="relative flex h-3 w-3">
      {pulse && (
        <span className={cn(
          "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
          status === "Healthy" ? "bg-emerald-500" : status === "Warning" ? "bg-amber-500" : "bg-rose-500",
        )} />
      )}
      <span className={cn(
        "relative inline-flex rounded-full h-3 w-3",
        status === "Healthy" ? "bg-emerald-500" : status === "Warning" ? "bg-amber-500" : "bg-rose-500",
      )} />
    </span>
  );
}

function ProgressBar({ value, color, label }: { value: number; color?: string; label?: string }) {
  const barColor = color ?? (
    value > 80 ? "#ef4444" : value > 60 ? "#f59e0b" : "#10b981"
  );
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-medium" style={{ color: barColor }}>{value}%</span>
        </div>
      )}
      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

function TrendIndicator({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const isUp = value > 0;
  const isDown = value < 0;
  const color = value > 0 ? "text-rose-400" : value < 0 ? "text-emerald-400" : "text-muted-foreground";
  return (
    <span className={cn("text-xs flex items-center gap-0.5", color)}>
      {isUp ? <ArrowUpRight className="size-3" /> : isDown ? <ArrowDownRight className="size-3" /> : null}
      {Math.abs(value).toFixed(1)}{suffix}
    </span>
  );
}

// ─── Custom Tooltip ──────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg p-3 text-sm shadow-xl border border-white/10">
      <p className="text-xs text-muted-foreground mb-2">{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-xs mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-medium text-white">{typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Service Card ────────────────────────────────────
function ServiceCard({ service }: { service: ServiceHealth }) {
  const serviceIcons: Record<string, React.ElementType> = {
    "API Gateway": Route,
    "Authentication Service": Shield,
    "Database": Database,
    "Payment Service": CreditCard,
    "Redis Cache": Zap,
    "Notification Service": Bell,
  };
  const Icon = serviceIcons[service.name] ?? Server;

  return (
    <div className={cn(
      "glass rounded-xl p-5 border transition-all duration-300 hover:border-white/20",
      statusBg[service.status],
    )}>
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-2.5 rounded-xl bg-white/5", statusColors[service.status])}>
          <Icon className="size-6" />
        </div>
        <StatusDot status={service.status} pulse />
      </div>
      <h3 className="font-semibold text-white mb-1">{service.name}</h3>
      <div className="space-y-2 text-sm text-muted-foreground">
        <div className="flex justify-between">
          <span>Response Time</span>
          <span className={cn("font-medium", service.status === "Critical" ? "text-rose-400" : "text-white/90")}>
            {service.responseTime}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Uptime</span>
          <span className="text-emerald-400 font-medium">{service.uptime}%</span>
        </div>
        <div className="flex justify-between">
          <span>Last Incident</span>
          <span className="text-white/70 text-xs">{service.lastIncident}</span>
        </div>
      </div>
    </div>
  );
}


// ─── Main Dashboard Component ────────────────────────
export default function ProductionMonitoringPage() {
  const [data] = useState(MOCK_PRODUCTION_DATA);
  const [responseTimeRange, setResponseTimeRange] = useState<"1h" | "24h" | "7d">("24h");
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Auto-refresh indicator — only runs client-side to avoid hydration mismatch
  useEffect(() => {
    setLastUpdated(new Date());
    const interval = setInterval(() => {
      setLastUpdated(new Date());
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const { healthOverview, serviceHealth, uptime, responseTime, infrastructure, apis, alerts, incidents, errorRate, releaseImpact, capacity, geoRegions } = data;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-200 p-4 md:p-6 font-sans selection:lime-500/30">
      {/* ─── Header ─────────────────────────────── */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <Link href="/monitoring" className="inline-flex items-center text-sm text-muted-foreground hover:text-white transition mb-2">
            <ChevronLeft className="size-4 mr-1" /> Monitoring
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            <Radio className="size-8 text-emerald-500" />
            Production Monitoring
          </h1>
          <p className="text-muted-foreground mt-1">Live infrastructure health, uptime, and backend observability</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg text-sm border border-emerald-500/20 text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            Live
          </div>
          <span className="text-xs text-muted-foreground hidden sm:block">
            {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Updating..."}
          </span>
          <button className="glass hover:bg-white/5 p-2 rounded-lg transition" title="Refresh">
            <RefreshCw className="size-4 text-slate-300" />
          </button>
          <button className="glass hover:bg-white/5 p-2 rounded-lg transition" title="Export">
            <Download className="size-4 text-slate-300" />
          </button>
          <select className="glass bg-transparent border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-emerald-500">
            <option value="1h">1 Hour</option>
            <option value="24h">24 Hours</option>
            <option value="7d">7 Days</option>
          </select>
        </div>
      </div>

      {/* ─── 1. Production Health Overview ──────── */}
      <div className="glass rounded-xl p-5 border border-white/5 mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="size-5 text-emerald-500" />
            Production Health Overview
          </h2>
          <span className="text-xs text-muted-foreground">Last check: {healthOverview.lastHealthCheck}</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="col-span-2 md:col-span-1 flex flex-col items-center justify-center p-4 rounded-xl bg-white/5 border border-white/10">
            <StatusDot status={healthOverview.overallStatus} pulse />
            <span className={cn("text-lg font-bold mt-2", statusColors[healthOverview.overallStatus])}>
              {healthOverview.overallStatus}
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Overall</span>
          </div>
          {[
            { label: "Total Services", value: healthOverview.totalServices, color: "text-white" },
            { label: "Healthy", value: healthOverview.healthy, color: "text-emerald-500" },
            { label: "Warning", value: healthOverview.warning, color: "text-amber-500" },
            { label: "Critical", value: healthOverview.critical, color: "text-rose-500" },
          ].map((stat) => (
            <div key={stat.label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
              <p className={cn("text-2xl font-bold", stat.color)}>{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ─── 2. Service Health Grid ─────────────── */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Server className="size-5 text-indigo-500" />
          Service Health Grid
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {serviceHealth.map((svc) => (
            <ServiceCard key={svc.id} service={svc} />
          ))}
        </div>
      </div>

      {/* ─── 3. Uptime Monitoring ──────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="glass rounded-xl p-5 border border-white/5 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="size-5 text-emerald-500" />
            Uptime Monitoring
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            {[
              { label: "Today", value: `${uptime.today}%` },
              { label: "7 Day", value: `${uptime.last7Days}%` },
              { label: "30 Day", value: `${uptime.last30Days}%` },
              { label: "SLA Target", value: `${uptime.slaTarget}%` },
              { label: "Downtime", value: `${uptime.downtimeMinutes}m`, color: "text-rose-400" },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-lg bg-white/5 border border-white/10 text-center">
                <p className={cn("text-xl font-bold", item.color ?? "text-emerald-400")}>{item.value}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{item.label}</p>
              </div>
            ))}
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={uptime.trend}>
                <defs>
                  <linearGradient id="uptimeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="day" stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} domain={[99, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="uptime" stroke="#10b981" strokeWidth={2} fill="url(#uptimeGrad)" dot={{ fill: "#10b981", r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ─── 4. Response Time Monitoring ──────── */}
        <div className="glass rounded-xl p-5 border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="size-5 text-amber-500" />
              Response Time
            </h2>
            <div className="flex gap-1">
              {(["1h", "24h", "7d"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setResponseTimeRange(range)}
                  className={cn(
                    "px-2 py-1 text-[10px] rounded font-medium transition",
                    responseTimeRange === range
                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                      : "bg-white/5 text-muted-foreground border border-white/10 hover:bg-white/10",
                  )}
                >
                  {range === "1h" ? "1H" : range === "24h" ? "24H" : "7D"}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {[
              { label: "Avg", value: `${responseTime.avgResponseTime}ms`, color: "text-cyan-400" },
              { label: "P95", value: `${responseTime.p95Latency}ms`, color: "text-amber-400" },
              { label: "P99", value: `${responseTime.p99Latency}ms`, color: "text-rose-400" },
              { label: "Peak", value: `${responseTime.peakLatency}ms`, color: "text-red-500" },
            ].map((item) => (
              <div key={item.label} className="p-2 rounded-lg bg-white/5 border border-white/10 text-center">
                <p className={cn("text-lg font-bold", item.color)}>{item.value}</p>
                <p className="text-[10px] text-muted-foreground">P{item.label}</p>
              </div>
            ))}
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={responseTime.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} interval={3} />
                <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="avg" stroke="#06b6d4" strokeWidth={2} dot={false} name="Avg" />
                <Line type="monotone" dataKey="p95" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 3" dot={false} name="P95" />
                <Line type="monotone" dataKey="p99" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="2 4" dot={false} name="P99" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── 5. Infrastructure Monitoring ──────── */}
      <div className="glass rounded-xl p-5 border border-white/5 mb-6">
        <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <Cpu className="size-5 text-blue-500" />
          Infrastructure Monitoring
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <ProgressBar value={infrastructure.cpu.usage} label="CPU Usage" />
            <ProgressBar value={infrastructure.memory.usage} label="Memory Usage" />
            <ProgressBar value={infrastructure.disk.usage} label="Disk Usage" />
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <Network className="size-5 text-cyan-400" />
                <span className="text-sm font-medium text-white">Network Traffic</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Incoming</p>
                  <p className="text-lg font-bold text-emerald-400">{infrastructure.networkTraffic.incoming}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Outgoing</p>
                  <p className="text-lg font-bold text-amber-400">{infrastructure.networkTraffic.outgoing}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <Wifi className="size-5 text-indigo-400" />
                <span className="text-sm font-medium text-white">Active Connections</span>
              </div>
              <p className="text-2xl font-bold text-indigo-400">
                {(infrastructure.activeConnections / 1000).toFixed(1)}k
              </p>
              <TrendIndicator value={3.2} />
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <Container className="size-5 text-cyan-400" />
                <span className="text-sm font-medium text-white">Container Count</span>
              </div>
              <p className="text-2xl font-bold text-cyan-400">{infrastructure.containerCount}</p>
              <span className="text-xs text-emerald-400">+2 since last hour</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 6. API Endpoint Monitoring ────────── */}
      <div className="glass rounded-xl p-5 border border-white/5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Terminal className="size-5 text-purple-500" />
            API Endpoint Monitoring
          </h2>
          <span className="text-xs text-muted-foreground">Slow endpoints highlighted</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-xs text-muted-foreground uppercase border-b border-white/10">
                <th className="pb-3 font-medium">Endpoint</th>
                <th className="pb-3 font-medium">Method</th>
                <th className="pb-3 font-medium text-right">Avg Response</th>
                <th className="pb-3 font-medium text-right">Error Rate</th>
                <th className="pb-3 font-medium text-right">Requests</th>
                <th className="pb-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {apis.map((api, i) => (
                <tr
                  key={i}
                  className={cn(
                    "border-b border-white/5 hover:bg-white/5 transition",
                    api.avgResponseTime > 500 ? "bg-rose-500/[0.03]" : "",
                  )}
                >
                  <td className="py-3 pr-4 font-mono text-xs">
                    <span className="text-white/90">{api.endpoint}</span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={cn(
                      "px-1.5 py-0.5 rounded text-[10px] font-mono font-medium",
                      api.method === "GET" ? "text-emerald-400 bg-emerald-500/10" : "text-amber-400 bg-amber-500/10",
                    )}>
                      {api.method}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span className={cn(
                      "font-mono",
                      api.avgResponseTime > 500 ? "text-rose-400 font-bold" : api.avgResponseTime > 200 ? "text-amber-400" : "text-emerald-400",
                    )}>
                      {api.avgResponseTime}ms
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span className={cn(
                      "font-mono",
                      api.errorRate > 3 ? "text-rose-400" : api.errorRate > 1 ? "text-amber-400" : "text-emerald-400",
                    )}>
                      {api.errorRate}%
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right text-muted-foreground font-mono">
                    {(api.requestCount / 1000).toFixed(1)}k
                  </td>
                  <td className="py-3 text-right">
                    <StatusDot status={api.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── 7. Active Alerts Center ────────────── */}
      <div className="glass rounded-xl p-5 border border-white/5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Bell className="size-5 text-rose-500" />
            Active Alerts Center
          </h2>
          <span className="text-xs text-muted-foreground">{alerts.length} alerts</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.map((alert) => (
            <div key={alert.id} className={cn(
              "rounded-xl p-4 border transition hover:border-white/20",
              alert.severity === "Critical" ? "bg-rose-500/[0.04] border-rose-500/20" :
              alert.severity === "Warning" ? "bg-amber-500/[0.04] border-amber-500/20" :
              "bg-blue-500/[0.04] border-blue-500/20",
            )}>
              <div className="flex items-start justify-between mb-3">
                <div className={cn(
                  "p-2 rounded-lg",
                  alert.severity === "Critical" ? "bg-rose-500/10 text-rose-400" :
                  alert.severity === "Warning" ? "bg-amber-500/10 text-amber-400" :
                  "bg-blue-500/10 text-blue-400",
                )}>
                  {alert.severity === "Critical" ? <AlertCircle className="size-4" /> :
                   alert.severity === "Warning" ? <AlertTriangle className="size-4" /> :
                   <Info className="size-4" />}
                </div>
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full border font-medium",
                  severityColors[alert.severity],
                )}>
                  {alert.severity}
                </span>
              </div>
              <h4 className="text-sm font-medium text-white mb-1">{alert.title}</h4>
              <p className="text-xs text-muted-foreground mb-2">
                <span className="text-rose-400">{alert.affectedService}</span> &middot; {alert.time}
              </p>
              <p className="text-xs text-slate-400 border-t border-white/5 pt-2 mt-2">
                <span className="text-muted-foreground">Action: </span>
                {alert.suggestedAction}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ─── 8. Incident Timeline ───────────────── */}
      <div className="glass rounded-xl p-5 border border-white/5 mb-6">
        <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <History className="size-5 text-indigo-500" />
          Incident Timeline
        </h2>
        <div className="relative border-l-2 border-white/10 pl-6 ml-3 space-y-5">
          {incidents.map((incident) => {
            const Icon = incidentIcons[incident.type];
            return (
              <div key={incident.id} className="relative">
                <div className={cn(
                  "absolute -left-[29px] flex items-center justify-center w-7 h-7 rounded-full border-2 border-[#0a0a0a]",
                  incidentColors[incident.type],
                )}>
                  <Icon className="size-3" />
                </div>
                <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/5 transition">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                        incidentColors[incident.type],
                        incidentColors[incident.type].replace("text-", "text-"),
                      )}>
                        {incident.type === "Traffic Spike" ? "Traffic" : incident.type}
                      </span>
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded font-medium",
                        incident.status === "Resolved" ? "bg-emerald-500/10 text-emerald-400" :
                        incident.status === "Ongoing" ? "bg-rose-500/10 text-rose-400" :
                        "bg-amber-500/10 text-amber-400",
                      )}>
                        {incident.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{incident.service}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{incident.timestamp}</span>
                  </div>
                  <p className="text-sm text-white/80">{incident.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── 9. Error Rate Analytics ────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="glass rounded-xl p-5 border border-white/5 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="size-5 text-rose-500" />
            Error Rate Analytics
          </h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
              <p className="text-2xl font-bold text-rose-400">{errorRate.currentErrorRate}%</p>
              <p className="text-[10px] text-muted-foreground uppercase mt-1">Current</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
              <p className="text-2xl font-bold text-white/80">{errorRate.previousErrorRate}%</p>
              <p className="text-[10px] text-muted-foreground uppercase mt-1">Previous</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
              <p className={cn(
                "text-2xl font-bold",
                errorRate.improvement > 0 ? "text-emerald-400" : "text-rose-400",
              )}>
                {errorRate.improvement > 0 ? "+" : ""}{errorRate.improvement}%
              </p>
              <p className="text-[10px] text-muted-foreground uppercase mt-1">Change</p>
            </div>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={errorRate.trend}>
                <defs>
                  <linearGradient id="errorGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} interval={2} />
                <YAxis stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="rate" stroke="#ef4444" strokeWidth={2} fill="url(#errorGrad)" dot={false} name="Error Rate %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ─── 10. Release Impact Analysis ──────── */}
        <div className="glass rounded-xl p-5 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <GitBranch className="size-5 text-purple-500" />
            Release Impact
          </h2>
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-muted-foreground">Current</p>
              <p className="text-2xl font-bold text-white">v{releaseImpact.currentVersion}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{releaseImpact.deploymentTime}</p>
            </div>
            <ArrowRight className="size-5 text-muted-foreground" />
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Previous</p>
              <p className="text-xl font-bold text-white/70">v{releaseImpact.previousVersion}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Error Rate Change</span>
              <span className={cn(
                "text-sm font-bold",
                releaseImpact.errorRateChange > 0 ? "text-rose-400" : "text-emerald-400",
              )}>
                <ArrowUpRight className="size-3 inline mr-0.5" />
                {releaseImpact.errorRateChange}%
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Latency Change</span>
              <span className={cn(
                "text-sm font-bold",
                releaseImpact.latencyChange > 0 ? "text-rose-400" : "text-emerald-400",
              )}>
                <ArrowUpRight className="size-3 inline mr-0.5" />
                {releaseImpact.latencyChange}%
              </span>
            </div>
            {releaseImpact.rollbackRecommended && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2">
                <AlertCircle className="size-4 text-rose-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-rose-400">Rollback Recommended</p>
                  <p className="text-xs text-rose-400/70 mt-0.5">Error rate and latency increased significantly after deployment.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── 11. Capacity Monitoring ────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass rounded-xl p-5 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Gauge className="size-5 text-cyan-500" />
            Capacity Monitoring
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Current Load", value: capacity.currentLoad, suffix: "%" },
                { label: "Max Capacity", value: capacity.maxCapacity, suffix: "%" },
                { label: "Utilization", value: capacity.utilization, suffix: "%" },
                { label: "Forecasted", value: capacity.forecastedUsage, suffix: "%", color: "text-amber-400" },
              ].map((item) => (
                <div key={item.label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                  <p className={cn("text-2xl font-bold", item.color ?? "text-white")}>
                    {item.value}{item.suffix}
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Current Utilization</span>
                  <span className="text-cyan-400 font-medium">{capacity.utilization}%</span>
                </div>
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500" style={{ width: `${capacity.utilization}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Forecasted ({capacity.forecastedDate})</span>
                  <span className="text-amber-400 font-medium">{capacity.forecastedUsage}%</span>
                </div>
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500" style={{ width: `${capacity.forecastedUsage}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── 12. Geographic Infrastructure Status ── */}
        <div className="glass rounded-xl p-5 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Map className="size-5 text-emerald-500" />
            Geographic Infrastructure
          </h2>
          <div className="space-y-3">
            {geoRegions.map((region) => (
              <div key={region.region} className={cn(
                "p-3 rounded-xl border transition hover:border-white/20",
                statusBg[region.status],
              )}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{region.flag}</span>
                    <span className="text-sm font-medium text-white">{region.region}</span>
                  </div>
                  <StatusDot status={region.status} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Latency</span>
                    <span className="font-mono text-white/90">{region.latency}ms</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Traffic</span>
                    <span className="font-mono text-white/90">{region.traffic}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Avail.</span>
                    <span className={cn("font-mono", region.availability < 99 ? "text-rose-400" : "text-emerald-400")}>
                      {region.availability}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Bottom padding ────────────────────── */}
      <div className="h-8" />
    </div>
  );
}
