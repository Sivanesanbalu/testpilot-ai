"use client";
import { Search, Play, ShieldCheck, ShieldAlert, Activity, RefreshCw, Layers, ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function SyntheticMonitoringPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (projectId) {
      loadDashboard();
      loadProject();
    }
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
      const result = await response.json();
      console.log(result);
      await loadDashboard();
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

  const summary = dashboard.summary;
  const runs = dashboard.recent_runs || [];
  const failures = dashboard.recent_failures || [];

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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        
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
                  <tr key={run.id} className="hover:bg-zinc-900/30 transition-colors">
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
                    <td className="p-4 text-zinc-400 capitalize text-xs">{run.browser || "headless"}</td>
                    <td className="p-4 font-mono text-zinc-300 text-xs">{run.duration_ms} ms</td>
                    <td className="p-4">
                      {run.screenshot_path ? (
                        <img
                          src={`http://localhost:8000/${run.screenshot_path}`}
                          alt="Execution Screen Capture"
                          className="w-24 h-14 object-cover rounded border border-zinc-800 cursor-pointer hover:border-zinc-500 transition"
                          onClick={() => setSelectedImage(`http://localhost:8000/${run.screenshot_path}`)}
                        />
                      ) : (
                        <span className="text-zinc-600 text-xs italic">No Capture available</span>
                      )}
                    </td>
                  </tr>
                ))}
              {runs.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center p-8 text-zinc-600 text-sm">
                    No executable execution tracks reported.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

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
                <tr key={failure.id} className="hover:bg-rose-950/5 transition-colors">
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
                      <img
                        src={`http://localhost:8000/${failure.screenshot_path}`}
                        alt="Failure Incident Capture"
                        className="h-14 w-24 object-cover rounded border border-zinc-800 cursor-pointer hover:border-rose-500/50 transition"
                        onClick={() => setSelectedImage(`http://localhost:8000/${failure.screenshot_path}`)}
                      />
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

      {/* Image Preview Overlay Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 transition-all duration-200"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-[90%] max-h-[90%] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage}
              alt="Telemetry Artifact Screenshot"
              className="max-w-full max-h-[85vh] rounded-lg border border-zinc-700 shadow-2xl"
            />
            <button
              className="absolute -top-12 right-0 bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs px-4 py-2 rounded-md transition-colors border border-rose-500/30 shadow-lg"
              onClick={() => setSelectedImage(null)}
            >
              Close Preview
            </button>
          </div>
        </div>
      )}

    </div>
  );
}