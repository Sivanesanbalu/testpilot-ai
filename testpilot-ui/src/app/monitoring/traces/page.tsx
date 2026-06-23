"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock3,
  Database,
  Filter,
  GitBranch,
  Network,
  RefreshCw,
  Search,
  Server,
  Sparkles,
  Zap,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type TraceRow = {
  trace_id: string;
  root_span_id?: string | null;
  status: "ok" | "warning" | "error" | string;
  duration_ms?: number | null;
  started_at: string;
  ended_at?: string | null;
  service_count: number;
  span_count: number;
  error_count: number;
  release_version?: string | null;
};

type SpanRow = {
  trace_id: string;
  span_id: string;
  parent_span_id?: string | null;
  service_name: string;
  operation_name: string;
  status: string;
  duration_ms?: number | null;
  started_at: string;
  ended_at?: string | null;
  db_statement?: string | null;
  error_message?: string | null;
};

type DependencyEdge = {
  source: string;
  target: string;
  count: number;
  avg_duration_ms: number;
};

const demoTraces: TraceRow[] = [
  {
    trace_id: "trc_login_8f2a91",
    root_span_id: "sp_frontend",
    status: "error",
    duration_ms: 1770,
    started_at: new Date().toISOString(),
    service_count: 4,
    span_count: 5,
    error_count: 1,
    release_version: "2.3.1",
  },
  {
    trace_id: "trc_dashboard_71bc20",
    root_span_id: "sp_frontend",
    status: "ok",
    duration_ms: 620,
    started_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    service_count: 3,
    span_count: 4,
    error_count: 0,
    release_version: "2.3.1",
  },
];

const demoSpans: SpanRow[] = [
  { trace_id: "trc_login_8f2a91", span_id: "sp_frontend", service_name: "Frontend", operation_name: "Click Login", status: "ok", duration_ms: 120, started_at: new Date().toISOString() },
  { trace_id: "trc_login_8f2a91", span_id: "sp_api", parent_span_id: "sp_frontend", service_name: "API", operation_name: "POST /login", status: "ok", duration_ms: 450, started_at: new Date(Date.now() + 120).toISOString() },
  { trace_id: "trc_login_8f2a91", span_id: "sp_auth", parent_span_id: "sp_api", service_name: "Auth Service", operation_name: "Validate credentials", status: "ok", duration_ms: 310, started_at: new Date(Date.now() + 190).toISOString() },
  { trace_id: "trc_login_8f2a91", span_id: "sp_db", parent_span_id: "sp_auth", service_name: "Database", operation_name: "SELECT users", status: "error", duration_ms: 900, started_at: new Date(Date.now() + 270).toISOString(), db_statement: "SELECT * FROM users WHERE email = $1", error_message: "Database timeout" },
  { trace_id: "trc_login_8f2a91", span_id: "sp_jwt", parent_span_id: "sp_auth", service_name: "Auth Service", operation_name: "JWT generation", status: "ok", duration_ms: 80, started_at: new Date(Date.now() + 1180).toISOString() },
];

const demoDependencies: DependencyEdge[] = [
  { source: "Frontend", target: "API", count: 18, avg_duration_ms: 420 },
  { source: "API", target: "Auth Service", count: 12, avg_duration_ms: 310 },
  { source: "Auth Service", target: "Database", count: 12, avg_duration_ms: 760 },
];

const fmtMs = (value?: number | null) => `${value ?? 0}ms`;

