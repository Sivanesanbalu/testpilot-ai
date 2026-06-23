"use client";

import { useState, useMemo, useCallback } from "react";
import {
  FileText, Download, Filter, ChevronDown, ChevronUp,
  AlertTriangle, CheckCircle2, XCircle, MinusCircle,
  Shield, Bug, Eye, Search, List, BarChart3, PieChart,
  FileJson, FileSpreadsheet, ClipboardList, Tag, Layers,
  ArrowUpDown, ChevronRight, Target, Zap, AlertCircle,
  Clock, Hash, LayoutGrid, Table2, Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TestCase,
  TestCasePriority,
  TestCaseCategory,
  TestCaseSourceType,
  TestCaseSummary,
  TestCaseGenerationResult,
} from "./test-case-types";
import {
  generateTestCasesFromCrawlData,
  exportTestCasesToJSON,
  exportTestCasesToCSV,
} from "./test-case-generator";
import { WebsiteUnderstandingData } from "./types";

// =========================================================================
// PROPS
// =========================================================================

interface TestCaseDashboardProps {
  data: WebsiteUnderstandingData;
  url: string;
}

// =========================================================================
// THEME COLORS
// =========================================================================

const priorityColors: Record<TestCasePriority, { text: string; bg: string; border: string; dot: string }> = {
  Critical: { text: "text-rose-300", bg: "bg-rose-500/10", border: "border-rose-500/30", dot: "bg-rose-400" },
  High: { text: "text-orange-300", bg: "bg-orange-500/10", border: "border-orange-500/30", dot: "bg-orange-400" },
  Medium: { text: "text-amber-300", bg: "bg-amber-500/10", border: "border-amber-500/30", dot: "bg-amber-400" },
  Low: { text: "text-emerald-300", bg: "bg-emerald-500/10", border: "border-emerald-500/30", dot: "bg-emerald-400" },
};

const categoryColors: Record<TestCaseCategory, { text: string; bg: string; icon: React.ElementType }> = {
  Functional: { text: "text-violet-300", bg: "bg-violet-500/10", icon: Zap },
  UI: { text: "text-blue-300", bg: "bg-blue-500/10", icon: Eye },
  Navigation: { text: "text-cyan-300", bg: "bg-cyan-500/10", icon: Target },
  Security: { text: "text-rose-300", bg: "bg-rose-500/10", icon: Shield },
  Performance: { text: "text-emerald-300", bg: "bg-emerald-500/10", icon: BarChart3 },
  Accessibility: { text: "text-amber-300", bg: "bg-amber-500/10", icon: Bug },
};

const sourceLabels: Record<TestCaseSourceType, string> = {
  user_journey: "User Journey",
  critical_flow: "Critical Flow",
  form: "Form",
  navigation_link: "Navigation Link",
  auth_page: "Auth Page",
  transaction_page: "Transaction Page",
  search: "Search",
  element_interaction: "Element Interaction",
  api_endpoint: "API / Performance",
};

// =========================================================================
// MAIN COMPONENT
// =========================================================================

