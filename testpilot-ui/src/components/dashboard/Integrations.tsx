"use client";

import { motion } from "framer-motion";
import {
  GitBranch,
  MessageSquare,
  Triangle,
  Cloud,
  Bug,
  CheckCircle2,
} from "lucide-react";

const integrations = [
  {
    name: "GitHub",
    description: "Repository synchronization",
    icon: GitBranch,
    connected: true,
  },
  {
    name: "Slack",
    description: "Real-time notifications",
    icon: MessageSquare,
    connected: true,
  },
  {
    name: "Jira",
    description: "Issue management",
    icon: Bug,
    connected: true,
  },
  {
    name: "GitLab",
    description: "CI/CD integration",
    icon: GitBranch,
    connected: false,
  },
  {
    name: "Vercel",
    description: "Deployment previews",
    icon: Triangle,
    connected: false,
  },
  {
    name: "Azure DevOps",
    description: "Pipelines & boards",
    icon: Cloud,
    connected: false,
  },
];

export function Integrations() {
  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold">
            Connected Services
          </h3>

          <p className="text-sm text-muted-foreground">
            Manage integrations across your workspace
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {integrations.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between rounded-xl border border-border bg-background/20 p-4 hover:border-primary/40 transition"
            >
              <div className="flex items-center gap-4">
                <div className="size-11 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 flex items-center justify-center">
                  <Icon className="size-5 text-white" />
                </div>

                <div>
                  <h4 className="font-medium">
                    {item.name}
                  </h4>

                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {item.connected ? (
                  <>
                    <span className="flex items-center gap-1 text-green-400 text-sm">
                      <CheckCircle2 className="size-4" />
                      Connected
                    </span>

                    <button className="px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 text-sm transition">
                      Manage
                    </button>
                  </>
                ) : (
                  <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm hover:opacity-90 transition">
                    Connect
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}