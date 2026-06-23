"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  BrainCircuit,
  FileText,
  Download,
  Code,
  Play,
  RefreshCw,
  History,
  Beaker,
  Shield,
  Eye,
  Gauge,
  Variable,
  Smartphone,
  Globe,
  ArrowLeftRight,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { MetricCard } from "@/components/qa/MetricCard";
import { DataTable, type Column } from "@/components/qa/DataTable";
import { FilterBar, type FilterGroup } from "@/components/qa/FilterBar";
import { TrendChart } from "@/components/qa/TrendChart";
import { MOCK_TEST_CASES, MOCK_TEST_METRICS } from "@/data/mock-qa-data";
import type { TestCase, TestCategory, TestStatus, AutomationFramework } from "@/types/qa-platform";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const categoryColors: Record<TestCategory, string> = {
  functional: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  security: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  accessibility: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  performance: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  api: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  mobile: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  cross_browser: "text-orange-400 bg-orange-500/10 border-orange-500/20",
  regression: "text-purple-400 bg-purple-500/10 border-purple-500/20",
};

const categoryIcons: Record<TestCategory, typeof Beaker> = {
  functional: Beaker,
  security: Shield,
  accessibility: Eye,
  performance: Gauge,
  api: Variable,
  mobile: Smartphone,
  cross_browser: Globe,
  regression: ArrowLeftRight,
};

const statusColors: Record<TestStatus, string> = {
  passed: "text-emerald-400",
  failed: "text-rose-400",
  blocked: "text-amber-400",
  not_run: "text-white/30",
};

const statusBg: Record<TestStatus, string> = {
  passed: "bg-emerald-500/10 border-emerald-500/20",
  failed: "bg-rose-500/10 border-rose-500/20",
  blocked: "bg-amber-500/10 border-amber-500/20",
  not_run: "bg-white/[0.04] border-white/[0.08]",
};

const FILTER_GROUPS: FilterGroup[] = [
  {
    key: "category", label: "Category", options: [
      { label: "Functional", value: "functional" },
      { label: "Security", value: "security" },
      { label: "Accessibility", value: "accessibility" },
      { label: "Performance", value: "performance" },
      { label: "API", value: "api" },
      { label: "Mobile", value: "mobile" },
      { label: "Cross Browser", value: "cross_browser" },
      { label: "Regression", value: "regression" },
    ],
  },
  {
    key: "status", label: "Status", options: [
      { label: "Passed", value: "passed" },
      { label: "Failed", value: "failed" },
      { label: "Blocked", value: "blocked" },
      { label: "Not Run", value: "not_run" },
    ],
  },
  { key: "project", label: "Project", options: [
    { label: "E-Commerce Platform", value: "E-Commerce Platform" },
    { label: "Analytics Dashboard", value: "Analytics Dashboard" },
  ]},
];

const AUTOMATION_FRAMEWORKS: { label: string; value: AutomationFramework; icon: typeof Code }[] = [
  { label: "Playwright", value: "playwright", icon: Code },
  { label: "Cypress", value: "cypress", icon: Code },
  { label: "Selenium", value: "selenium", icon: Code },
];

