"use client";

import { useCallback, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Globe,
  Play,
  Loader2,
  ImageIcon,
  Video,
  Crown,
  CheckCircle2,
  AlertCircle,
  Gauge,
  ShieldCheck,
} from "lucide-react";

import { dashboardApi } from "@/lib/api";
import { cn } from "@/lib/utils";

type Plan = {
  plan?: string;
  scans_used?: number;
  max_scans?: number;
};

type AnalyzerResult = Record<string, unknown> | null;

const testingModules = [
  {
    label: "Functional",
    key: "functional_testing",
    passedKey: "passed",
    totalKey: "total_tests",
    tone: "text-cyan-400",
  },
  {
    label: "API",
    key: "api_testing",
    passedKey: "passed",
    totalKey: "total_tests",
    tone: "text-indigo-400",
  },
  {
    label: "Cross Browser",
    key: "cross_browser_testing",
    passedKey: "passed",
    totalKey: "total_browsers",
    tone: "text-purple-400",
  },
  {
    label: "Mobile",
    key: "mobile_testing",
    passedKey: "passed",
    totalKey: "total_devices",
    tone: "text-emerald-400",
  },
  {
    label: "Automation",
    key: "automation_testing",
    passedKey: "passed",
    totalKey: "total_tests",
    tone: "text-fuchsia-400",
  },
];

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" ? value : fallback;
}

function asText(value: unknown, fallback = "-") {
  return typeof value === "string" ? value : fallback;
}