export function TestCaseDashboard({ data, url }: TestCaseDashboardProps) {
  const [showAll, setShowAll] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<TestCasePriority | "All">("All");
  const [categoryFilter, setCategoryFilter] = useState<TestCaseCategory | "All">("All");
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Generate test cases from crawl data — only actual data, no mock
  const result = useMemo(() => generateTestCasesFromCrawlData(data, url), [data, url]);
  const { testCases, summary } = result;

  // Filter test cases
  const filtered = useMemo(() => {
    return testCases.filter((tc) => {
      if (priorityFilter !== "All" && tc.priority !== priorityFilter) return false;
      if (categoryFilter !== "All" && tc.category !== categoryFilter) return false;
      return true;
    });
  }, [testCases, priorityFilter, categoryFilter]);

  const displayCases = showAll ? filtered : filtered.slice(0, 20);
  const hasMore = filtered.length > 20;

  // Export handlers
  const handleExportJSON = useCallback(() => {
    const json = exportTestCasesToJSON(result);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `test-cases-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  }, [result]);

  const handleExportCSV = useCallback(() => {
    const csv = exportTestCasesToCSV(result);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `test-cases-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  }, [result]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* =============================================================== */}
      {/* HEADER */}
      {/* =============================================================== */}
      <div className="glass-strong rounded-2xl p-6 border-t-2 border-t-emerald-500/50">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="size-10 rounded-xl bg-linear-to-r from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
              <ClipboardList className="size-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Automatic Test Cases</h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                {summary.total} test cases auto-generated from crawl data
              </p>
            </div>
          </div>

          {/* Export button */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-white/80 hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <Download className="size-3.5" />
              Export
            </button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-2 w-36 rounded-xl bg-zinc-900 border border-white/10 shadow-2xl z-50 overflow-hidden">
                <button
                  onClick={handleExportJSON}
                  className="w-full px-4 py-2.5 text-xs text-white/80 hover:bg-white/5 flex items-center gap-2 transition-colors"
                >
                  <FileJson className="size-3.5" />
                  JSON
                </button>
                <button
                  onClick={handleExportCSV}
                  className="w-full px-4 py-2.5 text-xs text-white/80 hover:bg-white/5 flex items-center gap-2 transition-colors"
                >
                  <FileSpreadsheet className="size-3.5" />
                  CSV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =============================================================== */}
      {/* SUMMARY DASHBOARD */}
      {/* =============================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <SummaryCard label="Total" value={summary.total} icon={<List className="size-4" />} color="white" />
        <SummaryCard label="Critical" value={summary.byPriority.Critical} icon={<AlertTriangle className="size-4" />} color="rose" />
        <SummaryCard label="High" value={summary.byPriority.High} icon={<ArrowUpDown className="size-4" />} color="orange" />
        <SummaryCard label="Medium" value={summary.byPriority.Medium} icon={<MinusCircle className="size-4" />} color="amber" />
        <SummaryCard label="Low" value={summary.byPriority.Low} icon={<CheckCircle2 className="size-4" />} color="emerald" />
        <SummaryCard label="Functional" value={summary.byCategory.Functional} icon={<Zap className="size-4" />} color="violet" />
        <SummaryCard label="Security" value={summary.byCategory.Security} icon={<Shield className="size-4" />} color="rose" />
      </div>

      {/* =============================================================== */}
      {/* CATEGORY BREAKDOWN */}
      {/* =============================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
        {Object.entries(categoryColors).map(([cat, colors]) => {
          const count = summary.byCategory[cat as TestCaseCategory];
          const Icon = colors.icon;
          return (
            <button
              key={cat}
              onClick={() => setCategoryFilter(categoryFilter === cat ? "All" : cat as TestCaseCategory)}
              className={cn(
                "rounded-xl border p-3 flex items-center gap-3 transition-all",
                categoryFilter === cat
                  ? `${colors.bg} ${colors.text} ${colors.text.includes("rose") ? "border-rose-500/30" : colors.text.includes("blue") ? "border-blue-500/30" : colors.text.includes("violet") ? "border-violet-500/30" : colors.text.includes("cyan") ? "border-cyan-500/30" : colors.text.includes("emerald") ? "border-emerald-500/30" : "border-amber-500/30"}`
                  : "bg-white/[0.03] border-white/5 text-white/50 hover:bg-white/5"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <div className="text-left">
                <span className="text-xs font-medium block">{cat}</span>
                <span className="text-lg font-bold font-mono">{count}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* =============================================================== */}
      {/* BY SOURCE MODULE */}
      {/* =============================================================== */}
      <div className="glass rounded-2xl p-4">
        <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
          <Layers className="size-3.5" />
          Test Cases by Source
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
          {(Object.entries(summary.bySource) as [TestCaseSourceType, number][]).map(([source, count]) => {
            if (count === 0) return null;
            return (
              <div key={source} className="rounded-lg bg-white/[0.03] border border-white/5 p-2.5">
                <span className="text-[10px] text-muted-foreground block">{sourceLabels[source]}</span>
                <span className="text-base font-bold font-mono text-white">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* =============================================================== */}
      {/* FILTERS */}
      {/* =============================================================== */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <Filter className="size-3" />
          Filter:
        </span>
        <button
          onClick={() => setPriorityFilter("All")}
          className={cn(
            "text-xs px-2.5 py-1 rounded-lg border transition-all",
            priorityFilter === "All"
              ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
              : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
          )}
        >
          All
        </button>
        {(Object.keys(priorityColors) as TestCasePriority[]).map((p) => (
          <button
            key={p}
            onClick={() => setPriorityFilter(priorityFilter === p ? "All" : p)}
            className={cn(
              "text-xs px-2.5 py-1 rounded-lg border transition-all",
              priorityFilter === p
                ? `${priorityColors[p].bg} ${priorityColors[p].text} ${priorityColors[p].border}`
                : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
            )}
          >
            {p} ({summary.byPriority[p]})
          </button>
        ))}
      </div>

      {/* =============================================================== */}
      {/* TEST CASE LIST */}
      {/* =============================================================== */}
      <div className="space-y-2">
        {displayCases.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <ClipboardList className="size-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No test cases match the selected filters</p>
          </div>
        ) : (
          displayCases.map((tc) => (
            <TestCaseRow
              key={tc.id}
              testCase={tc}
              isExpanded={expandedId === tc.id}
              onToggle={() => toggleExpand(tc.id)}
            />
          ))
        )}
      </div>

      {/* Show more/less */}
      {hasMore && (
        <div className="text-center">
          <button
            onClick={() => setShowAll(!showAll)}
            className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white/70 hover:bg-white/10 transition-all inline-flex items-center gap-2"
          >
            {showAll ? (
              <>Show Less <ChevronUp className="size-3.5" /></>
            ) : (
              <>Show All {filtered.length} Test Cases <ChevronDown className="size-3.5" /></>
            )}
          </button>
        </div>
      )}

      {/* Timestamp */}
      <div className="text-[10px] text-muted-foreground/50 text-right flex items-center justify-end gap-1.5">
        <Clock className="size-3" />
        Generated {new Date(result.generatedAt).toLocaleString()}
        <span className="mx-1">·</span>
        <Hash className="size-3" />
        {result.testCases.length} cases from actual crawl data
      </div>
    </div>
  );
}

// =========================================================================
// SUMMARY CARD
// =========================================================================

function SummaryCard({
  label, value, icon, color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  const colors: Record<string, { text: string; bg: string; border: string }> = {
    rose: { text: "text-rose-300", bg: "bg-rose-500/5", border: "border-l-rose-500/25" },
    orange: { text: "text-orange-300", bg: "bg-orange-500/5", border: "border-l-orange-500/25" },
    amber: { text: "text-amber-300", bg: "bg-amber-500/5", border: "border-l-amber-500/25" },
    emerald: { text: "text-emerald-300", bg: "bg-emerald-500/5", border: "border-l-emerald-500/25" },
    violet: { text: "text-violet-300", bg: "bg-violet-500/5", border: "border-l-violet-500/25" },
    white: { text: "text-white", bg: "bg-white/5", border: "border-l-white/25" },
  };

  const c = colors[color] || colors.white;

  return (
    <div className={cn("rounded-xl border border-white/5 border-l-2 p-3", c.bg, c.border)}>
      <div className="flex items-center justify-between mb-1">
        <span className={cn("text-xs", c.text)}>{label}</span>
        <span className={cn("size-6 rounded-lg flex items-center justify-center bg-white/5", c.text)}>
          {icon}
        </span>
      </div>
      <span className={cn("text-lg font-bold font-mono", c.text)}>{value}</span>
    </div>
  );
}

// =========================================================================
// TEST CASE ROW (expandable)
// =========================================================================

function TestCaseRow({
  testCase,
  isExpanded,
  onToggle,
}: {
  testCase: TestCase;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const pc = priorityColors[testCase.priority];
  const CatIcon = categoryColors[testCase.category]?.icon || FileText;

  return (
    <div className={cn(
      "rounded-xl border transition-all",
      isExpanded ? "bg-white/[0.03] border-white/10" : "bg-white/[0.02] border-white/5 hover:bg-white/[0.03]"
    )}>
      {/* Header row — always visible */}
      <div
        className="flex items-center gap-3 p-3 cursor-pointer"
        onClick={onToggle}
      >
        {/* Priority dot */}
        <span className={cn("size-2 rounded-full shrink-0", pc.dot)} />

        {/* ID badge */}
        <span className="text-[10px] font-mono font-semibold text-muted-foreground w-16 shrink-0">
          {testCase.id}
        </span>

        {/* Title */}
        <span className="flex-1 text-sm text-white/90 truncate min-w-0">
          {testCase.title}
        </span>

        {/* Category badge */}
        <span className={cn(
          "text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 hidden sm:flex items-center gap-1",
          categoryColors[testCase.category]?.bg,
          categoryColors[testCase.category]?.text,
        )}>
          <CatIcon className="size-2.5" />
          {testCase.category}
        </span>

        {/* Priority badge */}
        <span className={cn(
          "text-[10px] font-semibold px-2 py-0.5 rounded shrink-0",
          pc.bg, pc.text,
        )}>
          {testCase.priority}
        </span>

        {/* Expand icon */}
        {isExpanded ? (
          <ChevronUp className="size-3.5 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
        )}
      </div>

      {/* Expanded details */}
      {isExpanded && (
        <div className="px-3 pb-4 border-t border-white/5 pt-3 space-y-3">
          {/* Source & tags */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/5">
              {sourceLabels[testCase.sourceType]}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/5">
              {testCase.sourceName}
            </span>
            {testCase.tags.map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
                {tag}
              </span>
            ))}
          </div>

          {/* Preconditions */}
          {testCase.preconditions.length > 0 && (
            <div>
              <span className="text-[10px] font-semibold text-muted-foreground block mb-1">Preconditions</span>
              <ul className="space-y-0.5">
                {testCase.preconditions.map((p, i) => (
                  <li key={i} className="text-xs text-white/60 flex items-start gap-1.5">
                    <span className="text-muted-foreground mt-0.5">•</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Steps */}
          <div>
            <span className="text-[10px] font-semibold text-muted-foreground block mb-1">Test Steps</span>
            <div className="space-y-1">
              {testCase.steps.map((step) => (
                <div key={step.stepNumber} className="flex items-start gap-2 text-xs text-white/70">
                  <span className="size-5 rounded bg-white/5 text-muted-foreground flex items-center justify-center font-mono text-[10px] shrink-0 mt-0.5">
                    {step.stepNumber}
                  </span>
                  <div>
                    <span>{step.action}</span>
                    {step.selector && (
                      <span className="text-[10px] font-mono text-violet-400 block">{step.selector}</span>
                    )}
                    {step.data && (
                      <span className="text-[10px] font-mono text-amber-400 block">Data: {step.data}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expected Result */}
          <div>
            <span className="text-[10px] font-semibold text-muted-foreground block mb-1">Expected Result</span>
            <p className="text-xs text-emerald-300/80 bg-emerald-500/5 rounded-lg p-2.5 border border-emerald-500/10">
              {testCase.expectedResult}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
