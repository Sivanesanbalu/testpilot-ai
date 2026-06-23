"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { WebsiteUnderstandingDashboard } from "@/components/website-understanding/WebsiteUnderstandingDashboard";
import { CrawlDebugger } from "@/components/website-understanding/CrawlDebugger";
import { dashboardApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Loader2, Bug, Eye } from "lucide-react";

export default function WebsiteUnderstandingPage() {
  const params = useParams();
  const projectId = params?.id as string;

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [debugMode, setDebugMode] = useState(false);

  useEffect(() => {
    if (!projectId) return;

    const load = async () => {
      try {
        const { data } = await dashboardApi.getProject(projectId);
        setProject(data);
      } catch (err) {
        console.error("Failed to load project:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center p-12">
          <Loader2 className="size-6 animate-spin text-violet-500" />
          <span className="ml-3 text-muted-foreground">Loading project...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!project) {
    return (
      <DashboardLayout>
        <div className="p-8 text-white/50 text-center">Project not found.</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <BreadcrumbNav
          items={[
            { label: "Projects", href: "/projects" },
            { label: project.name, href: `/project/${projectId}` },
            { label: "Website Understanding" },
          ]}
          showHome
        />

        <div>
          <h1 className="text-3xl font-bold">Website Understanding</h1>
          <p className="text-muted-foreground mt-1">
            Enterprise-grade analysis for <span className="text-violet-400 font-medium">{project.website}</span>
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-2">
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

        {debugMode ? (
          <CrawlDebugger initialUrl={project.website} />
        ) : (
          <WebsiteUnderstandingDashboard initialUrl={project.website} />
        )}
      </div>
    </DashboardLayout>
  );
}
