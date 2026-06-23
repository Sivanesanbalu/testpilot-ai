"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  ChevronDown, ChevronUp, X, Server, Activity, AlertTriangle, CheckCircle2,
  XCircle, Clock, RefreshCw, ArrowUpRight, ArrowDownRight,
  Database, Shield, Zap, Bell, History, GitBranch,
  Gauge, Cpu, HardDrive, Network, Container,
  Route, AlertCircle, Info, Layers, Radio, TrendingUp,
  ArrowRight, Wifi, Terminal, Map, CreditCard,
  AlertOctagon, BarChart3, Globe,
} from "lucide-react";

import { MOCK_PRODUCTION_DATA } from "@/data/mock-production-data";
import type {
  ServiceStatus, AlertSeverity, IncidentType,
  ServiceHealth, APIEndpoint, Alert, IncidentEvent,
} from "@/types/production-monitoring";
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

const severityIcons: Record<AlertSeverity, React.ElementType> = {
  Critical: AlertCircle,
  Warning: AlertTriangle,
  Info: Info,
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

// ─── Shared Sub-components ──────────────────────────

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

function ProgressBar({ value, label }: { value: number; label?: string }) {
  const barColor = value > 80 ? "#ef4444" : value > 60 ? "#f59e0b" : "#10b981";
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-white/50">{label}</span>
          <span className="font-mono font-medium" style={{ color: barColor }}>{value}%</span>
        </div>
      )}
      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${value}%`, backgroundColor: barColor }} />
      </div>
    </div>
  );
}

function TrendIndicator({ value, suffix = "%" }: { value: number; suffix?: string }) {
  if (value === 0) return <span className="text-xs text-white/40">0.0{suffix}</span>;
  const isUp = value > 0;
  return (
    <span className={cn("text-xs flex items-center gap-0.5", isUp ? "text-rose-400" : "text-emerald-400")}>
      {isUp ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
      {Math.abs(value).toFixed(1)}{suffix}
    </span>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-black/80 backdrop-blur-xl rounded-lg p-3 text-sm border border-white/10 shadow-2xl">
      <p className="text-xs text-white/50 mb-2">{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-xs mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-white/60">{entry.name}:</span>
          <span className="font-medium text-white">{typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Section Shell ──────────────────────────────────
function Section({ title, icon: Icon, iconColor, children, className }: {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn("rounded-xl border border-white/5 bg-white/[0.03] backdrop-blur-sm p-5", className)}
    >
      <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
        <Icon className={cn("size-5", iconColor)} />
        {title}
      </h3>
      {children}
    </motion.div>
  );
}

// ─── Service Card ───────────────────────────────────
const serviceIcons: Record<string, React.ElementType> = {
  "API Gateway": Route,
  "Authentication Service": Shield,
  "Database": Database,
  "Payment Service": CreditCard,
  "Redis Cache": Zap,
  "Notification Service": Bell,
};

function ServiceCard({ service }: { service: ServiceHealth }) {
  const Icon = serviceIcons[service.name] ?? Server;
  return (
    <div className={cn("rounded-xl p-4 border transition-all duration-300 hover:border-white/20", statusBg[service.status])}>
      <div className="flex items-center justify-between mb-3">
        <div className={cn("p-2 rounded-lg bg-black/20", statusColors[service.status])}>
          <Icon className="size-5" />
        </div>
        <StatusDot status={service.status} pulse />
      </div>
      <h4 className="font-semibold text-sm text-white mb-1.5">{service.name}</h4>
      <div className="space-y-1 text-xs text-white/50">
        <div className="flex justify-between">
          <span>Response</span>
          <span className={cn("font-mono font-medium", service.status === "Critical" ? "text-rose-400" : "text-white/80")}>{service.responseTime}</span>
        </div>
        <div className="flex justify-between">
          <span>Uptime</span>
          <span className="font-mono font-medium text-emerald-400">{service.uptime}%</span>
        </div>
        <div className="flex justify-between">
          <span>Incident</span>
          <span className="text-white/50">{service.lastIncident}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Props ──────────────────────────────────────────
interface Props {
  open: boolean;
  onClose: () => void;
}

// ─── MAIN PANEL ─────────────────────────────────────
export function ProductionMonitoringPanel({ open, onClose }: Props) {
  const [data] = useState(MOCK_PRODUCTION_DATA);
  const [responseTimeRange, setResponseTimeRange] = useState<"1h" | "24h" | "7d">("24h");
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    setLastUpdated(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setLastUpdated(new Date().toLocaleTimeString());
    }, 10000);
    return () => clearInterval(interval);
  }, [open]);

  const { healthOverview, serviceHealth, uptime, responseTime, infrastructure, apis, alerts, incidents, errorRate, releaseImpact, capacity, geoRegions } = data;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
        >
          <div className="relative rounded-2xl border border-emerald-500/20 bg-[#0a0a0a] shadow-2xl shadow-emerald-500/5 mb-4">
            {/* Header bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-white/5 bg-[#0a0a0a]/90 backdrop-blur-xl rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <Radio className="size-5 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Production Observability</h2>
                  <p className="text-xs text-white/40 flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    Live &middot; Updated {lastUpdated}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition"
                >
                  <ChevronUp className="size-5" />
                </button>
              </div>
            </div>

            {/* Scrollable content */}
            <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto custom-scrollbar">

              {/* ─── 1. Health Summary ─────────────── */}
              <Section title="Production Health Summary" icon={Activity} iconColor="text-emerald-500">
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                  <div className="col-span-2 md:col-span-1 flex flex-col items-center justify-center p-4 rounded-xl bg-white/5 border border-white/10">
                    <StatusDot status={healthOverview.overallStatus} pulse />
                    <span className={cn("text-lg font-bold mt-2", statusColors[healthOverview.overallStatus])}>
                      {healthOverview.overallStatus}
                    </span>
                    <span className="text-[10px] text-white/40 uppercase tracking-wider mt-0.5">Overall</span>
                  </div>
                  {[
                    { label: "Total Services", value: healthOverview.totalServices, color: "text-white" },
                    { label: "Healthy", value: healthOverview.healthy, color: "text-emerald-500" },
                    { label: "Warning", value: healthOverview.warning, color: "text-amber-500" },
                    { label: "Critical", value: healthOverview.critical, color: "text-rose-500" },
                    { label: "Last Check", value: healthOverview.lastHealthCheck, color: "text-white/70", small: true },
                  ].map((stat) => (
                    <div key={stat.label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center flex flex-col items-center justify-center">
                      <p className={cn("text-2xl font-bold", stat.color)}>{stat.value}</p>
                      <p className="text-[10px] text-white/40 uppercase tracking-wider mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </Section>

              {/* ─── 2. Service Status Grid ────────── */}
              <Section title="Service Status Grid" icon={Server} iconColor="text-indigo-500">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                  {serviceHealth.map((svc) => (
                    <ServiceCard key={svc.id} service={svc} />
                  ))}
                </div>
              </Section>

              {/* ─── 3. Infrastructure Metrics ─────── */}
              <Section title="Live Infrastructure Metrics" icon={Cpu} iconColor="text-blue-500">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-4">
                    <ProgressBar value={infrastructure.cpu.usage} label="CPU Usage" />
                    <ProgressBar value={infrastructure.memory.usage} label="Memory Usage" />
                    <ProgressBar value={infrastructure.disk.usage} label="Disk Usage" />
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-2 mb-3">
                      <Network className="size-4 text-cyan-400" />
                      <span className="text-sm font-medium text-white">Network Traffic</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[10px] text-white/40">Incoming</p>
                        <p className="text-lg font-bold text-emerald-400">{infrastructure.networkTraffic.incoming}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-white/40">Outgoing</p>
                        <p className="text-lg font-bold text-amber-400">{infrastructure.networkTraffic.outgoing}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Wifi className="size-4 text-indigo-400" />
                        <span className="text-sm font-medium text-white">Active Connections</span>
                      </div>
                      <p className="text-2xl font-bold text-indigo-400">{(infrastructure.activeConnections / 1000).toFixed(1)}k</p>
                      <TrendIndicator value={3.2} />
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Container className="size-4 text-cyan-400" />
                        <span className="text-sm font-medium text-white">Containers</span>
                      </div>
                      <p className="text-2xl font-bold text-cyan-400">{infrastructure.containerCount}</p>
                      <span className="text-[10px] text-emerald-400">+2 since last hour</span>
                    </div>
                  </div>
                </div>
              </Section>

              {/* ─── 4. API Monitoring Table ───────── */}
              <Section title="API Monitoring Table" icon={Terminal} iconColor="text-purple-500">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="text-[10px] text-white/40 uppercase border-b border-white/10">
                        <th className="pb-2 pr-3 font-medium">Endpoint</th>
                        <th className="pb-2 pr-3 font-medium">Method</th>
                        <th className="pb-2 pr-3 font-medium text-right">Avg Latency</th>
                        <th className="pb-2 pr-3 font-medium text-right">Error Rate</th>
                        <th className="pb-2 pr-3 font-medium text-right">Requests</th>
                        <th className="pb-2 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apis.map((api, i) => (
                        <tr key={i} className={cn("border-b border-white/5 hover:bg-white/5 transition", api.avgResponseTime > 500 ? "bg-rose-500/[0.03]" : "")}>
                          <td className="py-2.5 pr-3 font-mono text-xs text-white/80">{api.endpoint}</td>
                          <td className="py-2.5 pr-3">
                            <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-mono font-medium", api.method === "GET" ? "text-emerald-400 bg-emerald-500/10" : "text-amber-400 bg-amber-500/10")}>
                              {api.method}
                            </span>
                          </td>
                          <td className={cn("py-2.5 pr-3 text-right font-mono text-xs", api.avgResponseTime > 500 ? "text-rose-400 font-bold" : api.avgResponseTime > 200 ? "text-amber-400" : "text-emerald-400")}>
                            {api.avgResponseTime}ms
                          </td>
                          <td className={cn("py-2.5 pr-3 text-right font-mono text-xs", api.errorRate > 3 ? "text-rose-400" : api.errorRate > 1 ? "text-amber-400" : "text-emerald-400")}>
                            {api.errorRate}%
                          </td>
                          <td className="py-2.5 pr-3 text-right text-white/40 font-mono text-xs">{(api.requestCount / 1000).toFixed(1)}k</td>
                          <td className="py-2.5 text-right"><StatusDot status={api.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>

              {/* ─── 5. Active Alerts ──────────────── */}
              <Section title="Active Alerts" icon={Bell} iconColor="text-rose-500">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {alerts.map((alert) => {
                    const SevIcon = severityIcons[alert.severity];
                    return (
                      <div key={alert.id} className={cn("rounded-xl p-3.5 border transition hover:border-white/20",
                        alert.severity === "Critical" ? "bg-rose-500/[0.04] border-rose-500/20" :
                        alert.severity === "Warning" ? "bg-amber-500/[0.04] border-amber-500/20" :
                        "bg-blue-500/[0.04] border-blue-500/20"
                      )}>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className={cn("p-1.5 rounded-lg",
                            alert.severity === "Critical" ? "bg-rose-500/10 text-rose-400" :
                            alert.severity === "Warning" ? "bg-amber-500/10 text-amber-400" :
                            "bg-blue-500/10 text-blue-400"
                          )}>
                            <SevIcon className="size-3.5" />
                          </div>
                          <span className={cn("text-[9px] px-2 py-0.5 rounded-full border font-medium uppercase tracking-wider", severityColors[alert.severity])}>
                            {alert.severity}
                          </span>
                        </div>
                        <h4 className="text-xs font-medium text-white mb-0.5 leading-snug">{alert.title}</h4>
                        <p className="text-[10px] text-white/50 mb-1.5">
                          <span className={statusColors[alert.severity === "Critical" ? "Critical" : alert.severity === "Warning" ? "Warning" : "Healthy"]}>{alert.affectedService}</span>
                          {" · "}{alert.time}
                        </p>
                        <p className="text-[10px] text-white/30 border-t border-white/5 pt-1.5 mt-1.5">{alert.suggestedAction}</p>
                      </div>
                    );
                  })}
                </div>
              </Section>

              {/* ─── 6. Incident Timeline ──────────── */}
              <Section title="Incident Timeline" icon={History} iconColor="text-indigo-500">
                <div className="relative border-l-2 border-white/10 pl-5 ml-2 space-y-4">
                  {incidents.map((incident) => {
                    const Icon = incidentIcons[incident.type];
                    return (
                      <div key={incident.id} className="relative">
                        <div className={cn("absolute -left-[22px] flex items-center justify-center w-5 h-5 rounded-full border-2 border-[#0a0a0a]", incidentColors[incident.type])}>
                          <Icon className="size-2.5" />
                        </div>
                        <div className="p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/5 transition">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider", incidentColors[incident.type])}>
                                {incident.type === "Traffic Spike" ? "Traffic" : incident.type}
                              </span>
                              <span className={cn("text-[9px] px-1.5 py-0.5 rounded font-medium",
                                incident.status === "Resolved" ? "bg-emerald-500/10 text-emerald-400" :
                                incident.status === "Ongoing" ? "bg-rose-500/10 text-rose-400" :
                                "bg-amber-500/10 text-amber-400"
                              )}>{incident.status}</span>
                              <span className="text-[10px] text-white/40">{incident.service}</span>
                            </div>
                            <span className="text-[10px] text-white/30 whitespace-nowrap">{incident.timestamp}</span>
                          </div>
                          <p className="text-xs text-white/70">{incident.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Section>

              {/* ─── 7. Response Time Chart ────────── */}
              <Section title="Response Time" icon={Zap} iconColor="text-amber-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-1">
                    {(["1h", "24h", "7d"] as const).map((range) => (
                      <button key={range} onClick={() => setResponseTimeRange(range)}
                        className={cn("px-2 py-1 text-[10px] rounded font-medium transition",
                          responseTimeRange === range
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : "bg-white/5 text-white/40 border border-white/10 hover:bg-white/10"
                        )}>
                        {range === "1h" ? "Last Hour" : range === "24h" ? "Last 24 Hours" : "Last 7 Days"}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] text-white/40">P50 &middot; P95 &middot; P99</span>
                </div>
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {[
                    { label: "Avg", value: `${responseTime.avgResponseTime}ms`, color: "text-cyan-400" },
                    { label: "P95", value: `${responseTime.p95Latency}ms`, color: "text-amber-400" },
                    { label: "P99", value: `${responseTime.p99Latency}ms`, color: "text-rose-400" },
                    { label: "Peak", value: `${responseTime.peakLatency}ms`, color: "text-red-500" },
                  ].map((item) => (
                    <div key={item.label} className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-center">
                      <p className={cn("text-lg font-bold", item.color)}>{item.value}</p>
                      <p className="text-[9px] text-white/40 uppercase tracking-wider">{item.label}</p>
                    </div>
                  ))}
                </div>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={responseTime.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                      <XAxis dataKey="time" stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} interval={3} />
                      <YAxis stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Line type="monotone" dataKey="avg" stroke="#06b6d4" strokeWidth={2} dot={false} name="Avg" />
                      <Line type="monotone" dataKey="p95" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 3" dot={false} name="P95" />
                      <Line type="monotone" dataKey="p99" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="2 4" dot={false} name="P99" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Section>

              {/* ─── 8. Error Analytics + Uptime ───── */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Section title="Error Analytics" icon={AlertTriangle} iconColor="text-rose-500">
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className="text-xl font-bold text-rose-400">{errorRate.currentErrorRate}%</p>
                      <p className="text-[9px] text-white/40 uppercase tracking-wider mt-0.5">Current</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className="text-xl font-bold text-white/70">{errorRate.previousErrorRate}%</p>
                      <p className="text-[9px] text-white/40 uppercase tracking-wider mt-0.5">Previous</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className={cn("text-xl font-bold", errorRate.improvement > 0 ? "text-emerald-400" : "text-rose-400")}>
                        {errorRate.improvement > 0 ? "+" : ""}{errorRate.improvement}%
                      </p>
                      <p className="text-[9px] text-white/40 uppercase tracking-wider mt-0.5">Change</p>
                    </div>
                  </div>
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={errorRate.trend}>
                        <defs>
                          <linearGradient id="errGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                        <XAxis dataKey="time" stroke="#ffffff30" fontSize={9} tickLine={false} axisLine={false} interval={2} />
                        <YAxis stroke="#ffffff30" fontSize={9} tickLine={false} axisLine={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Area type="monotone" dataKey="rate" stroke="#ef4444" strokeWidth={1.5} fill="url(#errGrad)" dot={false} name="Error Rate %" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] text-white/40">
                    <span className="flex items-center gap-1"><AlertCircle className="size-3 text-rose-400" /> Top: Payment Service (4.8%)</span>
                    <span className="flex items-center gap-1"><AlertCircle className="size-3 text-amber-400" /> Affected: Payment, Database</span>
                  </div>
                </Section>

                {/* Uptime Monitoring (alongside Error Analytics) */}
                <Section title="Uptime Monitoring" icon={BarChart3} iconColor="text-emerald-500">
                  <div className="grid grid-cols-5 gap-2 mb-4">
                    {[
                      { label: "Today", value: `${uptime.today}%` },
                      { label: "7 Day", value: `${uptime.last7Days}%` },
                      { label: "30 Day", value: `${uptime.last30Days}%` },
                      { label: "SLA", value: `${uptime.slaTarget}%` },
                      { label: "Down", value: `${uptime.downtimeMinutes}m`, color: "text-rose-400" },
                    ].map((item) => (
                      <div key={item.label} className="p-2 rounded-lg bg-white/5 border border-white/10 text-center">
                        <p className={cn("text-sm font-bold", item.color ?? "text-emerald-400")}>{item.value}</p>
                        <p className="text-[8px] text-white/40 uppercase tracking-wider mt-0.5">{item.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={uptime.trend}>
                        <defs>
                          <linearGradient id="upGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                        <XAxis dataKey="day" stroke="#ffffff30" fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis stroke="#ffffff30" fontSize={9} tickLine={false} axisLine={false} domain={[99, 100]} />
                        <Tooltip content={<ChartTooltip />} />
                        <Area type="monotone" dataKey="uptime" stroke="#10b981" strokeWidth={1.5} fill="url(#upGrad)" dot={{ fill: "#10b981", r: 2 }} name="Uptime %" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Section>
              </div>

              {/* ─── 9. Release Impact ─────────────── */}
              <Section title="Release Impact" icon={GitBranch} iconColor="text-purple-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-center">
                    <p className="text-[10px] text-white/40">Current</p>
                    <p className="text-2xl font-bold text-white">v{releaseImpact.currentVersion}</p>
                    <p className="text-[9px] text-white/30 mt-0.5">{releaseImpact.deploymentTime}</p>
                  </div>
                  <ArrowRight className="size-5 text-white/30" />
                  <div className="text-center">
                    <p className="text-[10px] text-white/40">Previous</p>
                    <p className="text-xl font-bold text-white/60">v{releaseImpact.previousVersion}</p>
                  </div>
                  <ArrowRight className="size-5 text-white/30" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className="text-[9px] text-white/40">Error Change</p>
                      <p className={cn("text-sm font-bold mt-1", releaseImpact.errorRateChange > 0 ? "text-rose-400" : "text-emerald-400")}>
                        <ArrowUpRight className="size-3 inline mr-0.5" />{releaseImpact.errorRateChange}%
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <p className="text-[9px] text-white/40">Latency Change</p>
                      <p className={cn("text-sm font-bold mt-1", releaseImpact.latencyChange > 0 ? "text-rose-400" : "text-emerald-400")}>
                        <ArrowUpRight className="size-3 inline mr-0.5" />{releaseImpact.latencyChange}%
                      </p>
                    </div>
                  </div>
                </div>
                {releaseImpact.rollbackRecommended && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2">
                    <AlertOctagon className="size-4 text-rose-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-rose-400">Rollback Recommended</p>
                      <p className="text-xs text-rose-400/70 mt-0.5">Error rate and latency increased significantly after v{releaseImpact.currentVersion} deployment.</p>
                    </div>
                  </div>
                )}
              </Section>

              {/* ─── 10. Capacity Monitoring ───────── */}
              <Section title="Capacity Monitoring" icon={Gauge} iconColor="text-cyan-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Current Load", value: capacity.currentLoad, suffix: "%" },
                      { label: "Max Capacity", value: capacity.maxCapacity, suffix: "%" },
                      { label: "Utilization", value: capacity.utilization, suffix: "%" },
                      { label: "Forecast", value: capacity.forecastedUsage, suffix: "%", color: "text-amber-400" },
                    ].map((item) => (
                      <div key={item.label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                        <p className={cn("text-xl font-bold", item.color ?? "text-white")}>{item.value}{item.suffix}</p>
                        <p className="text-[9px] text-white/40 uppercase tracking-wider mt-1">{item.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/40">Current Utilization</span>
                        <span className="text-cyan-400 font-medium">{capacity.utilization}%</span>
                      </div>
                      <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500" style={{ width: `${capacity.utilization}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/40">Forecast ({capacity.forecastedDate})</span>
                        <span className="text-amber-400 font-medium">{capacity.forecastedUsage}%</span>
                      </div>
                      <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500" style={{ width: `${capacity.forecastedUsage}%` }} />
                      </div>
                    </div>
                    <p className="text-[10px] text-white/30 flex items-center gap-1">
                      <TrendingUp className="size-3 text-amber-400" />
                      Forecasted to reach {capacity.forecastedUsage}% by {capacity.forecastedDate}. Consider scaling.
                    </p>
                  </div>
                </div>
              </Section>

              {/* Geo Regions (bonus) */}
              <Section title="Geo-Region Status" icon={Globe} iconColor="text-emerald-500">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {geoRegions.map((region) => (
                    <div key={region.region} className={cn("p-3 rounded-xl border transition hover:border-white/20", statusBg[region.status])}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{region.flag}</span>
                          <span className="text-sm font-medium text-white">{region.region}</span>
                        </div>
                        <StatusDot status={region.status} />
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[10px]">
                        <div><span className="text-white/40 block">Latency</span><span className="font-mono text-white/80">{region.latency}ms</span></div>
                        <div><span className="text-white/40 block">Traffic</span><span className="font-mono text-white/80">{region.traffic}</span></div>
                        <div><span className="text-white/40 block">Avail.</span><span className={cn("font-mono", region.availability < 99 ? "text-rose-400" : "text-emerald-400")}>{region.availability}%</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
