"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  CheckCircle2,
  XCircle,
  Play,
  Code,
  FileText,
  Calendar,
  FolderKanban,
  RefreshCw,
  Beaker,
  Shield,
  Eye,
  Gauge,
  Variable,
  Smartphone,
  Globe,
  ArrowLeftRight,
} from "lucide-react";
import type { TestCategory, TestStatus } from "@/types/qa-platform";
import { MOCK_TEST_CASES } from "@/data/mock-qa-data";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const categoryConfig: Record<TestCategory, { label: string; icon: typeof Beaker; colors: string }> = {
  functional: { label: "Functional", icon: Beaker, colors: "bg-blue-500/10 text-blue-400 border-blue-500/25" },
  security: { label: "Security", icon: Shield, colors: "bg-rose-500/10 text-rose-400 border-rose-500/25" },
  accessibility: { label: "Accessibility", icon: Eye, colors: "bg-amber-500/10 text-amber-400 border-amber-500/25" },
  performance: { label: "Performance", icon: Gauge, colors: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" },
  api: { label: "API", icon: Variable, colors: "bg-violet-500/10 text-violet-400 border-violet-500/25" },
  mobile: { label: "Mobile", icon: Smartphone, colors: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25" },
  cross_browser: { label: "Cross Browser", icon: Globe, colors: "bg-orange-500/10 text-orange-400 border-orange-500/25" },
  regression: { label: "Regression", icon: ArrowLeftRight, colors: "bg-purple-500/10 text-purple-400 border-purple-500/25" },
};

const statusConfig: Record<TestStatus, { label: string; colors: string }> = {
  passed: { label: "Passed", colors: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" },
  failed: { label: "Failed", colors: "bg-rose-500/10 text-rose-400 border-rose-500/25" },
  blocked: { label: "Blocked", colors: "bg-amber-500/10 text-amber-400 border-amber-500/25" },
  not_run: { label: "Not Run", colors: "bg-white/5 text-white/50 border-white/10" },
};

function StepCard({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="glass rounded-2xl p-5 border border-white/[0.06]">
      <h3 className="text-sm font-semibold text-white/70 mb-3">{title}</h3>
      <div className="text-sm text-white/60 leading-relaxed">{children}</div>
    </div>
  );
}

export default function TestCaseDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const tc = MOCK_TEST_CASES.find((t) => t.id === params.id);

  if (!tc) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
            <ClipboardList className="size-7 text-white/30" />
          </div>
          <h1 className="text-xl font-semibold text-white/80">Test Case Not Found</h1>
          <p className="text-sm text-white/40">The test case <span className="text-white/60 font-mono">{params.id}</span> does not exist.</p>
          <Link href="/test-cases" className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.06] text-sm text-white/70 transition-colors">
            <ArrowLeft className="size-4" />
            Back to Test Cases
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const CatIcon = categoryConfig[tc.category].icon;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <BreadcrumbNav items={[{ label: "Test Cases", href: "/test-cases" }, { label: tc.id }]} />

        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="space-y-3">
            <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors">
              <ArrowLeft className="size-3.5" />
              Back
            </button>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-mono font-medium text-white/30 tracking-wide bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.06]">
                {tc.id}
              </span>
              <h1 className="text-xl lg:text-2xl font-bold text-white/90">{tc.title}</h1>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border", categoryConfig[tc.category].colors)}>
                <CatIcon className="size-3.5" />
                {categoryConfig[tc.category].label}
              </span>
              <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border", statusConfig[tc.status].colors)}>
                {tc.status === "passed" ? <CheckCircle2 className="size-3.5" /> : tc.status === "failed" ? <XCircle className="size-3.5" /> : null}
                {statusConfig[tc.status].label}
              </span>
              {tc.automated && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border bg-emerald-500/10 text-emerald-400 border-emerald-500/25">
                  <Code className="size-3.5" />
                  {tc.automationFramework ? tc.automationFramework.charAt(0).toUpperCase() + tc.automationFramework.slice(1) : "Automated"}
                </span>
              )}
              {!tc.automated && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border bg-white/5 text-white/50 border-white/10">
                  <FileText className="size-3.5" />
                  Manual
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-emerald-400/5 border border-emerald-500/25 text-emerald-400 text-sm font-medium"
            >
              <Play className="size-4" />
              Run Test
            </motion.button>
          </div>
        </div>

        {/* Meta Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40"><FolderKanban className="size-3.5" /> Project</div>
            <p className="text-sm font-medium text-white/70">{tc.projectName}</p>
          </div>
          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40"><RefreshCw className="size-3.5" /> Version</div>
            <p className="text-sm font-medium text-white/70">v{tc.version}</p>
          </div>
          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40"><Calendar className="size-3.5" /> Created</div>
            <p className="text-sm font-medium text-white/70">{new Date(tc.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</p>
          </div>
          <div className="glass rounded-2xl p-4 border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-white/40"><Calendar className="size-3.5" /> Updated</div>
            <p className="text-sm font-medium text-white/70">{new Date(tc.updatedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</p>
          </div>
        </div>

        {/* Description */}
        <StepCard title="Description">
          <p>{tc.description}</p>
        </StepCard>

        {/* Preconditions */}
        <StepCard title="Preconditions">
          {tc.preconditions.length > 0 ? (
            <ul className="space-y-2">
              {tc.preconditions.map((p, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="shrink-0 size-5 rounded-full bg-white/[0.06] flex items-center justify-center text-[10px] font-medium text-white/40">{i + 1}</span>
                  <span className="pt-0.5">{p}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-white/40">No preconditions specified.</p>
          )}
        </StepCard>

        {/* Test Steps */}
        <StepCard title="Test Steps">
          <ol className="space-y-3">
            {tc.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center text-xs font-semibold text-violet-400">{i + 1}</span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </StepCard>

        {/* Expected vs Actual */}
        <div className="grid md:grid-cols-2 gap-4">
          <StepCard title="Expected Result">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
              <CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />
              <p>{tc.expectedResult}</p>
            </div>
          </StepCard>
          <StepCard title="Actual Result">
            <div className={cn("flex items-start gap-3 p-3 rounded-xl border", tc.actualResult ? "bg-rose-500/5 border-rose-500/10" : "bg-white/[0.03] border-white/[0.06]")}>
              {tc.actualResult ? (
                <>
                  <XCircle className="size-5 text-rose-400 shrink-0 mt-0.5" />
                  <p>{tc.actualResult}</p>
                </>
              ) : (
                <p className="text-white/40">Not yet executed.</p>
              )}
            </div>
          </StepCard>
        </div>

        {/* Automation Section */}
        {tc.automated && tc.automationFramework && (
          <div className="glass rounded-2xl p-5 border border-emerald-500/10">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="size-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-400/10 flex items-center justify-center">
                <Code className="size-4 text-emerald-400" />
              </div>
              <h3 className="text-sm font-semibold text-white/80">Automation Details</h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                <Code className="size-3.5" />
                {tc.automationFramework.charAt(0).toUpperCase() + tc.automationFramework.slice(1)}
              </span>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/50 text-sm hover:text-white/70 transition-all"
              >
                <Code className="size-4" />
                View Automation Script
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
