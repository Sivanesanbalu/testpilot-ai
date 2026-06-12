"use client";

import { motion } from "framer-motion";
import {
  FolderKanban,
  Trash2,
  ExternalLink,
  Globe,
  Calendar,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { useProjects } from "@/hooks/useProjects";
import { dashboardApi } from "@/lib/api";

interface ProjectsTableProps {
  search?: string;
}

export function ProjectsTable({
  search = "",
}: ProjectsTableProps) {
  const router = useRouter();

  const queryClient =
    useQueryClient();

  const {
    data = [],
    isLoading,
    refresh,
  } = useProjects();

  if (isLoading) {
    return (
      <div className="glass rounded-2xl p-8">
        Loading Projects...
      </div>
    );
  }

  const projects = [...data]
    .filter((project: any) =>
      project.name
        ?.toLowerCase()
        .includes(
          search.toLowerCase()
        )
    )
    .sort(
      (a: any, b: any) =>
        new Date(
          b.created_at || 0
        ).getTime() -
        new Date(
          a.created_at || 0
        ).getTime()
    );

  if (!data.length) {
    return (
      <div className="glass rounded-2xl p-12 text-center">

        <FolderKanban className="size-12 mx-auto text-violet-500 mb-4" />

        <h3 className="text-2xl font-semibold">
          No Projects Found
        </h3>

        <p className="text-muted-foreground mt-2">
          Create your first QA project to start scanning,
          tracking reports, and monitoring quality.
        </p>

      </div>
    );
  }

  if (
    search &&
    projects.length === 0
  ) {
    return (
      <div className="glass rounded-2xl p-12 text-center">

        <FolderKanban className="size-12 mx-auto text-violet-500 mb-4" />

        <h3 className="text-2xl font-semibold">
          No Matching Projects
        </h3>

        <p className="text-muted-foreground mt-2">
          Try another search term.
        </p>

      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6">

      <div className="flex items-center justify-between mb-6">

        <div>
          <h3 className="text-xl font-semibold">
            Projects
          </h3>

          <p className="text-sm text-muted-foreground">
            Active QA workspaces
          </p>
        </div>

        <div className="text-sm text-muted-foreground">
          {projects.length} projects
        </div>

      </div>

      <div className="space-y-4">

        {projects.map(
          (
            project: any,
            index: number
          ) => (
            <motion.div
              key={project.id}
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              whileHover={{
                scale: 1.01,
              }}
              transition={{
                delay:
                  index * 0.05,
              }}
              onClick={() =>
                router.push(
                  `/project/${project.id}`
                )
              }
              className="cursor-pointer rounded-xl border border-border bg-background/20 p-5 hover:border-violet-500/40 transition"
            >

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">

                {/* Left */}

                <div className="flex items-center gap-4">

                  <div className="size-12 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 flex items-center justify-center">
                    <FolderKanban className="size-6 text-white" />
                  </div>

                  <div>

                    <h4 className="font-semibold text-lg">
                      {project.name}
                    </h4>

                    <div className="flex items-center gap-2 text-muted-foreground text-sm mt-1">

                      <Globe className="size-4" />

                      <span className="break-all">
                        {project.website}
                      </span>

                    </div>

                  </div>

                </div>

                {/* Center */}

                <div className="flex items-center gap-6">

                  <div>

                    <p className="text-xs text-muted-foreground">
                      Created
                    </p>

                    <div className="flex items-center gap-2 mt-1">

                      <Calendar className="size-4 text-blue-500" />

                      <span className="text-sm">
                        {project.created_at
                          ? new Date(
                              project.created_at
                            ).toLocaleDateString()
                          : "N/A"}
                      </span>

                    </div>

                  </div>

                  <div>

                    <p className="text-xs text-muted-foreground">
                      Status
                    </p>

                    <span className="inline-flex mt-1 px-3 py-1 rounded-lg bg-green-500/15 border border-green-500/30 text-green-400 text-xs">
                      Active
                    </span>

                  </div>

                </div>

                {/* Right */}

                <div className="flex items-center gap-3">

                  <button
                    onClick={(e) => {
                      e.stopPropagation();

                      router.push(
                        `/project/${project.id}`
                      );
                    }}
                    className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white flex items-center gap-2 transition"
                  >
                    <ExternalLink className="size-4" />
                    Open
                  </button>

                  <button
                    onClick={async (
                      e
                    ) => {
                      e.stopPropagation();

                      const confirmed =
                        confirm(
                          `Delete ${project.name}?`
                        );

                      if (
                        !confirmed
                      )
                        return;

                      try {

                        await dashboardApi.deleteProject(
                          project.id
                        );

                        await refresh();

                        queryClient.invalidateQueries(
                          {
                            queryKey: [
                              "projects",
                            ],
                          }
                        );

                        alert(
                          "Project deleted successfully"
                        );

                      } catch (
                        error
                      ) {

                        console.error(
                          error
                        );

                        alert(
                          "Unable to delete project"
                        );
                      }
                    }}
                    className="size-10 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 flex items-center justify-center transition"
                  >
                    <Trash2 className="size-4" />
                  </button>

                </div>

              </div>

            </motion.div>
          )
        )}

      </div>

    </div>
  );
}