export default function TestCasesPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [aiUrl, setAiUrl] = useState("");
  const [aiFeature, setAiFeature] = useState("");

  const filtered = useMemo(() => {
    return MOCK_TEST_CASES.filter((tc) => {
      if (filters.category?.length && !filters.category.includes(tc.category)) return false;
      if (filters.status?.length && !filters.status.includes(tc.status)) return false;
      if (filters.project?.length && !filters.project.includes(tc.projectName)) return false;
      return true;
    });
  }, [filters]);

  const metrics = MOCK_TEST_METRICS;

  const columns: Column<TestCase>[] = [
    { key: "id", label: "ID", width: "90px", render: (tc) => <span className="font-mono text-xs text-primary">{tc.id}</span> },
    {
      key: "title", label: "Title", sortable: true, render: (tc) => (
        <span className="text-white/80 font-medium truncate max-w-[260px] block">{tc.title}</span>
      ),
    },
    {
      key: "category", label: "Category", width: "120px", sortable: true, render: (tc) => {
        const CatIcon = categoryIcons[tc.category];
        return (
          <span className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider border", categoryColors[tc.category])}>
            <CatIcon className="size-3" />
            {tc.category.replace("_", " ")}
          </span>
        );
      },
    },
    {
      key: "status", label: "Status", width: "100px", sortable: true, render: (tc) => (
        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider border", statusBg[tc.status], statusColors[tc.status])}>
          {tc.status === "passed" ? <CheckCircle2 className="size-3" /> : tc.status === "failed" ? <XCircle className="size-3" /> : null}
          {tc.status.replace("_", " ")}
        </span>
      ),
    },
    {
      key: "automated", label: "Type", width: "90px", render: (tc) => (
        <span className={cn("text-xs font-medium", tc.automated ? "text-emerald-400" : "text-white/40")}>
          {tc.automated ? "Auto" : "Manual"}
        </span>
      ),
    },
    {
      key: "projectName", label: "Project", sortable: true, render: (tc) => (
        <span className="text-white/50 text-xs">{tc.projectName}</span>
      ),
    },
    {
      key: "updatedAt", label: "Updated", sortable: true, render: (tc) => (
        <span className="text-white/30 text-xs">{new Date(tc.updatedAt).toLocaleDateString()}</span>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <BreadcrumbNav items={[{ label: "Test Cases" }]} showHome />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <ClipboardList className="size-8 text-emerald-400" />
              Test Case Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Store, manage, and generate test cases with AI-powered automation.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowAIGenerator(!showAIGenerator)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-emerald-400/5 border border-emerald-500/25 text-emerald-400 text-sm font-medium hover:from-emerald-500/15 hover:to-emerald-400/10 transition-all"
            >
              <BrainCircuit className="size-4" />
              AI Generate
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm font-medium hover:bg-white/[0.06] transition-all"
            >
              <Download className="size-4" />
              Export
            </motion.button>
          </div>
        </div>

        {/* AI Test Case Generator */}
        {showAIGenerator && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="glass rounded-2xl p-6 border border-emerald-500/15"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="size-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-400/10 flex items-center justify-center">
                <BrainCircuit className="size-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white/80">AI Test Case Generator</h3>
                <p className="text-xs text-white/40">Enter a URL and feature name to automatically generate comprehensive test cases</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4 mb-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/40">Website URL</label>
                <input
                  value={aiUrl}
                  onChange={(e) => setAiUrl(e.target.value)}
                  placeholder="https://example.com/login"
                  className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-white/80 placeholder:text-white/25 outline-none focus:border-emerald-500/40 transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/40">Feature Name</label>
                <input
                  value={aiFeature}
                  onChange={(e) => setAiFeature(e.target.value)}
                  placeholder="e.g. User Login"
                  className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-white/80 placeholder:text-white/25 outline-none focus:border-emerald-500/40 transition-colors"
                />
              </div>
              <div className="flex items-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={!aiUrl || !aiFeature}
                  className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 disabled:opacity-30 text-white text-sm font-semibold transition-all"
                >
                  <BrainCircuit className="size-4" />
                  Generate Test Cases
                </motion.button>
              </div>
            </div>

            {/* Generated Categories Preview */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: "Positive Cases", icon: CheckCircle2, color: "emerald" },
                { label: "Negative Cases", icon: XCircle, color: "rose" },
                { label: "Boundary Cases", icon: ArrowLeftRight, color: "amber" },
                { label: "Edge Cases", icon: BrainCircuit, color: "violet" },
                { label: "Security Cases", icon: Shield, color: "rose" },
                { label: "Accessibility Cases", icon: Eye, color: "blue" },
              ].map((item) => (
                <div key={item.label} className={cn(
                  "glass rounded-xl p-3.5 border text-center",
                  "border-white/[0.06] hover:border-white/[0.12] transition-colors cursor-pointer",
                )}>
                  <item.icon className={cn("size-5 mx-auto mb-1.5", `text-${item.color}-400`)} />
                  <p className="text-[10px] font-medium text-white/60">{item.label}</p>
                </div>
              ))}
            </div>

            {/* Automation Framework Generation */}
            <div className="mt-5 pt-5 border-t border-white/[0.06]">
              <p className="text-xs font-medium text-white/40 mb-3">Generate Automation Scripts</p>
              <div className="flex items-center gap-3">
                {AUTOMATION_FRAMEWORKS.map((fw) => (
                  <motion.button
                    key={fw.value}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/50 text-sm hover:text-white/70 hover:border-white/[0.15] transition-all"
                  >
                    <Code className="size-4" />
                    {fw.label}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <MetricCard label="Total Cases" value={metrics.total} icon={<ClipboardList className="size-4" />} color="violet" />
          <MetricCard label="Automated" value={metrics.automated} icon={<Code className="size-4" />} color="emerald" trend={{ value: 64, isUp: true }} />
          <MetricCard label="Manual" value={metrics.manual} icon={<FileText className="size-4" />} color="blue" />
          <MetricCard label="Passed" value={metrics.passed} icon={<CheckCircle2 className="size-4" />} color="emerald" trend={{ value: 8, isUp: true }} />
          <MetricCard label="Failed" value={metrics.failed} icon={<XCircle className="size-4" />} color="rose" trend={{ value: 3, isUp: true }} />
          <MetricCard
            label="Pass Rate"
            value={`${Math.round(metrics.passed / metrics.total * 100)}%`}
            icon={<Gauge className="size-4" />}
            color="cyan"
          />
        </div>

        {/* Category Distribution */}
        <div className="glass rounded-2xl p-5 border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white/60 mb-4">Category Distribution</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {(Object.entries(metrics.byCategory) as [TestCategory, number][]).map(([cat, count]) => {
              const CatIcon = categoryIcons[cat];
              const pct = Math.round((count / metrics.total) * 100);
              return (
                <div key={cat} className="glass rounded-xl p-3.5 border border-white/[0.06] text-center">
                  <CatIcon className={cn("size-5 mx-auto mb-1.5", categoryColors[cat].split(" ")[0])} />
                  <p className="text-lg font-bold text-white/80">{count}</p>
                  <p className="text-[9px] uppercase tracking-wider text-white/30 mt-0.5">{cat.replace("_", " ")}</p>
                  <div className="mt-2 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all duration-500", cat === "functional" ? "bg-blue-400" : cat === "security" ? "bg-rose-400" : cat === "accessibility" ? "bg-amber-400" : cat === "performance" ? "bg-emerald-400" : cat === "api" ? "bg-violet-400" : cat === "mobile" ? "bg-cyan-400" : cat === "cross_browser" ? "bg-orange-400" : "bg-purple-400")} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filters */}
        <FilterBar
          groups={FILTER_GROUPS}
          values={filters}
          onChange={(key, vals) => setFilters((f) => ({ ...f, [key]: vals }))}
          onClear={() => setFilters({})}
        />

        {/* Table */}
        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(tc) => tc.id}
          onRowClick={(tc) => router.push(`/test-cases/${tc.id}`)}
          searchKeys={["title", "id", "description"]}
          searchPlaceholder="Search by title, ID, or description..."
          pageSize={10}
        />

        {/* Version History Section */}
        <div className="glass rounded-2xl p-5 border border-white/[0.06]">
          <div className="flex items-center gap-2.5 mb-4">
            <History className="size-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-white/60">Version History</h3>
          </div>
          <div className="space-y-3">
            {MOCK_TEST_CASES.slice(0, 3).map((tc) => (
              <div key={tc.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-primary">{tc.id}</span>
                  <span className="text-sm text-white/60">{tc.title}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-white/30">
                  <span className="flex items-center gap-1">
                    <RefreshCw className="size-3" />
                    v{tc.version}
                  </span>
                  <span>{new Date(tc.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
