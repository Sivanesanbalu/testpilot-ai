"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  ClipboardList,
  CheckCircle2,
  Eye,
  MapPin,
  Shield,
  Accessibility,
  Zap,
  Globe,
  AlertTriangle,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FileText,
  FileSpreadsheet,
  Table,
  Clock,
  Tag,
  XCircle,
} from "lucide-react";
import type {
  AdvancedTestCaseResult,
  AdvancedTestCase,
  TestCaseAdvancedCategory,
} from "../enterprise-types";
import { EnterpriseSection, SeverityDot } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface AdvancedTestCasesPanelProps {
  data: AdvancedTestCaseResult;
  expanded: boolean;
  onToggle: () => void;
  onExportPdf?: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// CATEGORY CONFIG
// ─────────────────────────────────────────────────────────────────────────

interface CategoryConfig {
  icon: React.ElementType;
  color: string;
  label: string;
  badgeColor: string;
  tabActiveBg: string;
}

const categoryConfig: Record<TestCaseAdvancedCategory, CategoryConfig> = {
  Functional: {
    icon: CheckCircle2,
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    label: "Functional",
    badgeColor: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    tabActiveBg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  UI: {
    icon: Eye,
    color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    label: "UI",
    badgeColor: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    tabActiveBg: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
  Navigation: {
    icon: MapPin,
    color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    label: "Navigation",
    badgeColor: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    tabActiveBg: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  },
  Security: {
    icon: Shield,
    color: "text-rose-400 bg-rose-500/10 border-rose-500/20",
    label: "Security",
    badgeColor: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    tabActiveBg: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  Accessibility: {
    icon: Accessibility,
    color: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    label: "Accessibility",
    badgeColor: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    tabActiveBg: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  },
  Performance: {
    icon: Zap,
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    label: "Performance",
    badgeColor: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    tabActiveBg: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  API: {
    icon: Globe,
    color: "text-orange-400 bg-orange-500/10 border-orange-500/20",
    label: "API",
    badgeColor: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    tabActiveBg: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  },
};

// ─────────────────────────────────────────────────────────────────────────
// PRIORITY CONFIG
// ─────────────────────────────────────────────────────────────────────────

const priorityConfig: Record<string, { color: string; bg: string; border: string }> = {
  Critical: {
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
  },
  High: {
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
  },
  Medium: {
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  Low: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
};

const severityConfig: Record<string, { color: string; bg: string; border: string }> = {
  Critical: {
    color: "text-rose-300",
    bg: "bg-rose-500/15",
    border: "border-rose-500/30",
  },
  High: {
    color: "text-orange-300",
    bg: "bg-orange-500/15",
    border: "border-orange-500/30",
  },
  Medium: {
    color: "text-amber-300",
    bg: "bg-amber-500/15",
    border: "border-amber-500/30",
  },
  Low: {
    color: "text-emerald-300",
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/30",
  },
};

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function AdvancedTestCasesPanel({
  data,
  expanded,
  onToggle,
  onExportPdf,
}: AdvancedTestCasesPanelProps) {
  const [expandedTestCases, setExpandedTestCases] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<TestCaseAdvancedCategory | "All">("All");
  const [filterPriority, setFilterPriority] = useState<string>("All");

  const { testCases, summary, generatedAt, sourceUrl } = data;

  // ── Filter logic ──
  const filteredTestCases = testCases.filter((tc) => {
    if (filterCategory !== "All" && tc.category !== filterCategory) return false;
    if (filterPriority !== "All" && tc.priority !== filterPriority) return false;
    return true;
  });

  const toggleTestCase = useCallback((id: string) => {
    setExpandedTestCases((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  // ── Export CSV ──
  const exportCSV = useCallback(() => {
    const headers = [
      "ID",
      "Title",
      "Priority",
      "Severity",
      "Category",
      "Preconditions",
      "Steps",
      "ExpectedResult",
      "Tags",
    ];

    const rows = testCases.map((tc) => [
      tc.id,
      `"${tc.title.replace(/"/g, '""')}"`,
      tc.priority,
      tc.severity,
      tc.category,
      `"${tc.preconditions.join("; ").replace(/"/g, '""')}"`,
      `"${tc.steps
        .map((s) => `${s.stepNumber}. ${s.action}${s.selector ? ` [${s.selector}]` : ""}${s.data ? ` (${s.data})` : ""}`)
        .join("; ")
        .replace(/"/g, '""')}"`,
      `"${tc.expectedResult.replace(/"/g, '""')}"`,
      `"${tc.tags.join(", ").replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `advanced-test-cases-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }, [testCases]);

  // ── Export Excel-compatible HTML workbook ──
  const exportExcel = useCallback(() => {
    const escapeCell = (value: string | number) =>
      String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const rows = testCases.map((tc) => [
      tc.id,
      tc.title,
      tc.priority,
      tc.severity,
      tc.category,
      tc.preconditions.join("; "),
      tc.steps.map((s) => `${s.stepNumber}. ${s.action}${s.selector ? ` [${s.selector}]` : ""}${s.data ? ` (${s.data})` : ""}`).join("; "),
      tc.expectedResult,
      tc.tags.join(", "),
    ]);

    const workbook = `<!doctype html><html><head><meta charset="utf-8" /></head><body><table><thead><tr>${[
      "ID",
      "Title",
      "Priority",
      "Severity",
      "Category",
      "Preconditions",
      "Steps",
      "Expected Result",
      "Tags",
    ].map((h) => `<th>${escapeCell(h)}</th>`).join("")}</tr></thead><tbody>${rows
      .map((row) => `<tr>${row.map((cell) => `<td>${escapeCell(cell)}</td>`).join("")}</tr>`)
      .join("")}</tbody></table></body></html>`;

    const blob = new Blob([workbook], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `advanced-test-cases-${new Date().toISOString().split("T")[0]}.xls`;
    link.click();
    URL.revokeObjectURL(link.href);
  }, [testCases]);

  // ── Available categories from actual data ──
  const categories = Array.from(new Set(testCases.map((tc) => tc.category))) as TestCaseAdvancedCategory[];

  return (
    <EnterpriseSection
      icon={<ClipboardList className="size-4" />}
      title="Advanced Test Cases"
      subtitle="7-category comprehensive test suite"
      color="indigo"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${summary.total} tests`}
    >
      <div className="space-y-6">
        {/* ── 1. SUMMARY HEADER — 7 Category Stat Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
          {(Object.keys(categoryConfig) as TestCaseAdvancedCategory[]).map((cat) => {
            const cfg = categoryConfig[cat];
            const count = summary.byCategory[cat] || 0;
            const Icon = cfg.icon;
            return (
              <div
                key={cat}
                className={cn(
                  "rounded-xl border p-3 flex flex-col items-center gap-2 text-center transition-all hover:scale-[1.02]",
                  cfg.color
                )}
              >
                <Icon className="size-5" />
                <span className="text-2xl font-bold font-mono text-white">{count}</span>
                <span className="text-[10px] font-semibold text-white/70 leading-tight">{cat}</span>
              </div>
            );
          })}
        </div>

        {/* ── 2. PRIORITY BREAKDOWN ── */}
        <div>
          <h4 className="text-xs font-semibold text-white/80 mb-3">Priority Breakdown</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(["Critical", "High", "Medium", "Low"] as const).map((priority) => {
              const cfg = priorityConfig[priority];
              const count = summary.byPriority[priority] || 0;
              const icon =
                priority === "Critical" ? (
                  <AlertTriangle className="size-4" />
                ) : priority === "High" ? (
                  <ArrowUp className="size-4" />
                ) : priority === "Medium" ? (
                  <ArrowUp className="size-4" />
                ) : (
                  <CheckCircle2 className="size-4" />
                );

              return (
                <div
                  key={priority}
                  className={cn("rounded-xl border p-3 flex items-center gap-3", cfg.bg, cfg.border)}
                >
                  <span className={cn("size-8 rounded-lg flex items-center justify-center bg-white/10 shrink-0", cfg.color)}>
                    {icon}
                  </span>
                  <div>
                    <span className="text-xl font-bold font-mono text-white">{count}</span>
                    <span className={cn("text-[10px] font-semibold block", cfg.color)}>{priority}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── 3. CATEGORY FILTER TABS ── */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground font-semibold mr-1">Category:</span>
          <button
            onClick={() => setFilterCategory("All")}
            className={cn(
              "text-[10px] px-2.5 py-1 rounded-lg border transition-all font-medium",
              filterCategory === "All"
                ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
            )}
          >
            All
          </button>
          {(Object.keys(categoryConfig) as TestCaseAdvancedCategory[]).map((cat) => {
            const cfg = categoryConfig[cat];
            const isActive = filterCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(isActive ? "All" : cat)}
                className={cn(
                  "text-[10px] px-2.5 py-1 rounded-lg border transition-all font-medium inline-flex items-center gap-1",
                  isActive
                    ? cfg.tabActiveBg
                    : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
                )}
              >
                <cfg.icon className="size-3" />
                {cat}
              </button>
            );
          })}

          {/* Priority filter */}
          <span className="text-[10px] text-muted-foreground font-semibold ml-3 mr-1">Priority:</span>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="text-[10px] px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-white/80 font-medium"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* ── 4. TEST CASE LIST ── */}
        <div className="space-y-2">
          {filteredTestCases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <ClipboardList className="size-10 text-white/10 mb-2" />
              <span className="text-sm text-muted-foreground">No test cases match the current filters</span>
            </div>
          ) : (
            filteredTestCases.map((tc) => {
              const isExpanded = expandedTestCases.has(tc.id);
              const catCfg = categoryConfig[tc.category];
              const priCfg = priorityConfig[tc.priority];
              const sevCfg = severityConfig[tc.severity];
              const Icon = catCfg?.icon || ClipboardList;

              return (
                <div
                  key={tc.id}
                  className={cn(
                    "rounded-xl border transition-all",
                    isExpanded
                      ? "bg-white/[0.03] border-white/10"
                      : "bg-white/[0.02] border-white/5 hover:bg-white/[0.03]"
                  )}
                >
                  {/* ── Card Header ── */}
                  <div
                    className="flex items-center gap-3 p-3 cursor-pointer"
                    onClick={() => toggleTestCase(tc.id)}
                  >
                    {/* Severity dot */}
                    <SeverityDot severity={tc.severity} />

                    {/* ID badge */}
                    <span className="text-[10px] font-mono text-muted-foreground w-20 shrink-0">{tc.id}</span>

                    {/* Title */}
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-white/90 block truncate">{tc.title}</span>
                    </div>

                    {/* Priority badge */}
                    <span
                      className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                        priCfg.bg,
                        priCfg.color,
                        priCfg.border
                      )}
                    >
                      {tc.priority}
                    </span>

                    {/* Severity badge */}
                    <span
                      className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 hidden sm:inline-block",
                        sevCfg.bg,
                        sevCfg.color,
                        sevCfg.border
                      )}
                    >
                      {tc.severity}
                    </span>

                    {/* Category badge */}
                    {catCfg && (
                      <span
                        className={cn(
                          "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 hidden md:inline-flex items-center gap-1",
                          catCfg.badgeColor
                        )}
                      >
                        <Icon className="size-3" />
                        {tc.category}
                      </span>
                    )}

                    {/* Automated indicator */}
                    {tc.automated && (
                      <span className="shrink-0 text-amber-400" title="Automated">
                        <Zap className="size-3.5" />
                      </span>
                    )}

                    {/* Expand icon */}
                    {isExpanded ? (
                      <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight className="size-3.5 text-muted-foreground shrink-0" />
                    )}
                  </div>

                  {/* ── Expanded Details ── */}
                  {isExpanded && (
                    <div className="px-3 pb-4 border-t border-white/5 pt-3 space-y-4">
                      {/* Preconditions */}
                      {tc.preconditions.length > 0 && (
                        <div>
                          <h5 className="text-[10px] font-semibold text-white/50 uppercase tracking-wider mb-1.5">
                            Preconditions
                          </h5>
                          <ol className="space-y-0.5 ml-4 list-decimal">
                            {tc.preconditions.map((pre, i) => (
                              <li key={i} className="text-[11px] text-white/70 leading-relaxed">
                                {pre}
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {/* Steps */}
                      {tc.steps.length > 0 && (
                        <div>
                          <h5 className="text-[10px] font-semibold text-white/50 uppercase tracking-wider mb-2">
                            Test Steps
                          </h5>
                          <div className="overflow-x-auto">
                            <table className="w-full text-[10px] border-collapse">
                              <thead>
                                <tr className="border-b border-white/5">
                                  <th className="text-left text-muted-foreground font-semibold py-1.5 pr-2 w-8">#</th>
                                  <th className="text-left text-muted-foreground font-semibold py-1.5 px-2">Action</th>
                                  <th className="text-left text-muted-foreground font-semibold py-1.5 px-2 hidden sm:table-cell">
                                    Selector
                                  </th>
                                  <th className="text-left text-muted-foreground font-semibold py-1.5 px-2 hidden sm:table-cell">
                                    Data
                                  </th>
                                  <th className="text-left text-muted-foreground font-semibold py-1.5 pl-2 hidden md:table-cell">
                                    Expected
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {tc.steps.map((step) => (
                                  <tr key={step.stepNumber} className="border-b border-white/[0.02] hover:bg-white/[0.01]">
                                    <td className="py-1.5 pr-2 text-muted-foreground font-mono">{step.stepNumber}</td>
                                    <td className="py-1.5 px-2 text-white/80">{step.action}</td>
                                    <td className="py-1.5 px-2 text-muted-foreground font-mono hidden sm:table-cell">
                                      {step.selector || "—"}
                                    </td>
                                    <td className="py-1.5 px-2 text-muted-foreground font-mono hidden sm:table-cell">
                                      {step.data || "—"}
                                    </td>
                                    <td className="py-1.5 pl-2 text-white/70 hidden md:table-cell">
                                      {step.expected || "—"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Expected Result */}
                      <div>
                        <h5 className="text-[10px] font-semibold text-white/50 uppercase tracking-wider mb-1.5">
                          Expected Result
                        </h5>
                        <p className="text-[11px] text-white/80 leading-relaxed bg-white/[0.02] rounded-lg p-2.5 border border-white/5">
                          {tc.expectedResult}
                        </p>
                      </div>

                      {/* Tags */}
                      {tc.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          <Tag className="size-3 text-muted-foreground mr-0.5" />
                          {tc.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/10"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Automated indicator in expanded view */}
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        {tc.automated ? (
                          <span className="flex items-center gap-1 text-amber-400">
                            <Zap className="size-3" />
                            Automated test case — suitable for CI/CD pipeline
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-violet-400">
                            <XCircle className="size-3" />
                            Manual test case — requires human execution
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* ── 5. EXPORT BUTTONS ── */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <span className="text-xs text-muted-foreground font-semibold">Export:</span>
          <button
            onClick={onExportPdf}
            className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 transition-all"
          >
            <FileText className="size-3.5" />
            Export PDF
          </button>
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all"
          >
            <FileSpreadsheet className="size-3.5" />
            Export CSV
          </button>
          <button
            onClick={exportExcel}
            className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20 hover:bg-blue-500/20 transition-all"
          >
            <Table className="size-3.5" />
            Export Excel
          </button>
        </div>

        {/* ── 6. GENERATION INFO ── */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-[10px] text-muted-foreground pt-2 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <Clock className="size-3" />
            <span>
              Generated:{" "}
              <span className="text-white/60 font-mono">
                {new Date(generatedAt).toLocaleString()}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Globe className="size-3" />
            <span>
              Source:{" "}
              <span className="text-white/60 font-mono">{sourceUrl}</span>
            </span>
          </div>
        </div>
      </div>
    </EnterpriseSection>
  );
}

export default AdvancedTestCasesPanel;
