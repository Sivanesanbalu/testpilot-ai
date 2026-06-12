"use client";

import { useEffect, useState } from "react";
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

export default function IntegrationsPage() {
  const [githubToken, setGithubToken] =
    useState("");

  const [slackWebhook, setSlackWebhook] =
    useState("");

  const [jiraEmail, setJiraEmail] =
    useState("");

  const [jiraToken, setJiraToken] =
    useState("");

  const [jiraDomain, setJiraDomain] =
    useState("");

  const [status, setStatus] =
    useState<any>(null);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const { data } =
        await dashboardApi.integrationStatus(
          USER_ID
        );

      setStatus(data);
    } catch (error) {
      console.error(error);
    }
  };

  const connectGithub = async () => {
    try {
      await dashboardApi.connectGithub(
        USER_ID,
        githubToken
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
        jiraDomain
      );

      alert("Jira Connected");

      loadStatus();
    } catch {
      alert("Unable to connect Jira");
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

        <input
          type="password"
          placeholder="GitHub Personal Access Token"
          value={githubToken}
          onChange={(e) =>
            setGithubToken(
              e.target.value
            )
          }
          className="w-full h-12 rounded-xl border border-border bg-background/30 px-4"
        />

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

        <div className="grid md:grid-cols-3 gap-4">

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