"use client";

import { useState } from "react";
import {
  FolderKanban,
  Search,
  Plus,
  Activity,
  ShieldCheck,
} from "lucide-react";

import { useProjects } from "@/hooks/useProjects";
import { dashboardApi } from "@/lib/api";
import { ProjectsTable } from "@/components/dashboard/ProjectsTable";

export default function ProjectsPage() {
  const {
    data = [],
    isLoading,
    refresh,
  } = useProjects();

  const [search, setSearch] =
    useState("");

  const [projectName, setProjectName] =
    useState("");

  const [website, setWebsite] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const createProject =
    async () => {
      if (
        !projectName.trim() ||
        !website.trim()
      ) {
        alert(
          "Enter project name and website"
        );
        return;
      }

      if (
        !website.startsWith(
          "http://"
        ) &&
        !website.startsWith(
          "https://"
        )
      ) {
        alert(
          "Website URL must start with https://"
        );
        return;
      }

      try {
        setLoading(true);

        await dashboardApi.createProject(
          projectName.trim(),
          website.trim()
        );

        await refresh();

        alert(
          "Project Created Successfully 🚀"
        );

        setProjectName("");
        setWebsite("");

      } catch (error) {
        console.error(error);

        alert(
          "Unable to create project"
        );
      } finally {
        setLoading(false);
      }
    };

  if (isLoading) {
    return (
      <div className="p-8">
        Loading Projects...
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

        <div>
          <h1 className="text-4xl font-bold">
            Projects
          </h1>

          <p className="text-muted-foreground mt-2">
            Create website workspaces, run targeted tests,
            and keep QA history organized.
          </p>
        </div>

      </div>

      {/* Create Project */}

      <div className="glass rounded-xl p-6">

        <h2 className="text-xl font-semibold mb-4">
          Create a Project
        </h2>

        <div className="grid md:grid-cols-3 gap-4">

          <input
            value={projectName}
            onChange={(e) =>
              setProjectName(
                e.target.value
              )
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                createProject();
              }
            }}
            placeholder="Project Name"
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <input
            value={website}
            onChange={(e) =>
              setWebsite(
                e.target.value
              )
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                createProject();
              }
            }}
            placeholder="https://example.com"
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <button
            onClick={
              createProject
            }
            disabled={loading}
            className="h-12 px-5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white flex items-center justify-center gap-2"
          >
            <Plus className="size-4" />

            {loading
              ? "Creating..."
              : "Create Project"}
          </button>

        </div>

      </div>

      {/* Stats */}

      <div className="grid md:grid-cols-3 gap-4">

        <div className="glass rounded-xl p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-muted-foreground">
                Total Projects
              </p>

              <h2 className="text-4xl font-bold mt-2">
                {data.length}
              </h2>
            </div>

            <FolderKanban className="size-10 text-violet-500" />

          </div>

        </div>

        <div className="glass rounded-xl p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-muted-foreground">
                Active Projects
              </p>

              <h2 className="text-4xl font-bold mt-2">
                {data.length}
              </h2>
            </div>

            <Activity className="size-10 text-blue-500" />

          </div>

        </div>

        <div className="glass rounded-xl p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-muted-foreground">
                Project Health
              </p>

              <h2 className="text-4xl font-bold mt-2">
                {
                  Math.min(
                    100,
                    data.length * 10
                  )
                }%
              </h2>
            </div>

            <ShieldCheck className="size-10 text-green-500" />

          </div>

        </div>

      </div>

      {/* Search */}

      <div className="glass rounded-xl p-4">

        <div className="relative">

          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            placeholder="Search projects..."
            className="w-full h-12 pl-11 pr-4 rounded-xl border border-border bg-background/30 outline-none"
          />

        </div>

      </div>

      {/* Projects Table */}

      <ProjectsTable
        search={search}
      />

    </div>
  );
}
