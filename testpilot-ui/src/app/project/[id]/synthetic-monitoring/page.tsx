"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Search, Play, ShieldCheck, ShieldAlert, Activity, RefreshCw, Layers, ChevronLeft 
} from "lucide-react";
// Step 1: Replaced with extended Recharts imports including BarChart and Bar
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from "recharts";

export default function SyntheticMonitoringPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  // Step 2: Track health indices chronologically
  const [healthTrend, setHealthTrend] = useState<any[]>([]);
  // Added browser telemetry distribution tracking frame
  const [browserData, setBrowserData] = useState<any[]>([]);
  // Added duration metrics historical telemetry tracking frame
  const [durationTrend, setDurationTrend] = useState<any[]>([]);
  // Added success rate historical trend metrics tracking frame
  const [successTrend, setSuccessTrend] = useState<any[]>([]);
  // Added slowest execution runs tracking frame
  const [slowRuns, setSlowRuns] = useState<any[]>([]);
  // Added incident severity distribution tracking frame
  const [severityData, setSeverityData] = useState<any[]>([]);
  // Added verification status distribution tracking frame
  const [statusData, setStatusData] = useState<any[]>([]);

  useEffect(() => {
    if (projectId) {
      loadDashboard();
      loadProject();
      loadHealthTrend();
      loadBrowserDistribution();
      loadDurationTrend();
      loadSuccessTrend();
      loadSlowRuns();
      loadSeverityDistribution();
      loadStatusDistribution();
    }

    // Step 4: Interval sync sweeping telemetry assets concurrently every 30s
    const interval = setInterval(() => {
      loadDashboard();
      loadHealthTrend();
      loadBrowserDistribution();
      loadDurationTrend();
      loadSuccessTrend();
      loadSlowRuns();
      loadSeverityDistribution();
      loadStatusDistribution();
    }, 30000);

    return () => clearInterval(interval);
  }, [projectId]);

  async function loadDashboard() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/dashboard");
      const data = await response.json();
      setDashboard(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function loadProject() {
    try {
      const response = await fetch(`http://localhost:8000/project/${projectId}`);
      const data = await response.json();
      setProject(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Step 3: Fetch health data aggregation pipeline metrics
  async function loadHealthTrend() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/health-trend");
      const data = await response.json();
      setHealthTrend(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Fetch telemetry allocations tracking metrics
  async function loadBrowserDistribution() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/browser-distribution");
      const data = await response.json();
      setBrowserData(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Fetch duration latency distribution pipeline metrics
  async function loadDurationTrend() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/duration-trend");
      const data = await response.json();
      setDurationTrend(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Fetch success rate trend distribution metrics
  async function loadSuccessTrend() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/success-rate-trend");
      const data = await response.json();
      setSuccessTrend(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Fetch performance baseline slow execution traces
  async function loadSlowRuns() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/slowest-runs");
      const data = await response.json();
      setSlowRuns(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Fetch incident severity layout allocation metrics
  async function loadSeverityDistribution() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/severity-distribution");
      const data = await response.json();
      setSeverityData(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Fetch tracking status code layout logs metrics
  async function loadStatusDistribution() {
    try {
      const response = await fetch("http://localhost:8000/synthetic/status-distribution");
      const data = await response.json();
      setStatusData(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function runSyntheticTest() {
    if (!project?.website) return;

    try {
      setRunning(true);
      const response = await fetch("http://localhost:8000/synthetic/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: project.website }),
      });
      await response.json();
      await loadDashboard();
      await loadHealthTrend();
      await loadBrowserDistribution();
      await loadDurationTrend();
      await loadSuccessTrend();
      await loadSlowRuns();
      await loadSeverityDistribution();
      await loadStatusDistribution();
    } catch (error) {
      console.error(error);
    } finally {
      setRunning(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-zinc-400 flex items-center justify-center font-medium gap-3">
        <RefreshCw className="h-5 w-5 animate-spin text-emerald-500" />
        Loading Synthetic Monitoring Dashboard...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-black text-zinc-400 flex items-center justify-center font-medium">
        Loading Project Context...
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen bg-black text-red-400 flex items-center justify-center font-medium">
        Failed to load monitoring dashboard state.
      </div>
    );
  }

  const summary = dashboard.summary || { total_runs: 0, passed: 0, failed: 0, success_rate: 0, avg_duration: 0 };
  const runs = dashboard.recent_runs || [];
  const failures = dashboard.recent_failures || [];

  const validHealthRuns = runs.filter(
    (run: any) => Number(run.health_score) > 0
  );

  const avgHealthScore =
    validHealthRuns.length > 0
      ? Math.round(
          validHealthRuns.reduce(
            (acc: number, run: any) =>
              acc + Number(run.health_score),
            0
          ) / validHealthRuns.length
        )
      : 0;
  const latestAiRun = runs.find((r: any) => r.ai_summary);

  // Pie Chart Configuration Elements
  const pieData = [
    {
      name: "PASS",
      value: summary.passed,
    },
    {
      name: "FAIL",
      value: summary.failed,
    },
  ];

  const COLORS = ["#10b981", "#ef4444"];

  return (
    <div className="min-h-screen bg-black text-zinc-100 p-8 space-y-8 font-sans antialiased selection:bg-emerald-500/30">
      
      {/* Top Navigation & Header Section */}
      <div className="space-y-3 pb-2">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200 transition-colors bg-transparent border-none p-0 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Projects
        </button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              Synthetic Monitoring
            </h1>
            <p className="text-zinc-400 text-sm mt-0.5">
              Enterprise Observability Dashboard
            </p>
          </div>

          <div>
            <button
              onClick={runSyntheticTest}
              disabled={running}
              className={`flex items-center gap-2 font-medium px-5 py-2.5 rounded-lg transition-all text-sm border ${
                running
                  ? "bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed"
                  : "bg-emerald-500 border-emerald-400 text-black hover:bg-emerald-400 font-semibold shadow-lg shadow-emerald-500/10"
              }`}
            >
              {running ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Running Test Engine...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Run Synthetic Test
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Analytics KPI Matrix Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
        
        <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 relative overflow-hidden">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Total Runs</h2>
          <p className="text-3xl font-bold tracking-tight mt-2 text-white">{summary.total_runs}</p>
          <span className="absolute bottom-0 right-0 p-3 opacity-[0.03] text-white"><Layers size={40} /></span>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Passed</h2>
            <span className="text-xs text-emerald-400 font-mono">↗ Active</span>
          </div>
          <p className="text-3xl font-bold tracking-tight mt-2 text-emerald-400">{summary.passed}</p>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 relative overflow-hidden">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Failed</h2>
          <p className="text-3xl font-bold tracking-tight mt-2 text-rose-500">{summary.failed}</p>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Success Rate</h2>
            <span className="text-xs text-emerald-400 font-mono">↗ High</span>
          </div>
          <p className="text-3xl font-bold tracking-tight mt-2 text-white">{summary.success_rate}%</p>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 relative overflow-hidden">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Avg Duration</h2>
          <p className="text-3xl font-bold tracking-tight mt-2 text-white">{summary.avg_duration}<span className="text-xs ml-1 text-zinc-500 font-normal">ms</span></p>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 relative overflow-hidden">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Failures Logged</h2>
          <p className="text-3xl font-bold tracking-tight mt-2 text-amber-500">{failures.length}</p>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
            Health Score
          </h2>
          <p className="text-3xl font-bold mt-2 text-cyan-400">
            {avgHealthScore}
          </p>
        </div>

      </div>

      {/* Step 5: Rendered the Interactive Health Score Line Chart Trend Framework */}
      <div className="bg-[#121214] border border-zinc-800 rounded-xl p-6 shadow-md">
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-500" />
          Health Score Historical Trend
        </h2>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={healthTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis 
                dataKey="run_id" 
                stroke="#71717a" 
                fontSize={12} 
                tickLine={false}
                dy={10}
              />
              <YAxis 
                domain={[0, 100]} 
                stroke="#71717a" 
                fontSize={12} 
                tickLine={false}
                dx={-5}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", borderRadius: "8px" }}
                labelStyle={{ color: "#a1a1aa", fontFamily: "monospace" }}
                itemStyle={{ color: "#10b981" }}
              />
              <Line
                type="monotone"
                dataKey="health_score"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ stroke: "#10b981", strokeWidth: 1, r: 3, fill: "#09090b" }}
                activeDot={{ r: 5, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Added PASS vs FAIL Distribution Framework */}
        <div className="bg-[#121214] border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            PASS vs FAIL Distribution
          </h2>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip 
                  contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", borderRadius: "8px" }}
                  itemStyle={{ color: "#ffffff" }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Added Browser Distribution Card Framework (Styled seamlessly to match theme dark UI layout) */}
        <div className="bg-[#121214] border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Browser Distribution
          </h2>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={browserData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis 
                  dataKey="browser" 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false}
                  dx={-5}
                  allowDecimals={false}
                />
                <Tooltip 
                  cursor={{ fill: '#ffffff', opacity: 0.05 }}
                  contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", borderRadius: "8px" }}
                  labelStyle={{ color: "#a1a1aa" }}
                  itemStyle={{ color: "#3b82f6" }}
                />
                <Bar
                  dataKey="count"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Added Response Duration Trend Framework (Positioned dynamically beneath allocation segments) */}
      <div className="bg-[#121214] border border-zinc-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Response Duration Trend
        </h2>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={durationTrend}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#27272a"
              />
              <XAxis
                dataKey="run_id"
                stroke="#71717a"
              />
              <YAxis
                stroke="#71717a"
              />
              <Tooltip 
                contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", borderRadius: "8px" }}
                labelStyle={{ color: "#a1a1aa", fontFamily: "monospace" }}
                itemStyle={{ color: "#f59e0b" }}
              />
              <Line
                type="monotone"
                dataKey="duration_ms"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ stroke: "#f59e0b", strokeWidth: 1, r: 3, fill: "#09090b" }}
                activeDot={{ r: 5, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Added Success Rate Trend Framework */}
      <div className="bg-[#121214] border border-zinc-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Success Rate Trend
        </h2>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={successTrend}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#27272a"
              />
              <XAxis
                dataKey="run_id"
                stroke="#71717a"
              />
              <YAxis
                domain={[0, 100]}
                stroke="#71717a"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#09090b",
                  borderColor: "#27272a",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "#a1a1aa", fontFamily: "monospace" }}
                itemStyle={{ color: "#22c55e" }}
              />
              <Line
                type="monotone"
                dataKey="success_rate"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{ stroke: "#22c55e", strokeWidth: 1, r: 3, fill: "#09090b" }}
                activeDot={{ r: 5, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Added Top Slowest Executions Card Framework */}
      <div className="bg-[#121214] border border-zinc-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Top Slowest Executions
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                <th className="p-3 w-24">Run ID</th>
                <th className="p-3">Target URL</th>
                <th className="p-3 w-36">Duration</th>
                <th className="p-3 w-28">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800/60 text-sm">
              {slowRuns.map((run: any) => (
                <tr key={run.run_id} className="hover:bg-zinc-900/20 transition-colors">
                  <td className="p-3 font-mono text-zinc-500 text-xs">{run.run_id}</td>
                  <td className="p-3 text-zinc-300 break-all font-mono text-xs">{run.url}</td>
                  <td className="p-3 font-mono font-semibold text-amber-400">
                    {run.duration_ms} ms
                  </td>
                  <td className="p-3">
                    {run.status === "PASS" ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400">
                        {run.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-rose-500/10 text-rose-400">
                        {run.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {slowRuns.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center p-6 text-zinc-600 text-xs italic">
                    No tracing logs registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Runs Table Module */}
      <div className="bg-[#121214] border border-zinc-800/80 rounded-xl overflow-hidden p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-500" />
            <h2 className="text-lg font-semibold text-white">Recent Synthetic Execution Logs</h2>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search target URLs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 border border-zinc-800 rounded-lg bg-black text-zinc-200 text-sm placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 text-xs font-semibold uppercase tracking-wider bg-black/40">
                <th className="p-4 w-16">ID</th>
                <th className="p-4">Target URL</th>
                <th className="p-4 w-28">Status</th>
                <th className="p-4 w-24">Health</th>
                <th className="p-4 w-32">Performance</th>
                <th className="p-4 w-28">Browser</th>
                <th className="p-4 w-32">Response Duration</th>
                <th className="p-4 w-40">Artifact Visual</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800/60 text-sm">
              {runs
                .filter((run: any) =>
                  run.url?.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((run: any) => (
                  <tr
                    key={run.id}
                    className="hover:bg-zinc-900/30 transition-colors cursor-pointer"
                    onClick={() =>
                      router.push(
                        `/project/${projectId}/synthetic-monitoring/run/${run.id}`
                      )
                    }
                  >
                    <td className="p-4 font-mono text-zinc-500 text-xs">{run.id}</td>
                    <td className="p-4 font-medium text-zinc-200 break-all">{run.url}</td>
                    <td className="p-4">
                      {run.status === "PASS" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">
                          <ShieldCheck size={12} /> {run.status}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400">
                          <ShieldAlert size={12} /> {run.status}
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-mono text-cyan-400 font-semibold">
                      {run.health_score || "-"}
                    </td>
                    <td className="p-4 font-medium text-zinc-300">
                      {run.performance_rating || "-"}
                    </td>
                    <td className="p-4 text-zinc-400 capitalize text-xs">{run.browser || "headless"}</td>
                    <td className="p-4 font-mono text-zinc-300 text-xs">{run.duration_ms} ms</td>
                    <td className="p-4">
                      {run.screenshot_path ? (
                        <a
                          href={`http://localhost:8000/${run.screenshot_path}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <img
                            src={`http://localhost:8000/${run.screenshot_path}`}
                            alt="Execution Screen Capture"
                            className="w-24 h-14 object-cover rounded border border-zinc-800 hover:border-zinc-500 transition"
                          />
                        </a>
                      ) : (
                        <span className="text-zinc-600 text-xs italic">No Capture available</span>
                      )}
                    </td>
                  </tr>
                ))}
              {runs.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center p-8 text-zinc-600 text-sm">
                    No executable execution tracks reported.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Observability Insights Section */}
      {latestAiRun?.ai_summary && (
        <div className="bg-[#121214] border border-cyan-900/60 rounded-xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 p-4 text-cyan-500/10 pointer-events-none">
            <Layers size={80} />
          </div>
          <h2 className="text-lg font-semibold text-cyan-400 mb-3 flex items-center gap-2">
            <Activity size={18} className="text-cyan-400 animate-pulse" />
            AI Observability Insights
          </h2>
          <p className="text-zinc-300 text-sm leading-relaxed mb-4 max-w-4xl">
            {latestAiRun.ai_summary}
          </p>
          {latestAiRun.ai_recommendation && (
            <div className="text-xs text-emerald-400 font-medium bg-emerald-500/5 border border-emerald-500/10 px-3.5 py-2 rounded-lg inline-block">
              <span className="font-bold uppercase tracking-wider text-emerald-500 mr-1.5">Recommendation:</span> 
              {latestAiRun.ai_recommendation}
            </div>
          )}
        </div>
      )}

      {/* Recent Failures Analysis Table */}
      <div className="bg-[#121214] border border-zinc-800/80 rounded-xl overflow-hidden p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-rose-500" />
          <h2 className="text-lg font-semibold text-white">Failure Root Cause Telemetry</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 text-xs font-semibold uppercase tracking-wider bg-black/40">
                <th className="p-4 w-20">Fail ID</th>
                <th className="p-4 w-20">Run ID</th>
                <th className="p-4 w-1/4">Runtime Error Context</th>
                <th className="p-4 w-1/6">Inferred Root Cause</th>
                <th className="p-4 w-28">Severity</th>
                <th className="p-4 w-1/4">Engine Recommendation</th>
                <th className="p-4 w-36">Crash Capture</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800/60 text-sm">
              {failures.map((failure: any) => (
                <tr
                  key={failure.id}
                  className="hover:bg-rose-950/5 transition-colors cursor-pointer"
                  onClick={() =>
                    router.push(
                      `/project/${projectId}/synthetic-monitoring/run/${failure.run_id}`
                    )
                  }
                >
                  <td className="p-4 font-mono text-zinc-500 text-xs">{failure.id}</td>
                  <td className="p-4 font-mono text-zinc-500 text-xs">{failure.run_id}</td>
                  <td className="p-4">
                    <div className="font-mono text-xs text-rose-400 break-words line-clamp-3">
                      {failure.error_message}
                    </div>
                  </td>
                  <td className="p-4 text-zinc-300 font-medium break-words">{failure.root_cause || "Unidentified"}</td>
                  <td className="p-4">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium uppercase ${
                      failure.severity === "critical" || failure.severity === "high"
                        ? "bg-rose-500/10 text-rose-400" 
                        : "bg-amber-500/10 text-amber-400"
                    }`}>
                      {failure.severity || "warning"}
                    </span>
                  </td>
                  <td className="p-4 text-zinc-400 text-xs leading-relaxed break-words">
                    {failure.recommendation || "Verify network trace logs."}
                  </td>
                  <td className="p-4">
                    {failure.screenshot_path ? (
                      <a 
                        href={`http://localhost:8000/${failure.screenshot_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <img
                          src={`http://localhost:8000/${failure.screenshot_path}`}
                          alt="Failure Incident Capture"
                          className="h-14 w-24 object-cover rounded border border-zinc-800 hover:border-rose-500/50 transition"
                        />
                      </a>
                    ) : (
                      <span className="text-zinc-600 text-xs italic">None</span>
                    )}
                  </td>
                </tr>
              ))}
              {failures.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center p-8 text-emerald-400/80 text-sm font-medium">
                    Excellent. Zero active operational critical failure profiles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}