"use client";

import { useCallback, useEffect, useState } from "react";
import {
  GitBranch,
  MessageSquare,
  Bug,
  CheckCircle2,
  Link2,
  Save,
} from "lucide-react";

import { dashboardApi } from "@/lib/api";

const USER_ID = "sivanesan";

type IntegrationStatus = {
  github_connected?: boolean;
  slack_connected?: boolean;
  jira_connected?: boolean;
  cicd_connected?: boolean;
  data?: Record<string, unknown>;
};

export default function IntegrationsPage() {
  const [githubToken, setGithubToken] =
    useState("");

  const [githubRepository, setGithubRepository] =
    useState("");

  const [slackWebhook, setSlackWebhook] =
    useState("");

  const [jiraEmail, setJiraEmail] =
    useState("");

  const [jiraToken, setJiraToken] =
    useState("");

  const [jiraDomain, setJiraDomain] =
    useState("");

  const [jiraProjectKey, setJiraProjectKey] =
    useState("");

  const [cicdTargetUrl, setCicdTargetUrl] =
    useState("");

  const [cicdProvider, setCicdProvider] =
    useState("github_actions");

  const [cicdTemplate, setCicdTemplate] =
    useState<{
      filename?: string;
      content?: string;
    } | null>(null);

  const [status, setStatus] =
    useState<IntegrationStatus | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const { data } =
        await dashboardApi.integrationStatus(
          USER_ID
        );

      setStatus(data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        loadStatus();
      },
      0
    );

    return () =>
      window.clearTimeout(timer);
  }, [loadStatus]);

  const connectGithub = async () => {
    try {
      await dashboardApi.connectGithub(
        USER_ID,
        githubToken,
        githubRepository
      );

      alert("GitHub Connected");

      loadStatus();
    } catch {
      alert("Unable to connect GitHub");
    }
  };

  const connectSlack = async () => {
    try {
      await dashboardApi.connectSlack(
        USER_ID,
        slackWebhook
      );

      alert("Slack Connected");

      loadStatus();
    } catch {
      alert("Unable to connect Slack");
    }
  };

  const connectJira = async () => {
    try {
      await dashboardApi.connectJira(
        USER_ID,
        jiraEmail,
        jiraToken,
        jiraDomain,
        jiraProjectKey
      );

      alert("Jira Connected");

      loadStatus();
    } catch {
      alert("Unable to connect Jira");
    }
  };

  const configureCICD = async () => {
    try {
      await dashboardApi.configureCICD(
        USER_ID,
        cicdTargetUrl,
        cicdProvider
      );

      alert("CI/CD Connected");

      loadStatus();
    } catch {
      alert("Unable to configure CI/CD");
    }
  };

  const generateCICDTemplate = async () => {
    try {
      const apiBaseUrl =
        "http://127.0.0.1:8000";
      const { data } =
        cicdProvider === "jenkins"
          ? await dashboardApi.jenkinsfileTemplate(
              apiBaseUrl,
              cicdTargetUrl || "https://example.com",
              USER_ID
            )
          : await dashboardApi.githubActionsTemplate(
              apiBaseUrl,
              cicdTargetUrl || "https://example.com",
              USER_ID
            );

      setCicdTemplate(data);
    } catch {
      alert("Unable to generate CI/CD template");
    }
  };

  return (
    <div className="space-y-8">

      <div>
        <h1 className="text-4xl font-bold">
          Integrations
        </h1>

        <p className="text-muted-foreground mt-2">
          Connect external platforms
        </p>
      </div>

      {/* CI/CD */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center justify-between mb-4">

          <div className="flex items-center gap-3">
            <GitBranch className="size-8 text-emerald-500" />

            <div>
              <h2 className="font-semibold">
                CI/CD Automation
              </h2>

              <p className="text-sm text-muted-foreground">
                Trigger TestPilot AI on GitHub pushes and Jenkins builds
              </p>
            </div>
          </div>

          {status?.cicd_connected ? (
            <span className="flex items-center gap-1 text-green-500">
              <CheckCircle2 className="size-4" />
              Connected
            </span>
          ) : (
            <span className="text-orange-500">
              Not Connected
            </span>
          )}

        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <input
            placeholder="Production or preview URL to test"
            value={cicdTargetUrl}
            onChange={(e) =>
              setCicdTargetUrl(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <select
            value={cicdProvider}
            onChange={(e) =>
              setCicdProvider(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          >
            <option value="github_actions">
              GitHub Actions
            </option>
            <option value="jenkins">
              Jenkins
            </option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={configureCICD}
            className="h-11 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white flex items-center gap-2"
          >
            <Save className="size-4" />
            Save CI/CD
          </button>

          <button
            onClick={generateCICDTemplate}
            className="h-11 px-6 rounded-xl border border-border flex items-center gap-2"
          >
            <Link2 className="size-4" />
            Generate Pipeline
          </button>
        </div>

        {cicdTemplate?.content && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-medium">
              {cicdTemplate.filename}
            </p>
            <pre className="max-h-96 overflow-auto rounded-xl border border-border bg-background/40 p-4 text-xs">
              {cicdTemplate.content}
            </pre>
          </div>
        )}

      </div>

      {/* GitHub */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center justify-between mb-4">

          <div className="flex items-center gap-3">
            <GitBranch className="size-8 text-violet-500" />

            <div>
              <h2 className="font-semibold">
                GitHub
              </h2>

              <p className="text-sm text-muted-foreground">
                Create issues automatically
              </p>
            </div>
          </div>

          {status?.github_connected ? (
            <span className="flex items-center gap-1 text-green-500">
              <CheckCircle2 className="size-4" />
              Connected
            </span>
          ) : (
            <span className="text-orange-500">
              Not Connected
            </span>
          )}

        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="password"
            placeholder="GitHub Personal Access Token"
            value={githubToken}
            onChange={(e) =>
              setGithubToken(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <input
            placeholder="owner/repository"
            value={githubRepository}
            onChange={(e) =>
              setGithubRepository(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />
        </div>

        <button
          onClick={connectGithub}
          className="mt-4 h-11 px-6 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white flex items-center gap-2"
        >
          <Save className="size-4" />
          Save GitHub
        </button>

      </div>

      {/* Slack */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center justify-between mb-4">

          <div className="flex items-center gap-3">
            <MessageSquare className="size-8 text-blue-500" />

            <div>
              <h2 className="font-semibold">
                Slack
              </h2>

              <p className="text-sm text-muted-foreground">
                Send QA Reports
              </p>
            </div>
          </div>

          {status?.slack_connected ? (
            <span className="flex items-center gap-1 text-green-500">
              <CheckCircle2 className="size-4" />
              Connected
            </span>
          ) : (
            <span className="text-orange-500">
              Not Connected
            </span>
          )}

        </div>

        <input
          placeholder="Slack Webhook URL"
          value={slackWebhook}
          onChange={(e) =>
            setSlackWebhook(
              e.target.value
            )
          }
          className="w-full h-12 rounded-xl border border-border bg-background/30 px-4"
        />

        <button
          onClick={connectSlack}
          className="mt-4 h-11 px-6 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white flex items-center gap-2"
        >
          <Link2 className="size-4" />
          Connect Slack
        </button>

      </div>

      {/* Jira */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center justify-between mb-4">

          <div className="flex items-center gap-3">
            <Bug className="size-8 text-orange-500" />

            <div>
              <h2 className="font-semibold">
                Jira
              </h2>

              <p className="text-sm text-muted-foreground">
                Create bug tickets
              </p>
            </div>
          </div>

          {status?.jira_connected ? (
            <span className="flex items-center gap-1 text-green-500">
              <CheckCircle2 className="size-4" />
              Connected
            </span>
          ) : (
            <span className="text-orange-500">
              Not Connected
            </span>
          )}

        </div>

        <div className="grid md:grid-cols-4 gap-4">

          <input
            placeholder="Jira Email"
            value={jiraEmail}
            onChange={(e) =>
              setJiraEmail(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <input
            placeholder="Jira API Token"
            value={jiraToken}
            onChange={(e) =>
              setJiraToken(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <input
            placeholder="company.atlassian.net"
            value={jiraDomain}
            onChange={(e) =>
              setJiraDomain(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

          <input
            placeholder="Project Key"
            value={jiraProjectKey}
            onChange={(e) =>
              setJiraProjectKey(
                e.target.value
              )
            }
            className="h-12 rounded-xl border border-border bg-background/30 px-4"
          />

        </div>

        <button
          onClick={connectJira}
          className="mt-4 h-11 px-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white flex items-center gap-2"
        >
          <Bug className="size-4" />
          Connect Jira
        </button>

      </div>

    </div>
  );
}