export default function TraceExplorerPage() {
  const [apiKey, setApiKey] = useState("");
  const [traceSearch, setTraceSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [minDuration, setMinDuration] = useState("");
  const [traces, setTraces] = useState<TraceRow[]>(demoTraces);
  const [spans, setSpans] = useState<SpanRow[]>(demoSpans);
  const [dependencies, setDependencies] = useState<DependencyEdge[]>(demoDependencies);
  const [selectedTraceId, setSelectedTraceId] = useState(demoTraces[0].trace_id);
  const [rootCause, setRootCause] = useState("Database query timeout in Database. Affected: Login API. Impact: 18% of sessions.");
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("demo");

  const selectedTrace = traces.find((trace) => trace.trace_id === selectedTraceId) ?? traces[0];
  const selectedSpans = spans.filter((span) => span.trace_id === selectedTrace?.trace_id);
  const maxDuration = Math.max(...selectedSpans.map((span) => span.duration_ms ?? 0), 1);
  const services = useMemo(() => Array.from(new Set(spans.map((span) => span.service_name))).sort(), [spans]);
  const stats = useMemo(() => {
    const total = traces.length;
    const failed = traces.filter((trace) => trace.error_count > 0 || trace.status === "error").length;
    const slow = traces.filter((trace) => (trace.duration_ms ?? 0) >= 1000).length;
    const avg = total ? Math.round(traces.reduce((sum, trace) => sum + (trace.duration_ms ?? 0), 0) / total) : 0;
    return { total, failed, slow, avg };
  }, [traces]);

  async function loadTraces() {
    if (!apiKey) return;
    setIsLoading(true);
    try {
      const headers = { "X-RUM-API-Key": apiKey };
      const params = {
        trace_id: traceSearch || undefined,
        service: serviceFilter || undefined,
        status: statusFilter || undefined,
        min_duration_ms: minDuration || undefined,
      };
      const [traceRes, depsRes] = await Promise.all([
        api.get("/api/v1/traces", { headers, params }),
        api.get("/api/v1/dependencies", { headers }),
      ]);
      const nextTraces = traceRes.data.traces ?? [];
      setTraces(nextTraces.length ? nextTraces : demoTraces);
      setDependencies(depsRes.data.edges?.length ? depsRes.data.edges : demoDependencies);
      setSelectedTraceId((nextTraces[0]?.trace_id as string | undefined) ?? demoTraces[0].trace_id);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch {
      setTraces(demoTraces);
      setDependencies(demoDependencies);
      setLastUpdated("demo");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function loadDetail() {
      if (!apiKey || !selectedTraceId) return;
      try {
        const res = await api.get(`/api/v1/traces/${selectedTraceId}`, {
          headers: { "X-RUM-API-Key": apiKey },
        });
        setSpans(res.data.spans?.length ? res.data.spans : demoSpans);
        setRootCause(res.data.ai_root_cause?.root_cause ?? "No trace-aware root cause returned for this trace.");
      } catch {
        setSpans(demoSpans);
      }
    }
    loadDetail();
  }, [apiKey, selectedTraceId]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <BreadcrumbNav
          items={[
            { label: "Monitoring", href: "/monitoring/real-user-monitoring" },
            { label: "Trace Explorer" },
          ]}
          showHome
        />

        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
                <GitBranch className="size-5" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-white">Trace Explorer</h1>
                <p className="text-sm text-white/45">Frontend to API to database timing</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="RUM API key"
              className="h-10 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-white outline-none focus:border-cyan-400"
            />
            <button
              onClick={loadTraces}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-4 text-sm font-medium text-cyan-200 hover:bg-cyan-500/15"
            >
              <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
              Refresh
            </button>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-4">
          {[
            { label: "Total Traces", value: stats.total, icon: Activity, tone: "text-cyan-300" },
            { label: "Slow Traces", value: stats.slow, icon: Clock3, tone: "text-amber-300" },
            { label: "Failed Traces", value: stats.failed, icon: AlertTriangle, tone: "text-rose-300" },
            { label: "Average Duration", value: fmtMs(stats.avg), icon: Zap, tone: "text-emerald-300" },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wide text-white/35">{item.label}</span>
                <item.icon className={cn("size-4", item.tone)} />
              </div>
              <div className="mt-3 text-2xl font-semibold text-white">{item.value}</div>
            </div>
          ))}
        </section>

        <section className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
            <label className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-white/30" />
              <input
                value={traceSearch}
                onChange={(event) => setTraceSearch(event.target.value)}
                placeholder="Search trace ID"
                className="h-10 w-full rounded-lg border border-white/10 bg-black/20 pl-9 pr-3 text-sm text-white outline-none focus:border-cyan-400"
              />
            </label>
            <select value={serviceFilter} onChange={(event) => setServiceFilter(event.target.value)} className="h-10 rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none focus:border-cyan-400">
              <option value="">All services</option>
              {services.map((service) => <option key={service} value={service}>{service}</option>)}
            </select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none focus:border-cyan-400">
              <option value="">All statuses</option>
              <option value="ok">OK</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>
            <input
              value={minDuration}
              onChange={(event) => setMinDuration(event.target.value)}
              placeholder="Min ms"
              type="number"
              className="h-10 rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none focus:border-cyan-400"
            />
            <button onClick={loadTraces} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm text-white/80 hover:bg-white/[0.07]">
              <Filter className="size-4" />
              Apply
            </button>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1.35fr]">
          <div className="rounded-lg border border-white/10 bg-white/[0.03]">
            <div className="border-b border-white/10 px-4 py-3 text-sm font-medium text-white">Recent Traces</div>
            <div className="divide-y divide-white/10">
              {traces.map((trace) => (
                <button
                  key={trace.trace_id}
                  onClick={() => setSelectedTraceId(trace.trace_id)}
                  className={cn(
                    "grid w-full grid-cols-[1fr_auto] gap-3 px-4 py-3 text-left hover:bg-white/[0.04]",
                    selectedTrace?.trace_id === trace.trace_id && "bg-cyan-500/10",
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate font-mono text-sm text-white">{trace.trace_id}</div>
                    <div className="mt-1 text-xs text-white/40">
                      {trace.service_count} services · {trace.span_count} spans · {trace.release_version ?? "unreleased"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={cn("text-sm font-semibold", trace.status === "error" ? "text-rose-300" : "text-emerald-300")}>{fmtMs(trace.duration_ms)}</div>
                    <div className="mt-1 text-xs capitalize text-white/35">{trace.status}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-sm text-white">{selectedTrace?.trace_id}</div>
                <div className="mt-1 text-xs text-white/40">Waterfall · updated {lastUpdated}</div>
              </div>
              <span className={cn("rounded-md border px-2 py-1 text-xs capitalize", selectedTrace?.status === "error" ? "border-rose-500/25 text-rose-300" : "border-emerald-500/25 text-emerald-300")}>
                {selectedTrace?.status ?? "ok"}
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {selectedSpans.map((span) => (
                <div key={span.span_id} className="grid gap-3 md:grid-cols-[130px_1fr_72px] md:items-center">
                  <div className="truncate text-sm text-white/70">{span.service_name}</div>
                  <div className="h-8 rounded-lg border border-white/10 bg-black/25 p-1">
                    <div
                      className={cn("h-full rounded-md", span.status === "error" ? "bg-rose-500/70" : span.service_name.toLowerCase().includes("database") ? "bg-amber-400/70" : "bg-cyan-400/70")}
                      style={{ width: `${Math.max(8, ((span.duration_ms ?? 0) / maxDuration) * 100)}%` }}
                      title={span.operation_name}
                    />
                  </div>
                  <div className="font-mono text-sm text-white">{fmtMs(span.duration_ms)}</div>
                  <div className="md:col-start-2 truncate text-xs text-white/40">{span.operation_name}</div>
                  <div className="text-xs text-rose-300">{span.error_message}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4 xl:col-span-2">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
              <Network className="size-4 text-cyan-300" />
              Service Dependency Map
            </div>
            <div className="space-y-3">
              {dependencies.map((edge) => (
                <div key={`${edge.source}-${edge.target}`} className="grid gap-3 rounded-lg border border-white/10 bg-black/20 p-3 md:grid-cols-[1fr_auto_1fr_auto] md:items-center">
                  <div className="flex items-center gap-2 text-white"><Server className="size-4 text-white/35" />{edge.source}</div>
                  <ArrowRight className="size-4 text-white/30" />
                  <div className="flex items-center gap-2 text-white"><Database className="size-4 text-white/35" />{edge.target}</div>
                  <div className="font-mono text-sm text-cyan-200">{fmtMs(edge.avg_duration_ms)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
              <Sparkles className="size-4 text-emerald-300" />
              Trace-Aware RCA
            </div>
            <p className="text-sm leading-6 text-white/65">{rootCause}</p>
            <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-100">
              Release {selectedTrace?.release_version ?? "unknown"} shows {selectedTrace?.error_count ?? 0} failed span(s) in this trace.
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
            <Database className="size-4 text-amber-300" />
            Top Slow Queries
          </div>
          <div className="space-y-3">
            {selectedSpans.filter((span) => span.db_statement).map((span) => (
              <div key={span.span_id} className="grid gap-2 rounded-lg border border-white/10 bg-black/20 p-3 md:grid-cols-[1fr_auto]">
                <code className="truncate text-xs text-white/65">{span.db_statement}</code>
                <span className="font-mono text-sm text-amber-200">{fmtMs(span.duration_ms)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
