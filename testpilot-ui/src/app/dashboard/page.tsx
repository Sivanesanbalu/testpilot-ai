import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { WebsiteAnalyzer } from "@/components/dashboard/WebsiteAnalyzer";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ProjectsTable } from "@/components/dashboard/ProjectsTable";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { Integrations } from "@/components/dashboard/Integrations";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex bg-background">
      
      {/* Sidebar */}
      <Sidebar />

      <div className="flex-1">
        
        {/* Top Navigation */}
        <Topbar />

        <main className="p-5 lg:p-8 space-y-8">
          
          {/* Professional Overview */}
          <DashboardOverview />

          {/* Website QA Analyzer */}
          <WebsiteAnalyzer />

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
        </main>
      </div>
    </div>
  );
}
