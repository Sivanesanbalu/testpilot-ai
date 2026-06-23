"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { io, type Socket } from "socket.io-client";
import {
  LineChart, Line, BarChart, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  Users, Activity, Clock, AlertTriangle, Monitor,
  Smartphone, Globe, Map, Video, Zap, Server, RefreshCw,
  Download, FileText, LayoutList, ChevronLeft, ArrowUpRight, ArrowDownRight,
  Filter, PlayCircle, Eye, AlertCircle, CheckCircle2,
  MousePointerClick, Flame, ActivitySquare, LayoutTemplate,
  ShieldCheck, Smile, GitBranch, History, Info, ChevronRight, Wrench
} from "lucide-react";

// --- Mock Data ---

const kpiData = [
  { title: "Active Users", value: "24,592", change: "+12.5%", trend: "up", icon: Users, color: "text-blue-500" },
  { title: "Active Sessions", value: "18,230", change: "+8.2%", trend: "up", icon: Activity, color: "text-indigo-500" },
  { title: "Sessions Today", value: "142k", change: "-2.4%", trend: "down", icon: LayoutList, color: "text-purple-500" },
  { title: "Avg Session Duration", value: "4m 12s", change: "+15s", trend: "up", icon: Clock, color: "text-emerald-500" },
  { title: "Bounce Rate", value: "32.4%", change: "-1.2%", trend: "down", icon: ArrowDownRight, color: "text-rose-500" },
  { title: "Pages Per Session", value: "4.2", change: "+0.4", trend: "up", icon: FileText, color: "text-cyan-500" },
  { title: "Avg Load Time", value: "1.2s", change: "-0.3s", trend: "up", icon: Zap, color: "text-amber-500" },
  { title: "Avg API Response", value: "245ms", change: "-12ms", trend: "up", icon: Server, color: "text-lime-500" },
];

const realtimeUsersMock = {
  current: 842,
  activeSessions: 610,
  newUsers: 232,
  returningUsers: 610,
};

const webVitalsData = [
  { name: "LCP", value: "1.2s", status: "Good", previous: "1.4s", difference: "-0.2s", trend: "down", data: [1.6, 1.5, 1.4, 1.5, 1.3, 1.4, 1.2] },
  { name: "FCP", value: "0.8s", status: "Good", previous: "0.85s", difference: "-0.05s", trend: "down", data: [0.9, 0.88, 0.85, 0.86, 0.82, 0.81, 0.8] },
  { name: "CLS", value: "0.04", status: "Good", previous: "0.04", difference: "0.0", trend: "neutral", data: [0.05, 0.04, 0.06, 0.04, 0.04, 0.05, 0.04] },
  { name: "INP", value: "45ms", status: "Good", previous: "50ms", difference: "-5ms", trend: "down", data: [55, 50, 48, 52, 49, 47, 45] },
  { name: "TTFB", value: "120ms", status: "Good", previous: "130ms", difference: "-10ms", trend: "down", data: [140, 135, 130, 132, 125, 122, 120] },
];

const pagePerformanceData = [
  { url: "/dashboard", loadTime: "0.8s", apiTime: "120ms", renderTime: "400ms", errors: 2 },
  { url: "/reports/generate", loadTime: "2.4s", apiTime: "850ms", renderTime: "800ms", errors: 15 },
  { url: "/settings/billing", loadTime: "1.1s", apiTime: "300ms", renderTime: "500ms", errors: 0 },
  { url: "/projects/123", loadTime: "1.5s", apiTime: "450ms", renderTime: "600ms", errors: 4 },
  { url: "/login", loadTime: "0.5s", apiTime: "80ms", renderTime: "200ms", errors: 1 },
];

const funnelData = [
  { step: "Home", users: 10000, dropoff: 20 },
  { step: "Login", users: 8000, dropoff: 15 },
  { step: "Dashboard", users: 6800, dropoff: 40 },
  { step: "Create Test", users: 4080, dropoff: 10 },
  { step: "Reports", users: 3672, dropoff: 0 },
];

const liveEventsData = [
  { id: 1, user: "User from India", action: "opened Dashboard", time: "Just now" },
  { id: 2, user: "User from USA", action: "started API Test", time: "12s ago" },
  { id: 3, user: "User from UK", action: "generated Report", time: "34s ago" },
  { id: 4, user: "User from Germany", action: "encountered Error 500", time: "1m ago", error: true },
  { id: 5, user: "User from Japan", action: "logged in", time: "2m ago" },
];

const browserData = [
  { name: "Chrome", value: 65, color: "#3b82f6" },
  { name: "Safari", value: 20, color: "#8b5cf6" },
  { name: "Firefox", value: 10, color: "#f59e0b" },
  { name: "Edge", value: 4, color: "#10b981" },
  { name: "Opera", value: 1, color: "#ef4444" },
];

