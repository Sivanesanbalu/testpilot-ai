// src/app/test-runs/page.tsx

"use client";

import { useReports } from "@/hooks/useReports";

export default function TestRunsPage() {
  const { data = [] } = useReports();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold">
          Test Runs
        </h1>

        <p className="text-muted-foreground">
          Recent QA executions
        </p>
      </div>

      <div className="glass rounded-2xl p-6">
        {data.map((run: any) => (
          <div
            key={run.id}
            className="border-b border-border py-4"
          >
            <p>{run.website}</p>
            <p className="text-sm text-muted-foreground">
              Grade {run.grade}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}