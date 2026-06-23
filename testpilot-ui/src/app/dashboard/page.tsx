"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { WebsiteAnalyzer } from "@/components/dashboard/WebsiteAnalyzer";
import { EnterpriseWebsiteDashboard } from "@/components/website-understanding/EnterpriseWebsiteDashboard";
import { CrawlDebugger } from "@/components/website-understanding/CrawlDebugger";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ProjectsTable } from "@/components/dashboard/ProjectsTable";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { Integrations } from "@/components/dashboard/Integrations";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { cn } from "@/lib/utils";
import { Bug, Eye } from "lucide-react";

export default function DashboardPage() {
  const [debugMode, setDebugMode] = useState(false);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Breadcrumbs */}
        <BreadcrumbNav
          items={[{ label: "Dashboard" }]}
          showHome={false}
        />

        {/* Professional Overview */}
        <DashboardOverview />

        {/* Website QA Analyzer */}
        <WebsiteAnalyzer />

        {/* Website Understanding Engine / Crawl Debugger */}
        <div>
          {/* Mode Toggle */}
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => setDebugMode(false)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all",
                !debugMode
                  ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                  : "bg-white/5 text-muted-foreground border border-transparent hover:bg-white/10"
              )}
            >
              <Eye className="size-3.5" />
              Normal View
            </button>
            <button
              onClick={() => setDebugMode(true)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all",
                debugMode
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "bg-white/5 text-muted-foreground border border-transparent hover:bg-white/10"
              )}
            >
              <Bug className="size-3.5" />
              Raw Crawl Debug
            </button>
          </div>

          {debugMode ? <CrawlDebugger /> : <EnterpriseWebsiteDashboard />}
        </div>

        {/* Quick Actions */}
        <QuickActions />

        {/* Projects + Activity */}
        <section className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ProjectsTable />
          </div>

          <div>
            <RecentActivity />
          </div>
        </section>

        {/* Analytics */}
        <AnalyticsCharts />

        {/* Integrations */}
        <Integrations />
      </div>
    </DashboardLayout>
  );
}