const deviceData = [
  { name: "Desktop", value: 72, color: "#6366f1" },
  { name: "Mobile", value: 25, color: "#ec4899" },
  { name: "Tablet", value: 3, color: "#14b8a6" },
];

const errorData = [
  { type: "JavaScript Errors", count: 1245, trend: "+12%", users: 840 },
  { type: "Console Errors", count: 342, trend: "-5%", users: 210 },
  { type: "API Failures", count: 89, trend: "+2%", users: 65 },
  { type: "Network Failures", count: 45, trend: "-10%", users: 32 },
  { type: "Resource Failures", count: 210, trend: "+1%", users: 150 },
];

const geographicData: Record<string, { users: string, color: string, cities: { name: string, active: number, sessions: string, avgResponse: string, errorRate: string }[] }> = {
  USA: { users: "45%", color: "bg-blue-500", cities: [{ name: "New York", active: 1200, sessions: "4.2k", avgResponse: "120ms", errorRate: "0.5%" }, { name: "San Francisco", active: 850, sessions: "3.1k", avgResponse: "95ms", errorRate: "0.3%" }, { name: "Austin", active: 620, sessions: "2.4k", avgResponse: "110ms", errorRate: "0.8%" }, { name: "Seattle", active: 410, sessions: "1.8k", avgResponse: "105ms", errorRate: "0.4%" }] },
  India: { users: "25%", color: "bg-emerald-500", cities: [{ name: "Chennai", active: 800, sessions: "2.5k", avgResponse: "240ms", errorRate: "1.2%" }, { name: "Bangalore", active: 750, sessions: "2.3k", avgResponse: "210ms", errorRate: "0.9%" }, { name: "Mumbai", active: 600, sessions: "1.9k", avgResponse: "230ms", errorRate: "1.1%" }, { name: "Delhi", active: 550, sessions: "1.7k", avgResponse: "260ms", errorRate: "1.5%" }] },
  UK: { users: "15%", color: "bg-purple-500", cities: [{ name: "London", active: 500, sessions: "1.5k", avgResponse: "150ms", errorRate: "0.6%" }, { name: "Manchester", active: 200, sessions: "800", avgResponse: "160ms", errorRate: "0.7%" }] },
  Germany: { users: "10%", color: "bg-amber-500", cities: [{ name: "Berlin", active: 300, sessions: "1.1k", avgResponse: "140ms", errorRate: "0.5%" }, { name: "Munich", active: 150, sessions: "600", avgResponse: "145ms", errorRate: "0.4%" }] },
  Japan: { users: "5%", color: "bg-rose-500", cities: [{ name: "Tokyo", active: 200, sessions: "900", avgResponse: "180ms", errorRate: "0.8%" }, { name: "Osaka", active: 80, sessions: "300", avgResponse: "190ms", errorRate: "0.9%" }] }
};

const topErrorMessages = [
  { message: "Cannot read property 'map' of undefined", occurrences: 124, users: 82, firstSeen: "2h ago", lastSeen: "Just now", severity: "Critical" },
  { message: "API timeout after 30s on /api/v1/reports", occurrences: 89, users: 65, firstSeen: "5h ago", lastSeen: "10m ago", severity: "High" },
  { message: "Network Error: Failed to fetch", occurrences: 45, users: 38, firstSeen: "1d ago", lastSeen: "1h ago", severity: "Medium" }
];

const rootCauseData = {
  error: "Cannot read property 'map' of undefined",
  pages: ["/dashboard", "/reports/generate"],
  remediation: "Add optional chaining (?.) or fallback array (|| []) when rendering data grid. Check API response structure."
};

const sessionReplayData = [
  { id: "sess_8f72k", browser: "Chrome", device: "Desktop", location: "USA", duration: "5m 20s", errors: 2, journey: "Home → Dashboard → Reports", rageClicks: true, deadClicks: false, abandonment: "Checkout", conversion: "Failed" },
  { id: "sess_9m21p", browser: "Safari", device: "Mobile", location: "UK", duration: "2m 15s", errors: 0, journey: "Landing → Pricing → Signup", rageClicks: false, deadClicks: false, abandonment: "-", conversion: "Success" },
  { id: "sess_3h88x", browser: "Firefox", device: "Desktop", location: "Germany", duration: "12m 05s", errors: 5, journey: "Home → Settings → Billing → Support", rageClicks: true, deadClicks: true, abandonment: "Billing", conversion: "Failed" },
  { id: "sess_1a44c", browser: "Chrome", device: "Mobile", location: "India", duration: "1m 45s", errors: 0, journey: "Home → Blog", rageClicks: false, deadClicks: false, abandonment: "Blog", conversion: "Failed" },
];

