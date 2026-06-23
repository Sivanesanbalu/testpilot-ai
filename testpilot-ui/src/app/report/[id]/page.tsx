"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Download,
  Globe,
  Bug,
  Shield,
  Image as ImageIcon,
  Video,
  Brain,
  Trash2,
  Code,
  Search,
  Zap,
  ZoomIn,
  ZoomOut,
  ExternalLink
} from "lucide-react";
import { dashboardApi } from "@/lib/api";
import { useReports } from "@/hooks/useReports";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  FileSpreadsheet,
  FileText,
  Share2,
  Copy,
  RefreshCw,
  History,
  TrendingUp,
  BarChart2
} from "lucide-react";
import { useState } from "react";
import CloseIcon from "../../components/icons/CloseIcon";

// Define type for page object
interface Page {
  url?: string;
  title?: string;
  meta_description?: string;
  role?: string;
  timestamp?: string;
  screenshot?: string;
  resolution?: string;
  seo?: {
    score?: number;
    critical_issues?: number;
    recommendations?: string[];
  };
  lighthouse?: {
    performance?: number;
    accessibility?: number;
    best_practices?: number;
    seo?: number;
    metrics?: {
      time_to_first_byte?: string;
      interaction_to_next_paint?: string;
      speed_index?: string;
      first_contentful_paint?: string;
      largest_contentful_paint?: string;
      cumulative_layout_shift?: string;
    };
  };
  accessibility?: {
    issues?: string[];
    score?: number;
  };
  best_practices?: {
    issues?: string[];
  };
  security?: {
    score?: number;
    risk_level?: string;
    issues?: string[];
    recommendations?: string[];
  };
  technologies?: {
    frontend?: string[];
    backend?: string[];
    cms?: string;
    analytics?: string[];
    styling?: string[];
  };
}

type BugFinding = {
  severity?: string;
  type?: string;
  details?: string;
  steps_to_reproduce?: string[];
  expected_result?: string;
  actual_result?: string;
  screenshot?: string;
  video?: string;
};

type ApiCheck = {
  method?: string;
  url?: string;
  status_code?: number;
  response_time_ms?: number;
  content_type?: string;
  details?: string;
  status?: string;
};

type BrowserResult = {
  browser?: string;
  status?: string;
  status_code?: number;
  details?: string;
};

type MobileDeviceResult = {
  device?: string;
  status?: string;
  status_code?: number;
  issues?: string[];
};

type AutomationResult = {
  name?: string;
  tool?: string;
  status?: string;
  details?: string;
};

