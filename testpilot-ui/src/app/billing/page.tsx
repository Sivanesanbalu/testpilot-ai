"use client";

import {
  useState,
  useEffect,
} from "react";

import {
  User,
  Bell,
  Shield,
  Brain,
  Moon,
  Save,
  Trash2,
} from "lucide-react";

import { dashboardApi } from "@/lib/api";

export default function SettingsPage() {

  const USER_ID = "sivanesan";

  const [settings, setSettings] = useState({
    name: "Sivanesan B",
    email: "apsiva69@gmail.com",
    company: "TestPilot AI",

    aiAutoFix: true,
    aiBugDetection: true,
    autoGenerateTests: true,

    emailNotifications: true,
    slackNotifications: false,
    qaCompletionAlerts: true,

    darkMode: true,
    autoSaveReports: true,
  });

  const loadSettings = async () => {
    try {

      const { data } =
        await dashboardApi.getSettings(
          USER_ID
        );

      setSettings(data);

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleToggle = (
    key: keyof typeof settings
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const saveSettings = async () => {
    try {

      await dashboardApi.saveSettings(
        USER_ID,
        settings
      );

      alert(
        "Settings Saved Successfully 🚀"
      );

    } catch (err) {

      console.error(err);

      alert(
        "Unable to save settings"
      );
    }
  };

  const resetReports = () => {

    const ok = confirm(
      "Reset all reports?"
    );

    if (!ok) return;

    alert(
      "Reports Reset Successfully"
    );
  };

  return (
    <div className="space-y-8">

      <div>
        <h1 className="text-4xl font-bold">
          Settings
        </h1>

        <p className="text-muted-foreground mt-2">
          Manage your TestPilot AI preferences
        </p>
      </div>

      {/* Profile */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <User className="size-6 text-violet-500" />

          <h2 className="text-xl font-semibold">
            Profile Settings
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">

          <input
            value={settings.name}
            onChange={(e) =>
              setSettings({
                ...settings,
                name: e.target.value,
              })
            }
            placeholder="Name"
            className="h-12 rounded-xl border border-border bg-input/30 px-4"
          />

          <input
            value={settings.email}
            onChange={(e) =>
              setSettings({
                ...settings,
                email: e.target.value,
              })
            }
            placeholder="Email"
            className="h-12 rounded-xl border border-border bg-input/30 px-4"
          />

          <input
            value={settings.company}
            onChange={(e) =>
              setSettings({
                ...settings,
                company: e.target.value,
              })
            }
            placeholder="Company"
            className="h-12 rounded-xl border border-border bg-input/30 px-4"
          />

        </div>

      </div>

      {/* AI Settings */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <Brain className="size-6 text-pink-500" />

          <h2 className="text-xl font-semibold">
            AI Settings
          </h2>
        </div>

        <div className="space-y-4">

          <SettingRow
            title="AI Auto Fix Suggestions"
            enabled={settings.aiAutoFix}
            onClick={() =>
              handleToggle("aiAutoFix")
            }
          />

          <SettingRow
            title="AI Bug Detection"
            enabled={settings.aiBugDetection}
            onClick={() =>
              handleToggle(
                "aiBugDetection"
              )
            }
          />

          <SettingRow
            title="Auto Generate Tests"
            enabled={
              settings.autoGenerateTests
            }
            onClick={() =>
              handleToggle(
                "autoGenerateTests"
              )
            }
          />

        </div>

      </div>

      {/* Notifications */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <Bell className="size-6 text-blue-500" />

          <h2 className="text-xl font-semibold">
            Notifications
          </h2>
        </div>

        <div className="space-y-4">

          <SettingRow
            title="Email Notifications"
            enabled={
              settings.emailNotifications
            }
            onClick={() =>
              handleToggle(
                "emailNotifications"
              )
            }
          />

          <SettingRow
            title="Slack Notifications"
            enabled={
              settings.slackNotifications
            }
            onClick={() =>
              handleToggle(
                "slackNotifications"
              )
            }
          />

          <SettingRow
            title="QA Completion Alerts"
            enabled={
              settings.qaCompletionAlerts
            }
            onClick={() =>
              handleToggle(
                "qaCompletionAlerts"
              )
            }
          />

        </div>

      </div>

            {/* System */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <Moon className="size-6 text-yellow-500" />

          <h2 className="text-xl font-semibold">
            System Settings
          </h2>
        </div>

        <div className="space-y-4">

          <SettingRow
            title="Dark Mode"
            enabled={settings.darkMode}
            onClick={() =>
              handleToggle("darkMode")
            }
          />

          <SettingRow
            title="Auto Save Reports"
            enabled={
              settings.autoSaveReports
            }
            onClick={() =>
              handleToggle(
                "autoSaveReports"
              )
            }
          />

        </div>

      </div>

      {/* Security */}

      <div className="glass rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <Shield className="size-6 text-green-500" />

          <h2 className="text-xl font-semibold">
            Security
          </h2>
        </div>

        <button
          className="h-12 px-5 rounded-xl bg-green-600 hover:bg-green-700 text-white transition"
        >
          Generate API Key
        </button>

      </div>

      {/* Danger Zone */}

      <div className="glass rounded-2xl p-6 border border-red-500/30">

        <div className="flex items-center gap-3 mb-6">
          <Trash2 className="size-6 text-red-500" />

          <h2 className="text-xl font-semibold text-red-500">
            Danger Zone
          </h2>
        </div>

        <button
          onClick={resetReports}
          className="h-12 px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white transition"
        >
          Reset All Reports
        </button>

      </div>

      {/* Save */}

      <button
        onClick={saveSettings}
        className="h-12 px-6 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white flex items-center gap-2"
      >
        <Save className="size-4" />
        Save Settings
      </button>

    </div>
  );
}

function SettingRow({
  title,
  enabled,
  onClick,
}: {
  title: string;
  enabled: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center justify-between border border-border rounded-xl p-4">

      <span className="font-medium">
        {title}
      </span>

      <button
        onClick={onClick}
        className={`w-14 h-8 rounded-full transition ${
          enabled
            ? "bg-green-500"
            : "bg-gray-500"
        }`}
      >
        <div
          className={`h-6 w-6 bg-white rounded-full transition m-1 ${
            enabled
              ? "translate-x-6"
              : ""
          }`}
        />
      </button>

    </div>
  );
}