const performanceTrendData = [
  { time: "00:00", users: 1200, loadTime: 1.2, errors: 5 },
  { time: "04:00", users: 800, loadTime: 1.1, errors: 2 },
  { time: "08:00", users: 3500, loadTime: 1.5, errors: 15 },
  { time: "12:00", users: 5200, loadTime: 1.8, errors: 25 },
  { time: "16:00", users: 4800, loadTime: 1.6, errors: 18 },
  { time: "20:00", users: 2900, loadTime: 1.3, errors: 8 },
];

const alertsData = [
  { id: 1, type: "Critical", message: "API Failure Spike on /api/v1/auth", time: "10m ago" },
  { id: 2, type: "Warning", message: "Slow Page Load on /reports/generate", time: "25m ago" },
  { id: 3, type: "Healthy", message: "Traffic Surge handled successfully", time: "1h ago" },
];

// --- Enterprise Observability Data ---

const slaData = {
  availability: "99.95%",
  targetSLA: "99.9%",
  downtimeThisMonth: "12m",
  status: "Healthy",
  trend: [
    { day: "1", value: 99.9 }, { day: "2", value: 99.95 }, { day: "3", value: 99.91 },
    { day: "4", value: 99.98 }, { day: "5", value: 99.99 }, { day: "6", value: 100 },
    { day: "7", value: 99.95 }
  ]
};

const apdexData = {
  score: "0.96",
  status: "Excellent",
  improvement: "+2.3%",
  chartData: [
    { time: "Mon", score: 0.92 }, { time: "Tue", score: 0.94 }, { time: "Wed", score: 0.91 },
    { time: "Thu", score: 0.95 }, { time: "Fri", score: 0.96 }, { time: "Sat", score: 0.97 },
    { time: "Sun", score: 0.96 },
  ]
};

const topFailingPagesData = [
  { url: "/reports/generate", errors: 125, users: 840, rate: "12%", lastSeen: "2m ago" },
  { url: "/dashboard", errors: 78, users: 420, rate: "5%", lastSeen: "15m ago" },
  { url: "/settings", errors: 34, users: 110, rate: "2%", lastSeen: "1h ago" },
  { url: "/projects", errors: 12, users: 45, rate: "0.8%", lastSeen: "3h ago" },
];

const releaseImpactData = {
  currentVersion: "2.4.1",
  previousVersion: "2.4.0",
  deploymentTime: "2 Hours Ago",
  errorChange: "+12%",
  performanceChange: "-2%",
  apiLatencyChange: "+4%",
  recommendation: "Investigate deployment impact.",
  chartData: [
    { time: "-4h", errors: 10, latency: 120 }, { time: "-3h", errors: 12, latency: 125 },
    { time: "-2h", errors: 8, latency: 115 }, { time: "-1h", errors: 45, latency: 140 },
    { time: "Now", errors: 42, latency: 135 },
  ]
};

const incidentTimelineData = [
  { id: 1, time: "10:50 PM", severity: "Resolved", service: "System", desc: "System Healthy", type: "Resolved", color: "text-emerald-500", bg: "bg-emerald-500/20" },
  { id: 2, time: "10:42 PM", severity: "Info", service: "System", desc: "Auto Recovery Triggered", type: "Info", color: "text-blue-500", bg: "bg-blue-500/20" },
  { id: 3, time: "10:35 PM", severity: "Critical", service: "Authentication API", desc: "Error Spike Detected", type: "Critical", color: "text-rose-500", bg: "bg-rose-500/20" },
  { id: 4, time: "10:30 PM", severity: "Warning", service: "API Service", desc: "Latency Increased", type: "Warning", color: "text-amber-500", bg: "bg-amber-500/20" },
];

