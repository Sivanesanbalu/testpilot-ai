"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  RefreshCw, Terminal, Clock, Globe, Shield, Monitor, ChevronLeft, AlertTriangle, CheckCircle, Info, Maximize2 
} from "lucide-react";

// Step 4: Declared complete interface extensions explicitly mapping incoming JSON telemetry properties
interface RunTelemetry {
  id: number;
  project_id: string;
  url: string;
  browser: string;
  status: "PASS" | "FAIL" | string;
  duration_ms: number;
  screenshot_path: string | null;
  video_path: string | null;
  started_at: string;
  completed_at: string | null;
  
  // AI Success Metrics
  health_score?: string;
  performance_rating?: string;
  ai_summary?: string;
  ai_recommendation?: string;
}

export default function RunDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const runId = params?.runId as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showImage, setShowImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (runId) {
      loadRun();
    }

    const interval = setInterval(() => {
      loadRun();
    }, 30000);

    return () => clearInterval(interval);
  }, [runId]);

  // Step 1: Fetches the payload structure matching state setters cleanly
  async function loadRun() {
    try {
      const response = await fetch(
        `http://localhost:8000/synthetic/run-details/${runId}`
      );
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-zinc-400 flex items-center justify-center font-medium gap-3">
        <RefreshCw className="h-5 w-5 animate-spin text-emerald-500" />
        Loading Track Profile Details...
      </div>
    );
  }

  if (!data || data.error) {
    return (
      <div className="min-h-screen bg-black text-rose-400 flex items-center justify-center font-medium flex-col gap-4">
        <div className="text-sm">Error: {data?.error || "Run context metrics data profile unavailable."}</div>
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Go Back
        </button>
      </div>
    );
  }

  const run: RunTelemetry = data.run;
  const logs = data.logs || [];
  const failures = data.failures || [];
  const stepScreenshots = data.step_screenshots || [];

  return (
    <div className="min-h-screen bg-black text-zinc-100 p-8 space-y-6 font-sans antialiased selection:bg-emerald-500/30">
      
      {/* Top Navigation & Header Section */}
      <div className="space-y-3 pb-2 border-b border-zinc-800/80">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200 transition-colors bg-transparent border-none p-0 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <Terminal className="h-7 w-7 text-emerald-400" />
              Run Specifics <span className="font-mono text-zinc-500 text-2xl">#{run.id}</span>
            </h1>
            <p className="text-zinc-400 text-sm mt-0.5">
              Synthetic Telemetry System Diagnostics Trace
            </p>
          </div>
        </div>
      </div>

      {/* Metric Breakdown Display Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-[#121214] border border-zinc-800/80 p-5 rounded-xl flex items-start gap-3.5">
          <Globe className="h-5 w-5 text-zinc-500 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Target Destination</h2>
            <p className="text-sm font-medium mt-1 text-zinc-200 break-all font-mono">
              {run.url === "string" ? (
                <span className="text-rose-400 font-sans font-semibold">Invalid URL</span>
              ) : (
                run.url
              )}
            </p>
            {run.url !== "string" && (
              <a
                href={run.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-emerald-400 hover:text-emerald-300 text-sm"
              >
                Open Website ↗
              </a>
            )}
          </div>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 p-5 rounded-xl flex items-start gap-3.5">
          {run.status === "PASS" ? (
            <CheckCircle className="h-5 w-5 text-emerald-500 mt-0.5" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-rose-500 mt-0.5" />
          )}
          <div>
            <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Status</h2>
            <div className="mt-1">
              {run.status === "PASS" ? (
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {run.status}
                </span>
              ) : (
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  {run.status}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 p-5 rounded-xl flex items-start gap-3.5">
          <Monitor className="h-5 w-5 text-zinc-500 mt-0.5" />
          <div>
            <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Runtime Host</h2>
            <p className="text-base font-semibold mt-0.5 text-zinc-200 capitalize">{run.browser || "headless"}</p>
          </div>
        </div>

        <div className="bg-[#121214] border border-zinc-800/80 p-5 rounded-xl flex items-start gap-3.5">
          <Clock className="h-5 w-5 text-zinc-500 mt-0.5" />
          <div>
            <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Execution Latency</h2>
            <p className="text-base font-semibold mt-0.5 font-mono text-zinc-200">{run.duration_ms}<span className="text-xs ml-0.5 font-normal text-zinc-500">ms</span></p>
          </div>
        </div>

      </div>

      {/* Main Structural Layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left 2 Columns: Failures and Logs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Step 2: Enhanced Failures Container Section */}
          <div className="bg-[#121214] border border-zinc-800/80 rounded-xl overflow-hidden p-6 space-y-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-400" />
              <h2 className="text-lg font-semibold text-white">Failure Root Cause Telemetry</h2>
            </div>

            {/* Enterprise Style: Dedicated AI Failure Analysis Insights Section (Shown only on FAIL) */}
            {run.status !== "PASS" && failures.length > 0 && (
              <div className="bg-black/40 border border-zinc-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  AI Intelligent Failure Insights
                </h3>

                <div className="space-y-4 divide-y divide-zinc-800/60">
                  {failures.map((failure: any) => (
                    <div key={failure.id} className="pt-4 first:pt-0 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="text-rose-400 font-mono text-sm font-semibold bg-rose-500/5 px-2.5 py-1 rounded border border-rose-500/10">
                          Classification: {failure.root_cause || "Unidentified"}
                        </div>
                        {failure.confidence && (
                          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                            Confidence: 
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                              {failure.confidence}
                            </span>
                          </div>
                        )}
                      </div>

                      {failure.ai_summary && (
                        <div className="text-zinc-300 text-sm leading-relaxed bg-zinc-900/40 p-3 rounded-lg border border-zinc-800/60">
                          <span className="block text-xs font-semibold uppercase text-zinc-400 mb-1">Summary Analysis</span>
                          {failure.ai_summary}
                        </div>
                      )}

                      {failure.impact && (
                        <div className="text-xs text-zinc-400 flex items-center gap-1">
                          <span className="font-semibold text-zinc-500">Blast Radius / Impact:</span>
                          <span className="text-amber-400 bg-amber-500/5 px-1.5 py-0.5 rounded border border-amber-500/10 font-mono">{failure.impact}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Replaced passive placeholder message with AI Optimization View panels on successful checkouts */}
            {run.status === "PASS" && (
              <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-5 space-y-4 shadow-sm">
                <div className="flex items-center justify-between gap-4 border-b border-emerald-500/10 pb-3">
                  <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    AI Optimization & Success Insights
                  </h3>
                  {run.performance_rating && (
                    <span className="text-xs px-2.5 py-1 font-bold rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 capitalize font-mono">
                      Rating: {run.performance_rating}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start pt-1">
                  <div className="bg-black/40 border border-zinc-800/60 p-4 rounded-lg flex flex-col justify-center items-center text-center">
                    <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">System Health Score</span>
                    <span className="text-3xl font-black text-white tracking-tight mt-1 font-mono">
                      {run.health_score || "100"}<span className="text-xs text-zinc-500 font-normal ml-0.5">/100</span>
                    </span>
                  </div>

                  <div className="md:col-span-2 space-y-3">
                    {run.ai_summary && (
                      <div className="text-sm leading-relaxed text-zinc-300">
                        <span className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-0.5">Runtime Summary</span>
                        {run.ai_summary}
                      </div>
                    )}
                    
                    {run.ai_recommendation && (
                      <div className="text-xs leading-relaxed text-zinc-400 bg-black/30 p-2.5 rounded border border-zinc-800/50 flex gap-2">
                        <Info className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-zinc-300 block mb-0.5">Proactive SRE Suggestion</span>
                          {run.ai_recommendation}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Standard Telemetry Tabular Breakdown Details (Rendered if failures exist) */}
            {run.status !== "PASS" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse table-fixed">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400 text-xs font-semibold uppercase tracking-wider bg-black/40">
                      <th className="p-3 w-1/3">Runtime Error Context</th>
                      <th className="p-3 w-1/4">Root Cause</th>
                      <th className="p-3 w-24">Severity</th>
                      <th className="p-3 w-1/3">Engine Recommendation</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {failures.map((failure: any) => (
                      <tr key={failure.id} className="cursor-pointer hover:bg-zinc-900/40 transition-colors">
                        <td className="p-3 vertical-top">
                          <div className="font-mono text-xs text-rose-400 break-words line-clamp-4">
                            {failure.error_message}
                          </div>
                        </td>
                        <td className="p-3 text-zinc-300 font-medium break-words">{failure.root_cause || "Unidentified"}</td>
                        <td className="p-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium uppercase ${
                            failure.severity === "critical" || failure.severity === "high"
                              ? "bg-rose-500/10 text-rose-400" 
                              : "bg-amber-500/10 text-amber-400"
                          }`}>
                            {failure.severity || "warning"}
                          </span>
                        </td>
                        <td className="p-3 text-zinc-400 text-xs leading-relaxed break-words">
                          {failure.recommendation || "Verify system network log traces."}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Execution Sequential Trace Logs Section */}
          <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Info className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-white">Execution Logs</h2>
            </div>

            <div className="border border-zinc-800/60 rounded-lg overflow-hidden bg-black/40 divide-y divide-zinc-800/50">
              {logs.map((log: any) => (
                <div
                  key={log.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-900/20 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className={`inline-block px-2 py-0.5 rounded font-mono text-xs font-bold uppercase tracking-wider text-center min-w-[70px] ${
                      log.log_level === "ERROR" || log.log_level === "CRITICAL"
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        : log.log_level === "WARN" || log.log_level === "WARNING"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}>
                      {log.log_level}
                    </span>
                    <span className="text-sm font-mono text-zinc-300 break-all">{log.message}</span>
                  </div>

                  <div className="text-xs text-zinc-500 font-mono whitespace-nowrap self-end sm:self-center">
                    {log.created_at ? new Date(log.created_at).toLocaleString() : "N/A"}
                  </div>
                </div>
              ))}

              {logs.length === 0 && (
                <div className="p-8 text-center text-zinc-600 text-sm italic">
                  No automated event streaming output data generated.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right 1 Column: Visual Capture Context Panel */}
        <div className="space-y-6">
          <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-white flex items-center justify-between">
              Visual Trace State
            </h2>
            
            {run.screenshot_path ? (
              <div 
                className="group relative overflow-hidden rounded-lg border border-zinc-800 bg-black cursor-pointer shadow-xl"
                onClick={() => setSelectedImage(`http://localhost:8000/${run.screenshot_path}`)}
              >
                <img
                  src={`http://localhost:8000/${run.screenshot_path}`}
                  alt="Runtime snapshot capture metadata state"
                  onClick={() => setShowImage(true)}
                  className="w-full h-auto max-h-72 object-contain group-hover:scale-[1.02] transition duration-200 cursor-zoom-in"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="bg-black/70 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-zinc-700">
                    <Maximize2 className="h-3 w-3" /> Expand Artifact
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-44 border border-dashed border-zinc-800 rounded-lg flex items-center justify-center text-zinc-600 text-sm italic bg-black/20">
                No graphical snapshot generated
              </div>
            )}
          </div>

          {/* Journey Screenshot Gallery Block */}
          <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-white">
              Journey Screenshot Gallery
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {stepScreenshots.map((shot: any) => (
                <div
                  key={shot.id}
                  className="cursor-pointer group space-y-1"
                  onClick={() =>
                    setSelectedImage(
                      `http://localhost:8000/${shot.screenshot_path}`
                    )
                  }
                >
                  <div className="overflow-hidden rounded border border-zinc-700 bg-black aspect-video flex items-center justify-center">
                    <img
                      src={`http://localhost:8000/${shot.screenshot_path}`}
                      alt={shot.step_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                    />
                  </div>

                  <div className="mt-1 text-xs text-zinc-400 font-medium truncate">
                    {shot.step_name}
                  </div>
                </div>
              ))}
            </div>

            {stepScreenshots.length === 0 && (
              <div className="text-center py-4 text-xs text-zinc-600 italic">
                No step journey frames recorded.
              </div>
            )}
          </div>

          {/* Execution Replay Video Block */}
          {run.video_path && (
            <div className="bg-[#121214] border border-zinc-800/80 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-white">
                Execution Replay
              </h2>

              <video
                controls
                className="w-full rounded-lg border border-zinc-700"
              >
                <source
                  src={`http://localhost:8000/${run.video_path}`}
                  type="video/webm"
                />
                Your browser does not support video playback.
              </video>

              <div className="text-xs text-zinc-500 break-all font-mono">
                {run.video_path}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Image Preview Overlay Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-sm flex items-center justify-center z-50 transition-all duration-200"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-[90%] max-h-[90%] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage}
              alt="Expanded Telemetry Snapshot"
              className="max-w-full max-h-[85vh] rounded-lg border border-zinc-700 shadow-2xl"
            />
            <button
              className="absolute -top-12 right-0 bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs px-4 py-2 rounded-md transition-colors border border-rose-500/30 shadow-lg"
              onClick={() => setSelectedImage(null)}
            >
              Close Canvas
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Overlay Lightbox Modal */}
      {showImage && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center cursor-zoom-out transition-all duration-200"
          onClick={() => setShowImage(false)}
        >
          {run.screenshot_path ? (
            <img
              src={`http://localhost:8000/${run.screenshot_path}`}
              className="max-h-[90vh] max-w-[90vw] rounded-lg shadow-2xl border border-zinc-800"
              alt="Fullscreen capture expansion layer"
            />
          ) : (
            <div className="text-zinc-500 text-center p-10 bg-[#121214] rounded-lg border border-zinc-800">
              Capture unavailable
            </div>
          )}
        </div>
      )}

    </div>
  );
}