export default function ReportDetailsPage() {
  const params = useParams();
  const router = useRouter();

const { data: report, refetch } = useReports();

  // Update state declaration to use proper type
  const [modalPage, setModalPage] = useState<Page | null>(null);
  const [zoom, setZoom] = useState(1);

  // Declare missing variables from report data
  const createdAt = new Date(report?.created_at || "");
  const durationMinutes = report?.duration_minutes || 0;
  const durationSeconds = report?.duration_seconds || 0;
  const crawledUrls = report?.crawled_urls || 0;
  const failedUrls = report?.failed_urls || 0;

  // Add sortedHistoricalReports to sort historical reports by creation date
  const sortedHistoricalReports = [...(report.historical_reports || [])].sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const healthScore = Math.max(
    0,
    (report.overall_score || 0) -
      ((report.bugs?.summary?.critical || 0) * 5)
  );

  const pdfUrl =
    `http://localhost:8000/pdf-report?url=${encodeURIComponent(
      report.website || ""
    )}`;

  const bugsFound =
    report.bugs?.bugs_found || [];

  const mediaUrl = (path?: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    return `http://localhost:8000${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const bugScreenshot = (
    bug: BugFinding
  ) =>
    mediaUrl(
      bug.screenshot ||
      report.screenshot?.path
    );

  const bugVideo = (
    bug: BugFinding
  ) =>
    mediaUrl(
      bug.video ||
      report.video?.video_path
    );

  const handleReAnalyze = async () => {
    await refetch();
  };

  const handleExportPdf = () => {
    window.open(pdfUrl, "_blank");
  };

  const handleExportExcel = () => {
    window.open(
      `http://localhost:8000/excel-report?url=${encodeURIComponent(
        report.website || ""
      )}`,
      "_blank"
    );
  };

  const handleExportCsv = () => {
    window.open(
      `http://localhost:8000/csv-report?url=${encodeURIComponent(
        report.website || ""
      )}`,
      "_blank"
    );
  };

  const handleShareReport = () => {
    window.open(
      `http://localhost:8000/share-report?url=${encodeURIComponent(
        report.website || ""
      )}`,
      "_blank"
    );
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(
      `http://localhost:8000/report/${report.id}`
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Report Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Website Understanding Report</h1>
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Report ID:</span>
                <Badge variant="outline" className="font-mono text-xs">{report.id}</Badge>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {createdAt.toLocaleString()}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {durationMinutes > 0 ? `${durationMinutes}m ${durationSeconds}s` : `${durationSeconds}s`}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {crawledUrls} crawled URLs
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Bug className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {failedUrls} failed URLs
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleReAnalyze}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Re-Analyze
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleExportPdf}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleExportExcel}>
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Export Excel
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <FileText className="h-4 w-4 mr-2" />
              Export Test Cases CSV
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleShareReport}>
              <Share2 className="h-4 w-4 mr-2" />
              Share Report
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleCopyUrl}>
              <Copy className="h-4 w-4 mr-2" />
              Copy URL
            </Button>
          </div>
        </div>
      </div>

      {/* Report History Timeline */}
      <div className="glass rounded-xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-6">
          <History className="size-5" />
          <h2 className="text-xl font-semibold">Analysis History</h2>
        </div>
        
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-muted"></div>
          
          {/* Timeline items */}
          {sortedHistoricalReports.map((historyReport, index) => {
            const isCurrent = historyReport.id === report.id;
            const isLast = index === sortedHistoricalReports.length - 1;
            
            return (
              <div key={historyReport.id} className="relative flex items-start mb-6">
                {/* Timeline dot */}
                <div className={`absolute left-4 top-1.5 w-3 h-3 rounded-full border-2 ${isCurrent ? 'border-primary bg-primary' : 'border-muted bg-background'}`}></div>
                
                {/* Timeline content */}
                <div className={`ml-12 p-4 rounded-lg border ${isCurrent ? 'border-primary bg-primary/10' : 'border-border bg-background'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{historyReport.url}</span>
                      {isCurrent && (
                        <Badge variant="outline" className="text-xs">Current</Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 mt-2 sm:mt-0">
                      <span className="text-sm text-muted-foreground">
                        {new Date(historyReport.created_at).toLocaleDateString()}
                      </span>
                      
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{historyReport.overall_score}%</span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <BarChart2 className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{historyReport.coverage}%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span>Website Type: {historyReport.website_type}</span>
                    <span>Pages Found: {historyReport.pages_found}</span>
                    <span>Risk Score: {historyReport.risk_score}/100</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overview */}

      <div className="grid md:grid-cols-5 gap-4">

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Overall Score
          </p>

          <p className="text-4xl font-bold mt-2">
            {report.overall_score || 0}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Grade
          </p>

          <p className="text-4xl font-bold text-green-500 mt-2">
            {report.grade || "N/A"}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Website Type
          </p>

          <p className="text-xl font-semibold mt-2">
            {report.website_type || "Unknown"}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Features
          </p>

          <p className="text-4xl font-bold mt-2">
            {report.features?.length || 0}
          </p>
        </div>

        <div className="glass rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            Health Score
          </p>

          <p className="text-4xl font-bold text-violet-500 mt-2">
            {healthScore}
          </p>
        </div>

      </div>

      {/* Features */}

      <div className="glass rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">
          Features Detected
        </h2>

        <div className="flex flex-wrap gap-2">
          {(report.features || []).map(
            (feature: string) => (
              <span
                key={feature}
                className="px-3 py-1 rounded-lg bg-purple-500/10 text-purple-400"
              >
                {feature}
              </span>
            )
          )}
        </div>
      </div>

      {/* Performance */}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="size-5" />
          <h2 className="text-xl font-semibold">
            Performance
          </h2>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Page Load Time
            </p>

            <p className="text-2xl font-bold">
              {report.performance?.page_load_time || "N/A"}s
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Response Time
            </p>

            <p className="text-2xl font-bold">
              {report.performance?.response_time_ms || "N/A"}ms
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Grade
            </p>

            <p className="text-2xl font-bold">
              {report.performance?.performance_grade || "N/A"}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Status
            </p>

            <p className="text-2xl font-bold text-green-500">
              {report.performance?.status || "N/A"}
            </p>
          </div>
        </div>
      </div>

      {/* Accessibility */}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="size-5" />
          <h2 className="text-xl font-semibold">
            Accessibility
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4">

          <div>
            <p className="text-sm text-muted-foreground">
              Total Issues
            </p>

            <p className="text-3xl font-bold text-orange-500">
              {report.accessibility?.total_issues || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Compliance
            </p>

            <p className="text-3xl font-bold">
              {report.accessibility?.compliance || "N/A"}
            </p>
          </div>

        </div>
      </div>


            {/* Bugs */}

      <div className="glass rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bug className="size-5" />
          <h2 className="text-xl font-semibold">
            Bug Summary
          </h2>
        </div>

        <div className="grid md:grid-cols-4 gap-4">

          <div>
            <p className="text-sm text-muted-foreground">
              Total
            </p>

            <p className="text-3xl font-bold">
              {report.bugs?.summary?.total_bugs || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Critical
            </p>

            <p className="text-3xl font-bold text-red-500">
              {report.bugs?.summary?.critical || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              High
            </p>

            <p className="text-3xl font-bold text-orange-500">
              {report.bugs?.summary?.high || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Medium
            </p>

            <p className="text-3xl font-bold text-yellow-500">
              {report.bugs?.summary?.medium || 0}
            </p>
          </div>

        </div>

        {bugsFound.length > 0 ? (
          <div className="mt-6 space-y-3">
            <h3 className="font-semibold">
              Bugs Found
            </h3>

            {bugsFound.map(
              (bug: BugFinding, index: number) => {
                const screenshotUrl =
                  bugScreenshot(bug);
                const videoUrl =
                  bugVideo(bug);

                return (
                <div
                  key={`${bug.type}-${index}`}
                  className="rounded-lg border border-border p-4 space-y-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-red-500/10 px-2 py-1 text-xs font-semibold text-red-400">
                      {bug.severity || "Unknown"}
                    </span>

                    <span className="font-medium">
                      {bug.type || "Bug"}
                    </span>
                  </div>

                  <p className="mt-2 break-all text-sm text-muted-foreground">
                    {bug.details || "No details available"}
                  </p>

                  <div>
                    <p className="text-sm font-semibold">
                      Steps to Reproduce
                    </p>

                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                      {(bug.steps_to_reproduce || [
                        "Open the tested website.",
                        "Run the automated QA scan.",
                        "Review the captured issue.",
                      ]).map(
                        (
                          step: string,
                          stepIndex: number
                        ) => (
                          <li key={stepIndex}>
                            {step}
                          </li>
                        )
                      )}
                    </ol>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold">
                        Expected Result
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {bug.expected_result || "The feature should work without errors."}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        Actual Result
                      </p>

                      <p className="mt-1 break-all text-sm text-muted-foreground">
                        {bug.actual_result || bug.details || "Issue captured during QA scan."}
                      </p>
                    </div>
                  </div>

                  {(screenshotUrl || videoUrl) && (
                    <div>
                      <p className="text-sm font-semibold">
                        Evidence
                      </p>

                      <div className="mt-2 flex flex-wrap gap-3">
                        {screenshotUrl && (
                          <a
                            href={screenshotUrl}
                            target="_blank"
                            className="rounded-lg bg-violet-600 px-3 py-2 text-sm text-white"
                          >
                            Open Screenshot
                          </a>
                        )}

                        {videoUrl && (
                          <a
                            href={videoUrl}
                            target="_blank"
                            className="rounded-lg bg-pink-600 px-3 py-2 text-sm text-white"
                          >
                            Open Video
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                );
              }
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">
            No failed requests or browser console errors were captured.
          </p>
        )}
      </div>

      {(report.functional_testing ||
        report.api_testing ||
        report.cross_browser_testing ||
        report.mobile_testing ||
        report.automation_testing ||
        report.ui_testing ||
        report.regression_testing ||
        report.database_testing ||
        report.graphql_testing ||
        report.websocket_testing ||
        report.contract_testing ||
        report.chaos_engineering ||
        report.production_monitoring ||
        report.synthetic_monitoring ||
        report.real_user_monitoring) && (
        <div className="grid md:grid-cols-4 gap-4">
          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Functional Testing
            </p>
            <p className="text-3xl font-bold text-cyan-500 mt-2">
              {report.functional_testing?.passed || 0}
              /
              {report.functional_testing?.total_tests || 0}
            </p>
            <p className="text-sm mt-2">
              {report.functional_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              API Testing
            </p>
            <p className="text-3xl font-bold text-indigo-500 mt-2">
              {report.api_testing?.passed || 0}
              /
              {report.api_testing?.total_tests || 0}
            </p>
            <p className="text-sm mt-2">
              {report.api_testing?.status || "Not run"}
            </p>
            <p className="text-sm mt-1">
              Failed: {report.api_testing?.failed || 0}
              {" | "}
              Warnings: {report.api_testing?.warnings || 0}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Cross Browser
            </p>
            <p className="text-3xl font-bold text-purple-500 mt-2">
              {report.cross_browser_testing?.passed || 0}
              /
              {report.cross_browser_testing?.total_browsers || 0}
            </p>
            <p className="text-sm mt-2">
              {report.cross_browser_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Mobile Testing
            </p>
            <p className="text-3xl font-bold text-emerald-500 mt-2">
              {report.mobile_testing?.passed || 0}
              /
              {report.mobile_testing?.total_devices || 0}
            </p>
            <p className="text-sm mt-2">
              {report.mobile_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Automation Testing
            </p>
            <p className="text-3xl font-bold text-fuchsia-500 mt-2">
              {report.automation_testing?.passed || 0}
              /
              {report.automation_testing?.total_tests || 0}
            </p>
            <p className="text-sm mt-2">
              {report.automation_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              UI Testing
            </p>
            <p className="text-3xl font-bold text-orange-500 mt-2">
              {report.ui_testing?.total_issues || 0}
            </p>
            <p className="text-sm mt-2">
              visual issues
            </p>
            <p className="text-sm mt-1">
              Status: {report.ui_testing?.status || "Not run"}
              {" | "}
              High: {report.ui_testing?.high_issues || 0}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Regression Testing
            </p>
            <p className="text-3xl font-bold text-teal-500 mt-2">
              {report.regression_testing?.change_percent || 0}%
            </p>
            <p className="text-sm mt-2">
              {report.regression_testing?.status === "BASELINE_CREATED"
                ? "Baseline created"
                : report.regression_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Database Testing
            </p>
            <p className="text-3xl font-bold text-slate-500 mt-2">
              {report.database_testing?.database_score || 0}
            </p>
            <p className="text-sm mt-2">
              {report.database_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              GraphQL Testing
            </p>
            <p className="text-3xl font-bold text-violet-500 mt-2">
              {report.graphql_testing?.reachable_endpoints || 0}
            </p>
            <p className="text-sm mt-2">
              reachable endpoints
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              WebSocket Testing
            </p>
            <p className="text-3xl font-bold text-sky-500 mt-2">
              {report.websocket_testing?.connections_detected || 0}
            </p>
            <p className="text-sm mt-2">
              connections detected
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Contract Testing
            </p>
            <p className="text-3xl font-bold text-amber-500 mt-2">
              {report.contract_testing?.contracts_checked || 0}
            </p>
            <p className="text-sm mt-2">
              {report.contract_testing?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Chaos Engineering
            </p>
            <p className="text-3xl font-bold text-red-500 mt-2">
              {report.chaos_engineering?.experiments_run || 0}
            </p>
            <p className="text-sm mt-2">
              {report.chaos_engineering?.status || "Not run"}
            </p>
          </div>

          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Production Monitoring
            </p>
            <p className="text-3xl font-bold text-green-500 mt-2">
              {report.production_monitoring?.response_time_ms || 0}ms
            </p>
            <p className="text-sm mt-2">
              {report.production_monitoring?.status || "Not run"}
            </p>
          </div>
          
          <Link href="/monitoring/synthetic-monitoring" className="glass rounded-xl p-5 hover:border-cyan-500 transition block">
            <p className="text-sm text-muted-foreground">
              Synthetic Monitoring
            </p>
            <p className="text-3xl font-bold text-cyan-500 mt-2">
              {report.synthetic_monitoring?.steps_passed || 0}
              /
              {report.synthetic_monitoring?.total_steps || 0}
            </p>
            <p className="text-sm mt-2">
              {report.synthetic_monitoring?.status || "Not run"}
            </p>
          </Link>
          
          <div className="glass rounded-xl p-5">
            <p className="text-sm text-muted-foreground">
              Real User Monitoring
            </p>
            <p className="text-3xl font-bold text-lime-500 mt-2">
              {report.real_user_monitoring?.rum_agent_detected ? "On" : "Off"}
            </p>
            <p className="text-sm mt-2">
              {report.real_user_monitoring?.status || "Not run"}
            </p>
          </div>
        </div>
      )}

      {report.api_testing?.checks?.length > 0 && (
        <div className="glass rounded-xl p-6 mt-8">
          <h3 className="text-xl font-semibold mb-4">
            API Test Results
          </h3>

          <div className="space-y-3">
            {report.api_testing.checks.map(
              (check: ApiCheck, index: number) => (
                <div
                  key={`${check.url}-${index}`}
                  className="flex flex-col gap-1 rounded-lg border border-border p-3 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <p className="break-all font-medium">
                      {check.method || "GET"} {check.url}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      HTTP {check.status_code ?? "N/A"}
                      {" | "}
                      {check.response_time_ms ?? 0}ms
                      {" | "}
                      {check.content_type || "unknown"}
                      {" | "}
                      {check.details || "Response checked"}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {check.status || "UNKNOWN"}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {report.cross_browser_testing?.browsers?.length > 0 && (
        <div className="glass rounded-xl p-6 mt-8">
          <h3 className="text-xl font-semibold mb-4">
            Cross Browser Results
          </h3>

          <div className="grid md:grid-cols-3 gap-3">
            {report.cross_browser_testing.browsers.map(
              (browser: BrowserResult, index: number) => (
                <div
                  key={`${browser.browser}-${index}`}
                  className="rounded-lg border border-border p-3"
                >
                  <p className="font-medium">
                    {browser.browser}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {browser.status}
                    {" | "}
                    HTTP {browser.status_code ?? "N/A"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {browser.details}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {report.mobile_testing?.devices?.length > 0 && (
        <div className="glass rounded-xl p-6 mt-8">
          <h3 className="text-xl font-semibold mb-4">
            Mobile Test Results
          </h3>

          <div className="grid md:grid-cols-2 gap-3">
            {report.mobile_testing.devices.map(
              (device: MobileDeviceResult, index: number) => (
                <div
                  key={`${device.device}-${index}`}
                  className="rounded-lg border border-border p-3"
                >
                  <p className="font-medium">
                    {device.device}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {device.status}
                    {" | "}
                    HTTP {device.status_code ?? "N/A"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {(device.issues || []).length > 0
                      ? device.issues?.join(", ")
                      : "No mobile issues found"}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {report.automation_testing?.execution_results?.length > 0 && (
        <div className="glass rounded-xl p-6 mt-8">
          <h3 className="text-xl font-semibold mb-4">
            Automation Test Results
          </h3>

          <div className="space-y-3">
            {report.automation_testing.execution_results.map(
              (test: AutomationResult, index: number) => (
                <div
                  key={`${test.name}-${index}`}
                  className="flex flex-col gap-1 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">
                      {test.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {test.tool}
                      {" | "}
                      {test.details}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {test.status}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Screenshot Gallery */}
      {report.pages && report.pages.length > 0 && (
        <div className="glass rounded-xl p-6 mt-8">
          <div className="flex items-center gap-2 mb-4">
            <ImageIcon className="size-5" />
            <h2 className="text-xl font-semibold">Screenshot Gallery</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {report.pages.map(
              (page: Page, index: number) =>
                page.screenshot && (
                  <div key={index} className="rounded-lg border border-border p-3">
                    <div className="relative">
                      <img
                        src={mediaUrl(page.screenshot)}
                        alt={page.title || "Page screenshot"}
                        className="w-full h-40 object-cover object-top rounded-lg mb-2 cursor-pointer transition-transform hover:scale-[1.02]"
                        onClick={() => {
                          setModalPage(page);
                          setZoom(1);
                        }}
                      />
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-mono">
                        {page.resolution || "N/A"}
                      </div>
                    </div>
                    <p className="text-sm font-semibold mt-1 truncate" title={page.title}>
                      {page.title || "Untitled"}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-muted-foreground">{page.role || "Page"}</span>
                      <div className="flex gap-1">
                        <a
                          href={mediaUrl(page.screenshot)}
                          target="_blank"
                          className="text-xs bg-violet-600/10 text-violet-500 hover:bg-violet-600 hover:text-white transition-colors px-2 py-1 rounded"
                        >
                          View
                        </a>
                        <a
                          href={page.url}
                          target="_blank"
                          className="text-xs bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white transition-colors px-2 py-1 rounded"
                        >
                          Visit
                        </a>
                      </div>
                    </div>
                  </div>
                )
            )}
          </div>
        </div>
      )}

      {/* Page Detail Inspector Modal */}
      {modalPage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setModalPage(null)}
        >
          <div className="bg-background rounded-xl max-w-4xl w-full max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold">Page Details</h2>
                <button 
                  onClick={() => setModalPage(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <CloseIcon className="size-6" />
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Page Information</h3>
                  <div className="space-y-2">
                    <p><span className="text-muted-foreground">URL:</span> {modalPage?.url || "N/A"}</p>
                    <p><span className="text-muted-foreground">Title:</span> {modalPage?.title || "N/A"}</p>
                    <p><span className="text-muted-foreground">Page Type:</span> {modalPage?.role || "N/A"}</p>
                    <p><span className="text-muted-foreground">Resolution:</span> {modalPage?.resolution || "N/A"}</p>
                    <p><span className="text-muted-foreground">Timestamp:</span> {new Date(modalPage?.timestamp || Date.now()).toLocaleString()}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">Screenshot Preview</h3>
                  <div className="overflow-hidden rounded-lg mb-4 border border-border bg-muted/20">
                    <img
                      src={mediaUrl(modalPage?.screenshot)}
                      alt="Page screenshot"
                      className="w-full h-auto object-contain transition-transform duration-200 origin-top-left"
                      style={{ transform: `scale(${zoom})` }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={mediaUrl(modalPage?.screenshot)}
                      target="_blank"
                      className="inline-flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded"
                    >
                      <ExternalLink className="size-4" />
                      Open
                    </a>
                    <a
                      href={mediaUrl(modalPage?.screenshot)}
                      download={`${(modalPage?.title || "screenshot").replace(/[^a-z0-9]/gi, "_")}.png`}
                      className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded"
                    >
                      <Download className="size-4" />
                      Download
                    </a>
                    <div className="flex items-center gap-1 ml-auto">
                      <Button variant="outline" size="icon" onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.max(0.5, z - 0.25)); }}>
                        <ZoomOut className="size-4" />
                      </Button>
                      <span className="text-sm font-mono w-12 text-center">{Math.round(zoom * 100)}%</span>
                      <Button variant="outline" size="icon" onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.min(3, z + 0.25)); }}>
                        <ZoomIn className="size-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><Search className="w-5 h-5 text-blue-500" /> Advanced SEO Analysis</h3>
                  <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">SEO Score</p>
                      <p className={`text-2xl font-semibold ${modalPage?.seo?.score && modalPage.seo.score > 80 ? 'text-green-500' : 'text-orange-500'}`}>{modalPage?.seo?.score || 0}/100</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Critical Issues</p>
                      <p className="text-2xl font-semibold text-red-500">{modalPage?.seo?.critical_issues || 0}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Recommendations</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {modalPage?.seo?.recommendations?.length ? modalPage?.seo?.recommendations.map((rec: string, idx: number) => (
                        <li key={idx} className="text-muted-foreground">{rec}</li>
                      )) : <li className="text-green-500 list-none">✓ No recommendations</li>}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><Zap className="w-5 h-5 text-yellow-500" /> Real Lighthouse Audit</h3>
                  {modalPage?.lighthouse ? (
                  <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-muted/30 p-4 rounded-lg text-center">
                    <div>
                      <p className="text-xs text-muted-foreground">Perf</p>
                      <p className="text-lg font-semibold">{modalPage?.lighthouse?.performance || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Access</p>
                      <p className="text-lg font-semibold">{modalPage?.lighthouse?.accessibility || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Best Prac</p>
                      <p className="text-lg font-semibold">{modalPage?.lighthouse?.best_practices || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">SEO</p>
                      <p className="text-lg font-semibold">{modalPage?.lighthouse?.seo || 0}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">FCP</span>
                        <span className="font-mono">{modalPage?.lighthouse?.metrics?.first_contentful_paint || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">LCP</span>
                        <span className="font-mono">{modalPage?.lighthouse?.metrics?.largest_contentful_paint || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">CLS</span>
                        <span className="font-mono">{modalPage?.lighthouse?.metrics?.cumulative_layout_shift || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">Speed Index</span>
                        <span className="font-mono">{modalPage?.lighthouse?.metrics?.speed_index || "N/A"}</span>
                    </div>
                  </div>
                  </>
                  ) : <p className="text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg">Lighthouse audit was not run for this page.</p>}
                </div>
              </div>
              
              <div className="mt-6 grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><Code className="w-5 h-5 text-purple-500" /> Technology Detection</h3>
                  <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Frontend</p>
                      <div className="flex gap-2 mt-1">
                        {modalPage.technologies?.frontend?.length ? modalPage.technologies.frontend.map(t => <Badge key={t} variant="secondary">{t}</Badge>) : <span className="text-sm">Not detected</span>}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Backend</p>
                      <div className="flex gap-2 mt-1">
                        {modalPage.technologies?.backend?.length ? modalPage.technologies.backend.map(t => <Badge key={t} variant="secondary">{t}</Badge>) : <span className="text-sm">Not detected</span>}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">CMS</p>
                      <div className="flex gap-2 mt-1">
                        {modalPage.technologies?.cms ? <Badge variant="secondary">{modalPage.technologies.cms}</Badge> : <span className="text-sm">Not detected</span>}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Analytics</p>
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {modalPage.technologies?.analytics?.length ? modalPage.technologies.analytics.map(t => <Badge key={t} variant="secondary">{t}</Badge>) : <span className="text-sm">Not detected</span>}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2"><Shield className="w-5 h-5 text-emerald-500" /> Security & Accessibility</h3>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <p className="text-sm font-medium mb-2">Accessibility Issues (WCAG Audit)</p>
                    <ul className="list-disc list-inside text-sm space-y-1 mb-4 max-h-32 overflow-y-auto pr-2">
                      {modalPage?.accessibility?.issues?.length ? modalPage?.accessibility?.issues.map((issue: string, idx: number) => (
                        <li key={idx} className="text-muted-foreground truncate" title={issue}>{issue}</li>
                      )) : <li className="text-green-500 list-none">✓ No accessibility issues found</li>}
                    </ul>

                    <p className="text-sm font-medium mb-2 pt-4 border-t border-border">Security Analysis</p>
                    <ul className="list-disc list-inside text-sm space-y-1 max-h-32 overflow-y-auto pr-2">
                      {modalPage?.security?.issues?.length ? modalPage?.security?.issues.map((issue: string, idx: number) => (
                        <li key={idx} className="text-red-500 truncate" title={issue}>{issue}</li>
                      )) : <li className="text-green-500 list-none">✓ No security issues found</li>}
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end">
                <button 
                  onClick={() => setModalPage(null)}
                  className="bg-violet-600 text-white px-6 py-2 rounded"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