export function WebsiteAnalyzer() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzerResult>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const queryClient = useQueryClient();

  const USER_ID = "sivanesan";

  const loadPlan = useCallback(async () => {
    try {
      const { data } =
        await dashboardApi.getPlan(
          USER_ID
        );

      setPlan(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    dashboardApi
      .getPlan(USER_ID)
      .then(({ data }) => {
        if (!ignore) {
          setPlan(data);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const upgradePlan = async () => {
    try {
      await dashboardApi.upgradePlan(
        USER_ID
      );

      await loadPlan();
      setNotice({
        type: "success",
        message: "Pro plan activated. Higher scan volume is ready.",
      });
    } catch (err) {
      console.error(err);

      setNotice({
        type: "error",
        message: "Unable to upgrade plan. Please try again.",
      });
    }
  };

  const runQA = async () => {
    if (!url) {
      setNotice({
        type: "error",
        message: "Enter a website URL before starting QA.",
      });
      return;
    }

    try {
      setLoading(true);
      setNotice({
        type: "info",
        message: "Autonomous QA run started. Evidence will appear below.",
      });

      const { data } =
        await dashboardApi.autonomousQA(
          url,
          USER_ID
        );

      if (
        data.status === "blocked"
      ) {
        setNotice({
          type: "error",
          message: "Free scan limit reached. Upgrade to continue.",
        });

        return;
      }

      setResult(data);
      setNotice({
        type: "success",
        message: "QA run complete. Review the score, modules, and evidence.",
      });

      await loadPlan();

      queryClient.invalidateQueries({
        queryKey: ["reports"],
      });

    } catch (error) {
      console.error(error);

      setNotice({
        type: "error",
        message: "Unable to analyze website. Check the backend and URL.",
      });
    } finally {
      setLoading(false);
    }
  };

  const resultData = asRecord(result);
  const qa = asRecord(resultData.qa_report || result);
  const scansUsed = plan?.scans_used || 0;
  const maxScans = plan?.max_scans || 1;
  const usagePercent = Math.min(100, Math.round((scansUsed / maxScans) * 100));
  const score = asNumber(qa.overall_score);

  return (
    <div className="glass rounded-2xl p-6">

      {/* Header */}

      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 flex items-center justify-center">
            <Globe className="size-5 text-white" />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Autonomous QA Analyzer
            </h2>

            <p className="text-sm text-muted-foreground">
              Run the full quality process and capture reports, screenshots,
              and video evidence.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-white/8 bg-background/35 px-4 py-3">
          <div className="flex items-center justify-between gap-8 text-sm">
            <span className="text-muted-foreground">Plan usage</span>
            <span className="font-semibold">
              {scansUsed}/{maxScans}
            </span>
          </div>
          <div className="mt-2 h-2 w-44 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Plan */}

      <div className="flex flex-wrap gap-3 mb-5">

        <div className="px-4 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20">
          <span className="text-sm text-violet-400">
            Plan:
          </span>
          <span className="ml-2 font-semibold">
            {plan?.plan?.toUpperCase() ||
              "FREE"}
          </span>
        </div>

        <div className="px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <span className="text-sm text-blue-400">
            Usage:
          </span>
          <span className="ml-2 font-semibold">
            {plan?.scans_used || 0}
            /
            {plan?.max_scans || 1}
          </span>
        </div>

        <button
          onClick={upgradePlan}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white flex items-center gap-2 transition hover:brightness-110"
        >
          <Crown className="size-4" />
          Upgrade Pro
        </button>

      </div>

      {notice && (
        <div
          className={cn(
            "mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm",
            notice.type === "success" &&
              "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
            notice.type === "error" &&
              "border-rose-500/25 bg-rose-500/10 text-rose-300",
            notice.type === "info" &&
              "border-cyan-500/25 bg-cyan-500/10 text-cyan-300",
          )}
        >
          {notice.type === "error" ? (
            <AlertCircle className="size-4" />
          ) : (
            <CheckCircle2 className="size-4" />
          )}
          {notice.message}
        </div>
      )}

      {/* URL Input */}

      <div className="flex flex-col lg:flex-row gap-3">

        <input
          value={url}
          onChange={(e) =>
            setUrl(e.target.value)
          }
          placeholder="https://example.com"
          className="flex-1 h-12 rounded-xl border border-border bg-input/30 px-4 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
        />

        <button
          onClick={runQA}
          disabled={loading}
          className="h-12 px-6 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium flex items-center justify-center gap-2 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Running QA...
            </>
          ) : (
            <>
              <Play className="size-4" />
              Run QA
            </>
          )}
        </button>

      </div>

      {loading && (
        <div className="mt-6 glass rounded-xl p-6">
          <div className="flex items-center gap-3">
            <Loader2 className="size-6 animate-spin text-violet-500" />

            <div>
              <h3 className="font-semibold">
                Running Autonomous QA
              </h3>

              <p className="text-sm text-muted-foreground">
                Crawling pages, testing user flows, checking UI quality,
                and preparing screenshots, videos, and reports.
              </p>
            </div>
          </div>
        </div>
      )}

      {qa && (
        <div className="mt-6 space-y-4">

          <div className="grid md:grid-cols-4 gap-4">

            <div className="glass rounded-xl p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  QA Score
                </p>
                <Gauge className="size-4 text-cyan-400" />
              </div>
              <p className="mt-2 text-3xl font-bold">
                {score}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-cyan-400"
                  style={{ width: `${Math.min(score, 100)}%` }}
                />
              </div>
            </div>

            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">
                Grade
              </p>
              <p className="text-3xl font-bold text-green-500">
                {asText(qa.grade)}
              </p>
            </div>

            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">
                Website Type
              </p>
              <p className="text-lg font-semibold">
                {asText(qa.website_type)}
              </p>
            </div>

            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">
                Accessibility Issues
              </p>
              <p className="text-3xl font-bold text-orange-500">
                {asNumber(asRecord(qa.accessibility).total_issues)}
              </p>
            </div>

          </div>

          <div className="grid md:grid-cols-4 gap-4">
            {testingModules.map((module) => {
              const moduleResult = asRecord(resultData[module.key]);

              return (
                <div key={module.key} className="glass rounded-xl p-4">
                  <p className="text-xs text-muted-foreground">
                    {module.label}
                  </p>
                  <p className={cn("mt-2 text-2xl font-bold", module.tone)}>
                    {asNumber(moduleResult[module.passedKey])}
                    /
                    {asNumber(moduleResult[module.totalKey])}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {asText(moduleResult.status, "Not run")}
                  </p>
                </div>
              );
            })}

            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">
                UI Testing
              </p>
              <p className="text-2xl font-bold text-orange-500">
                {asNumber(asRecord(resultData.ui_testing).total_issues)}
              </p>
              <p className="text-sm">
                visual issues
              </p>
              <p className="text-sm">
                Status: {asText(asRecord(resultData.ui_testing).status, "Not run")}
              </p>
            </div>

            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground">
                Regression Testing
              </p>
              <p className="text-2xl font-bold text-teal-500">
                {asNumber(asRecord(resultData.regression_testing).change_percent)}%
              </p>
              <p className="text-sm">
                {asRecord(resultData.regression_testing).status === "BASELINE_CREATED"
                  ? "Baseline created"
                  : asText(asRecord(resultData.regression_testing).status, "Not run")}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/8 bg-background/35 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-emerald-400" />
              <h3 className="font-semibold">Release Decision</h3>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {score >= 85
                ? "Quality is strong. Review captured evidence and export the report."
                : score >= 70
                ? "Quality is workable, but review warnings before release."
                : "Hold release until high-impact issues are fixed and rescanned."}
            </p>
          </div>

          {/* Screenshot */}

          <div className="glass rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="size-5" />
              <h3 className="font-semibold">
                Screenshot Report
              </h3>
            </div>

            {asText(asRecord(resultData.screenshot).path, "") ? (
              <img
                src={`http://localhost:8000/${asText(asRecord(resultData.screenshot).path)}`}
                alt="Screenshot"
                className="w-full rounded-xl border"
              />
            ) : (
              <p>Not Available</p>
            )}
          </div>

          {/* Video */}

          <div className="glass rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Video className="size-5" />
              <h3 className="font-semibold">
                Video Report
              </h3>
            </div>

            {asText(asRecord(resultData.video).video_path, "") ? (
              <video
                controls
                className="w-full rounded-xl"
              >
                <source
                  src={`http://localhost:8000${asText(asRecord(resultData.video).video_path)}`}
                  type="video/webm"
                />
              </video>
            ) : (
              <p>Not Available</p>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
