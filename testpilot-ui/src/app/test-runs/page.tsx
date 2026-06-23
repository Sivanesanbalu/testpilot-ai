// src/app/test-runs/page.tsx

"use client";

import { useReports } from "@/hooks/useReports";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";

export default function TestRunsPage() {
  const { data = [] } = useReports();

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Breadcrumbs */}
        <BreadcrumbNav
          items={[{ label: "Test Runs" }]}
          showHome
        />

        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold">Test Runs</h1>
          <p className="text-muted-foreground">Recent QA executions</p>
        </div>

        <div className="glass rounded-2xl p-6">
          {data.length === 0 && (
            <p className="text-white/40 text-sm">No test runs yet. Run a QA scan to see results here.</p>
          )}
          {data.map((run: any) => (
            <div key={run.id} className="border-b border-border py-4 last:border-0">
              <p>{run.website}</p>
              <p className="text-sm text-muted-foreground">Grade {run.grade}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