export default function RealUserMonitoringDashboard() {
  const [realtimeUsers, setRealtimeUsers] = useState(realtimeUsersMock.current);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  // Socket.IO live active-user count from RUM browser heartbeats.
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_RUM_API_KEY;
    const configuredProjectId = process.env.NEXT_PUBLIC_RUM_PROJECT_ID;
    const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

    if (!apiKey && !configuredProjectId) {
      return;
    }

    let socket: Socket | null = null;
    let isMounted = true;

    const connect = async () => {
      let projectId = configuredProjectId;

      if (!projectId && apiKey) {
        const response = await fetch(`${apiBase.replace(/\/$/, "")}/api/v1/rum-api-key/validate`, {
          headers: { "X-RUM-API-KEY": apiKey },
        });
        if (!response.ok) {
          return;
        }
        const data = await response.json();
        projectId = data.project_id;
      }

      if (!isMounted || !projectId) {
        return;
      }

      socket = io(apiBase, {
        transports: ["websocket", "polling"],
      });

      socket.on("connect", () => {
        socket?.emit("join_project", { project_id: projectId });
      });

      socket.on("active_users", (payload: { active_users?: number; delta?: number }) => {
        if (typeof payload.active_users === "number") {
          setRealtimeUsers(payload.active_users);
          return;
        }
        const delta = payload.delta;
        if (typeof delta === "number") {
          setRealtimeUsers((prev) => Math.max(0, prev + delta));
        }
      });
    };

    void connect();

    return () => {
      isMounted = false;
      socket?.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-black text-slate-200 p-6 font-sans selection:bg-lime-500/30">
      
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <Link href="/projects" className="inline-flex items-center text-sm text-muted-foreground hover:text-white transition mb-2">
            <ChevronLeft className="size-4 mr-1" /> Back to Projects
          </Link>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Activity className="size-8 text-lime-500" />
            Real User Monitoring
          </h1>
          <p className="text-muted-foreground mt-1">Enterprise Observability Dashboard</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg text-sm border border-emerald-500/20 text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Live Data
          </div>
          <button className="glass hover:bg-white/5 p-2 rounded-lg transition" title="Export">
            <Download className="size-5 text-slate-300" />
          </button>
          <select className="glass bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-500">
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* TOP KPI SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpiData.map((kpi, idx) => (
          <div key={idx} className="glass rounded-xl p-5 border border-white/5 hover:border-white/10 transition group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg bg-white/5 ${kpi.color}`}>
                <kpi.icon className="size-6" />
              </div>
              <div className={`flex items-center text-sm ${kpi.trend === 'up' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {kpi.trend === 'up' ? <ArrowUpRight className="size-4 mr-1" /> : <ArrowDownRight className="size-4 mr-1" />}
                {kpi.change}
              </div>
            </div>
            <h3 className="text-muted-foreground text-sm font-medium mb-1">{kpi.title}</h3>
            <p className="text-3xl font-bold text-white group-hover:scale-[1.02] transition-transform origin-left">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* REAL-TIME USERS */}
        <div className="glass rounded-xl p-6 border border-white/5 lg:col-span-1 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Globe className="size-32" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2 z-10">
            <RefreshCw className="size-5 text-lime-500 animate-spin-slow" />
            Real-Time Users
          </h2>
          <div className="flex-1 flex flex-col justify-center items-center z-10">
            <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-emerald-500 mb-2">
              {realtimeUsers}
            </div>
            <p className="text-muted-foreground uppercase tracking-widest text-sm font-semibold mb-8">Active Right Now</p>
            
            <div className="w-full grid grid-cols-2 gap-4 mt-auto">
              <div className="bg-white/5 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">New Users</p>
                <p className="text-xl font-bold text-white">{realtimeUsersMock.newUsers}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">Returning</p>
                <p className="text-xl font-bold text-white">{realtimeUsersMock.returningUsers}</p>
              </div>
            </div>
          </div>
        </div>

        {/* CORE WEB VITALS */}
        <div className="glass rounded-xl p-6 border border-white/5 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Zap className="size-5 text-amber-500" />
            Core Web Vitals
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 h-[calc(100%-3rem)]">
            {webVitalsData.map((vital, idx) => (
              <div key={idx} className="bg-white/5 rounded-lg p-4 flex flex-col justify-between border border-white/5 hover:border-amber-500/30 transition">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-white/90">{vital.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${vital.status === 'Good' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20' : vital.status === 'Needs Improvement' ? 'bg-amber-500/20 text-amber-400 border-amber-500/20' : 'bg-rose-500/20 text-rose-400 border-rose-500/20'}`}>
                    {vital.status}
                  </span>
                </div>
                
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <p className="text-2xl font-bold text-white leading-none">{vital.value}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">Prev: {vital.previous}</p>
                  </div>
                  <div className={`text-[11px] flex items-center ${vital.trend === 'down' ? 'text-emerald-400' : vital.trend === 'up' ? 'text-rose-400' : 'text-slate-400'}`}>
                    {vital.trend === 'down' ? <ArrowDownRight className="size-3 mr-0.5" /> : vital.trend === 'up' ? <ArrowUpRight className="size-3 mr-0.5" /> : null}
                    {vital.difference}
                  </div>
                </div>

                <div className="h-8 w-full mt-auto">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={vital.data.map(v => ({ value: v }))}>
                      <Line type="monotone" dataKey="value" stroke={vital.status === 'Good' ? '#10b981' : vital.status === 'Needs Improvement' ? '#f59e0b' : '#ef4444'} strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* PERFORMANCE TRENDS */}
        <div className="glass rounded-xl p-6 border border-white/5 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <BarChart className="size-5 text-indigo-500" />
              Performance Trends
            </h2>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* LIVE ACTIVITY FEED */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <ActivitySquare className="size-5 text-rose-500" />
            Live Activity Feed
          </h2>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {liveEventsData.map((event) => (
              <div key={event.id} className="flex gap-3 items-start border-b border-white/5 pb-4 last:border-0 last:pb-0">
                <div className={`mt-1 rounded-full p-1.5 ${event.error ? 'bg-rose-500/20 text-rose-500' : 'bg-lime-500/20 text-lime-500'}`}>
                  {event.error ? <AlertTriangle className="size-3" /> : <Activity className="size-3" />}
                </div>
                <div>
                  <p className="text-sm text-white/90">
                    <span className="font-medium text-white">{event.user}</span> {event.action}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* PAGE PERFORMANCE TABLE */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <LayoutTemplate className="size-5 text-purple-500" />
            Page Performance
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-white/5">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg rounded-bl-lg">URL</th>
                  <th className="px-4 py-3">Load Time</th>
                  <th className="px-4 py-3">API Time</th>
                  <th className="px-4 py-3">Render</th>
                  <th className="px-4 py-3 rounded-tr-lg rounded-br-lg text-right">Errors</th>
                </tr>
              </thead>
              <tbody>
                {pagePerformanceData.map((page, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="px-4 py-3 font-medium text-white/90">{page.url}</td>
                    <td className="px-4 py-3 text-amber-400">{page.loadTime}</td>
                    <td className="px-4 py-3 text-emerald-400">{page.apiTime}</td>
                    <td className="px-4 py-3 text-cyan-400">{page.renderTime}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`px-2 py-1 rounded-full text-xs ${page.errors > 0 ? 'bg-rose-500/20 text-rose-400' : 'bg-white/5 text-muted-foreground'}`}>
                        {page.errors}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* USER JOURNEY FUNNEL */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Filter className="size-5 text-pink-500" />
            User Journey Funnel
          </h2>
          <div className="space-y-4">
            {funnelData.map((step, idx) => {
              const maxUsers = funnelData[0].users;
              const width = `${(step.users / maxUsers) * 100}%`;
              const isLast = idx === funnelData.length - 1;
              return (
                <div key={idx} className="relative">
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-sm font-medium text-white/90">{step.step}</span>
                    <span className="text-xs text-muted-foreground">{step.users.toLocaleString()} users</span>
                  </div>
                  <div className="h-6 w-full bg-white/5 rounded-md overflow-hidden relative">
                    <div 
                      className="h-full bg-gradient-to-r from-pink-500 to-rose-400 rounded-md transition-all duration-1000"
                      style={{ width }}
                    ></div>
                    {!isLast && step.dropoff > 0 && (
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-white/80 drop-shadow-md">
                        -{step.dropoff}% drop
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* BROWSER ANALYTICS */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
            <Monitor className="size-5 text-blue-500" />
            Browser Analytics
          </h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={browserData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {browserData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* DEVICE ANALYTICS */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
            <Smartphone className="size-5 text-indigo-500" />
            Device Analytics
          </h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deviceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GEOGRAPHIC ANALYTICS */}
        <div className="glass rounded-xl p-6 border border-white/5 flex flex-col h-[320px]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Map className="size-5 text-emerald-500" />
              Geographic
            </h2>
            {selectedCountry && (
              <button 
                onClick={() => setSelectedCountry(null)}
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center transition"
              >
                <ChevronLeft className="size-3 mr-1" /> Back
              </button>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {!selectedCountry ? (
              <div className="space-y-4">
                {Object.entries(geographicData).map(([country, data]) => (
                  <div 
                    key={country} 
                    className="flex items-center justify-between p-2 -mx-2 rounded-lg hover:bg-white/5 cursor-pointer transition group"
                    onClick={() => setSelectedCountry(country)}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white/90 group-hover:text-emerald-400 transition">{country}</span>
                    </div>
                    <div className="flex items-center gap-3 w-1/2 justify-end">
                      <div className="h-2 w-full max-w-[100px] bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${data.color} rounded-full`} 
                          style={{ width: data.users }}
                        ></div>
                      </div>
                      <span className="text-xs text-muted-foreground w-8 text-right">{data.users}</span>
                      <ChevronRight className="size-4 text-slate-500 group-hover:text-emerald-400 transition opacity-0 group-hover:opacity-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase border-b border-white/5 pb-2 mb-2">
                  <span>City</span>
                  <div className="flex gap-4">
                    <span className="w-12 text-right">Active</span>
                    <span className="w-12 text-right">Errors</span>
                  </div>
                </div>
                {geographicData[selectedCountry].cities.map((city, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-white/5 last:border-0 hover:bg-white/5 transition px-1 -mx-1 rounded">
                    <span className="text-sm font-medium text-white/90 truncate max-w-[100px]">{city.name}</span>
                    <div className="flex gap-4 text-sm">
                      <span className="w-12 text-right text-emerald-400">{city.active}</span>
                      <span className="w-12 text-right text-rose-400">{city.errorRate}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {!selectedCountry && (
            <div className="mt-4 pt-4 border-t border-white/5 flex justify-center">
               <button className="text-xs text-muted-foreground hover:text-white transition flex items-center gap-1">
                 <Globe className="size-3" /> View Interactive Map
               </button>
            </div>
          )}
        </div>
      </div>

      {/* ERROR MONITORING (Full Width Section) */}
      <div className="glass rounded-xl p-6 border border-white/5 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="size-5 text-rose-500" />
            Error Monitoring & Root Cause Analysis
          </h2>
          <Link href="#" className="text-sm text-lime-500 hover:text-lime-400 transition flex items-center gap-1">
            View All Errors <ArrowUpRight className="size-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Error Categories */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="text-xs font-medium text-muted-foreground mb-4 uppercase tracking-wider">Error Categories</h3>
            {errorData.map((error, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between hover:bg-white/10 transition cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-rose-500/10 text-rose-400">
                    <AlertCircle className="size-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white/90">{error.type}</h4>
                    <p className="text-xs text-muted-foreground">Affected Users: {error.users}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{error.count}</p>
                  <p className={`text-xs ${error.trend.startsWith('+') ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {error.trend}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Top Errors & RCA */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div>
              <h3 className="text-xs font-medium text-muted-foreground mb-4 uppercase tracking-wider">Top Error Messages</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-[10px] text-muted-foreground uppercase bg-white/5">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-lg rounded-bl-lg">Error Message</th>
                      <th className="px-4 py-3 text-right">Occurrences</th>
                      <th className="px-4 py-3 text-right">Users</th>
                      <th className="px-4 py-3 text-center">Severity</th>
                      <th className="px-4 py-3 rounded-tr-lg rounded-br-lg text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topErrorMessages.map((err, idx) => (
                      <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition">
                        <td className="px-4 py-3 font-medium text-rose-400 truncate max-w-[250px]">{err.message}</td>
                        <td className="px-4 py-3 text-right font-bold text-white/90">{err.occurrences}</td>
                        <td className="px-4 py-3 text-right text-white/80">{err.users}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${err.severity === 'Critical' ? 'bg-rose-500/20 text-rose-400' : err.severity === 'High' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}`}>
                            {err.severity}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="block text-xs text-white/80">{err.lastSeen}</span>
                          <span className="block text-[10px] text-muted-foreground">First: {err.firstSeen}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
              <h3 className="text-sm font-semibold text-indigo-400 mb-4 flex items-center gap-2">
                <Wrench className="size-4" /> AI Root Cause Analysis
              </h3>
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Most Frequent Error</span>
                  <span className="text-sm font-mono text-rose-300 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20">{rootCauseData.error}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Affected Pages</span>
                    <div className="flex flex-wrap gap-2">
                      {rootCauseData.pages.map(p => <span key={p} className="text-xs text-white/80 bg-white/5 px-2 py-1 rounded border border-white/10">{p}</span>)}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1">Suggested Remediation</span>
                    <p className="text-xs text-emerald-300/90 leading-relaxed border-l-2 border-emerald-500/50 pl-3">
                      {rootCauseData.remediation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SESSION REPLAY (Full Width Section) */}
      <div className="glass rounded-xl p-6 border border-white/5 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Video className="size-5 text-blue-400" />
            Session Replay & Journey Analysis
          </h2>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded hover:bg-white/10 transition text-white">Filter Sessions</button>
          </div>
        </div>
        <div className="overflow-x-auto pb-2">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-[10px] text-muted-foreground uppercase bg-white/5">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg rounded-bl-lg">Session ID</th>
                <th className="px-4 py-3">Environment</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3 text-center">Errors</th>
                <th className="px-4 py-3">User Journey</th>
                <th className="px-4 py-3 text-center">Behavior</th>
                <th className="px-4 py-3">Abandonment</th>
                <th className="px-4 py-3 text-center">Conversion</th>
                <th className="px-4 py-3 rounded-tr-lg rounded-br-lg text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {sessionReplayData.map((session, idx) => (
                <tr key={idx} className={`border-b border-white/5 hover:bg-white/5 transition ${session.errors > 0 || session.rageClicks ? 'bg-rose-500/[0.02]' : ''}`}>
                  <td className="px-4 py-3">
                    <span className="font-medium text-white/90">{session.id}</span>
                    <span className="block text-[10px] text-muted-foreground">{session.location}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-white/80">
                      {session.device === 'Desktop' ? <Monitor className="size-3" /> : <Smartphone className="size-3" />}
                      {session.browser}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{session.duration}</td>
                  <td className="px-4 py-3 text-center">
                    {session.errors > 0 ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/20">
                        {session.errors}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="max-w-[200px] truncate text-xs text-white/70" title={session.journey}>
                      {session.journey}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-1.5">
                      {session.rageClicks && <span className="px-1.5 py-0.5 rounded text-[10px] bg-orange-500/20 text-orange-400 border border-orange-500/20 font-medium" title="Rage Clicks Detected">Rage</span>}
                      {session.deadClicks && <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-500/20 text-slate-300 border border-slate-500/20 font-medium" title="Dead Clicks Detected">Dead</span>}
                      {!session.rageClicks && !session.deadClicks && <span className="text-muted-foreground">-</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {session.abandonment !== '-' ? (
                      <span className="text-amber-400">{session.abandonment}</span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {session.conversion === 'Success' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-medium">
                        <CheckCircle2 className="size-3" /> {session.conversion}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 text-xs font-medium">
                        <AlertTriangle className="size-3" /> {session.conversion}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className="px-3 py-1.5 rounded-md bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition text-xs font-medium inline-flex items-center gap-1">
                      <PlayCircle className="size-3" />
                      Replay
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* HEATMAP ANALYTICS */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Flame className="size-5 text-orange-500" />
            Heatmap Analytics
          </h2>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-white/5 border border-white/5">
              <h4 className="text-sm font-medium text-white/90 mb-3 flex items-center gap-2">
                <MousePointerClick className="size-4 text-orange-400" />
                Most Clicked Elements
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between text-muted-foreground"><span className="text-white/80">#btn-checkout</span> <span>2,450 clicks</span></li>
                <li className="flex justify-between text-muted-foreground"><span className="text-white/80">.nav-link-pricing</span> <span>1,820 clicks</span></li>
                <li className="flex justify-between text-muted-foreground"><span className="text-white/80">#hero-cta</span> <span>1,245 clicks</span></li>
              </ul>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/5">
              <h4 className="text-sm font-medium text-white/90 mb-3 flex items-center gap-2">
                <Eye className="size-4 text-cyan-400" />
                Scroll Depth
              </h4>
              <div className="h-4 w-full bg-gradient-to-r from-orange-500 via-amber-500 to-lime-500 rounded-full opacity-80"></div>
              <div className="flex justify-between text-xs mt-1 text-muted-foreground">
                <span>0% (100% users)</span>
                <span>50% (45% users)</span>
                <span>100% (12% users)</span>
              </div>
            </div>
          </div>
        </div>

        {/* ALERT CENTER */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertCircle className="size-5 text-amber-500" />
              Alert Center
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs text-white/80">3 Active</span>
          </div>
          <div className="space-y-3">
            {alertsData.map((alert) => (
              <div key={alert.id} className="p-4 rounded-lg bg-white/5 border border-white/5 flex gap-4 items-start">
                <div className="mt-0.5">
                  {alert.type === 'Critical' && <AlertTriangle className="size-5 text-rose-500" />}
                  {alert.type === 'Warning' && <AlertCircle className="size-5 text-amber-500" />}
                  {alert.type === 'Healthy' && <CheckCircle2 className="size-5 text-emerald-500" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-medium text-white/90">{alert.message}</h4>
                    <span className="text-xs text-muted-foreground">{alert.time}</span>
                  </div>
                  <p className={`text-xs mt-1 ${
                    alert.type === 'Critical' ? 'text-rose-400/80' : 
                    alert.type === 'Warning' ? 'text-amber-400/80' : 
                    'text-emerald-400/80'
                  }`}>
                    {alert.type} Status
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ENTERPRISE OBSERVABILITY SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* SLA / SLO MONITORING */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <ShieldCheck className="size-5 text-emerald-500" />
            SLA / SLO Monitoring
          </h2>
          <div className="flex flex-col h-[calc(100%-3rem)] justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-3xl font-bold text-white">{slaData.availability}</p>
                <p className="text-sm text-muted-foreground mt-1">Overall Availability</p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
                  <CheckCircle2 className="size-4" />
                  {slaData.status}
                </span>
                <p className="text-sm text-muted-foreground mt-2">Target SLA: {slaData.targetSLA}</p>
              </div>
            </div>
            
            <div className="p-4 rounded-lg bg-white/5 border border-white/5 mb-4 flex justify-between items-center">
              <span className="text-sm text-white/90">Downtime This Month</span>
              <span className="text-sm font-bold text-rose-400">{slaData.downtimeThisMonth}</span>
            </div>

            <div className="h-[100px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={slaData.trend} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSla" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorSla)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* APDEX SCORE */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Smile className="size-5 text-cyan-500" />
              Apdex Score
            </h2>
            <span className="text-sm text-cyan-400 flex items-center">
              <ArrowUpRight className="size-4 mr-1" /> {apdexData.improvement}
            </span>
          </div>
          <div className="flex flex-col h-[calc(100%-3rem)] justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-4xl font-bold text-white">{apdexData.score}</p>
                <p className="text-sm text-muted-foreground mt-1">Satisfaction Rating: <strong className="text-cyan-400">{apdexData.status}</strong></p>
              </div>
              <div className="text-right text-xs text-muted-foreground space-y-1">
                <p><span className="inline-block w-3 h-3 bg-cyan-500 rounded-full mr-2"></span>0.94 - 1.00 = Excellent</p>
                <p><span className="inline-block w-3 h-3 bg-lime-500 rounded-full mr-2"></span>0.85 - 0.93 = Good</p>
                <p><span className="inline-block w-3 h-3 bg-amber-500 rounded-full mr-2"></span>0.70 - 0.84 = Fair</p>
                <p><span className="inline-block w-3 h-3 bg-rose-500 rounded-full mr-2"></span>&lt; 0.70 = Poor</p>
              </div>
            </div>

            <div className="h-[140px] w-full mt-auto">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={apdexData.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="time" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} domain={[0.8, 1]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#06b6d4' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* TOP FAILING PAGES */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="size-5 text-rose-500" />
              Top Failing Pages
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-white/5">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg rounded-bl-lg">URL</th>
                  <th className="px-4 py-3">Errors</th>
                  <th className="px-4 py-3">Affected Users</th>
                  <th className="px-4 py-3">Rate</th>
                  <th className="px-4 py-3 rounded-tr-lg rounded-br-lg text-right">Last Seen</th>
                </tr>
              </thead>
              <tbody>
                {topFailingPagesData.map((page, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="px-4 py-3 font-medium text-white/90 truncate max-w-[150px]">{page.url}</td>
                    <td className="px-4 py-3 font-bold text-rose-400">{page.errors}</td>
                    <td className="px-4 py-3 text-white/80">{page.users}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs bg-rose-500/20 text-rose-400">
                        {page.rate}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{page.lastSeen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RELEASE IMPACT MONITORING */}
        <div className="glass rounded-xl p-6 border border-white/5">
          <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <GitBranch className="size-5 text-purple-500" />
            Release Impact
          </h2>
          <div className="flex flex-col h-[calc(100%-3rem)]">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-sm text-muted-foreground">Current Version</p>
                <p className="text-2xl font-bold text-white">v{releaseImpactData.currentVersion}</p>
                <p className="text-xs text-muted-foreground mt-1">Released {releaseImpactData.deploymentTime}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Previous</p>
                <p className="text-lg font-medium text-white/80">v{releaseImpactData.previousVersion}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-3 rounded-lg bg-white/5 border border-rose-500/30">
                <p className="text-xs text-muted-foreground mb-1">Error Rate Change</p>
                <p className="text-lg font-bold text-rose-400 flex items-center">
                  <ArrowUpRight className="size-4 mr-1" /> {releaseImpactData.errorChange}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-white/5 border border-amber-500/30">
                <p className="text-xs text-muted-foreground mb-1">API Latency</p>
                <p className="text-lg font-bold text-amber-400 flex items-center">
                  <ArrowUpRight className="size-4 mr-1" /> {releaseImpactData.apiLatencyChange}
                </p>
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 mb-4 flex items-start gap-2 mt-auto">
              <AlertCircle className="size-4 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-rose-400">Action Required</p>
                <p className="text-xs text-rose-400/80 mt-0.5">{releaseImpactData.recommendation}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* INCIDENT TIMELINE */}
      <div className="glass rounded-xl p-6 border border-white/5 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <History className="size-5 text-indigo-500" />
            Incident Timeline
          </h2>
          <div className="flex gap-2">
            <input type="text" placeholder="Search incidents..." className="glass bg-transparent border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-indigo-500 hidden md:block w-48 text-white" />
            <select className="glass bg-transparent border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-indigo-500 text-white">
              <option value="all" className="bg-slate-900">All Severities</option>
              <option value="critical" className="bg-slate-900">Critical</option>
              <option value="warning" className="bg-slate-900">Warning</option>
            </select>
          </div>
        </div>
        
        <div className="relative border-l-2 border-white/10 pl-6 ml-3 space-y-6">
          {incidentTimelineData.map((incident) => (
            <div key={incident.id} className="relative">
              <div className={`absolute -left-[37px] flex items-center justify-center w-8 h-8 rounded-full border-4 border-black ${incident.bg} ${incident.color}`}>
                {incident.type === 'Resolved' && <CheckCircle2 className="size-4" />}
                {incident.type === 'Info' && <Info className="size-4" />}
                {incident.type === 'Critical' && <AlertTriangle className="size-4" />}
                {incident.type === 'Warning' && <AlertCircle className="size-4" />}
              </div>
              
              <div className="p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${incident.bg} ${incident.color}`}>
                      {incident.severity}
                    </span>
                    <h4 className="text-sm font-semibold text-white">{incident.service}</h4>
                  </div>
                  <time className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="size-3" /> {incident.time}
                  </time>
                </div>
                <p className="text-sm text-muted-foreground">{incident.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
