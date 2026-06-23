"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { AlertRule, AlertHistoryItem } from "@/types/synthetic-monitoring";
import { Bell, CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface AlertRuleEngineProps {
  alertRules: AlertRule[];
  alertHistory: AlertHistoryItem[];
}

const severityConfig = {
  Critical: { bg: "bg-red-500/20", text: "text-red-400", icon: XCircle },
  Warning: { bg: "bg-yellow-500/20", text: "text-yellow-400", icon: AlertTriangle },
  Incident: { bg: "bg-orange-500/20", text: "text-orange-400", icon: Bell },
};

function formatDate(timestamp: string) {
  const d = new Date(timestamp);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AlertRuleEngine({ alertRules: initialRules, alertHistory }: AlertRuleEngineProps) {
  const [rules, setRules] = useState(initialRules);
  const [history, setHistory] = useState(alertHistory);

  const toggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
      )
    );
  };

  const acknowledgeAlert = (alertId: string) => {
    setHistory((prev) =>
      prev.map((alert) =>
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Alert Rules Section */}
      <div className="bg-[#111] border border-white/10 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-cyan-400" />
          <h3 className="text-white font-semibold text-lg">Alert Rules</h3>
        </div>
        <div className="space-y-3">
          {rules.map((rule) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between bg-[#0a0a0a] border border-white/5 rounded-lg p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">{rule.name}</span>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      severityConfig[rule.severity].bg,
                      severityConfig[rule.severity].text
                    )}
                  >
                    {rule.severity}
                  </span>
                </div>
                <div className="text-sm text-gray-400 mt-1">
                  Condition: {rule.condition.replace(/_/g, " ")} {'>'} {rule.threshold}
                  {rule.condition.includes("rate") || rule.condition.includes("availability")
                    ? "%"
                    : rule.condition === "duration_above"
                    ? "s"
                    : ""}
                </div>
                {rule.lastTriggered && (
                  <div className="text-xs text-gray-500 mt-1">
                    Last triggered: {formatDate(rule.lastTriggered)}
                  </div>
                )}
              </div>
              <button
                onClick={() => toggleRule(rule.id)}
                className={cn(
                  "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                  rule.enabled ? "bg-cyan-500" : "bg-gray-700"
                )}
                aria-label={rule.enabled ? "Disable rule" : "Enable rule"}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                    rule.enabled ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Alert History Section */}
      <div className="bg-[#111] border border-white/10 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-cyan-400" />
          <h3 className="text-white font-semibold text-lg">Alert History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-2 text-gray-400 font-medium">Severity</th>
                <th className="text-left py-3 px-2 text-gray-400 font-medium">Rule</th>
                <th className="text-left py-3 px-2 text-gray-400 font-medium">Message</th>
                <th className="text-left py-3 px-2 text-gray-400 font-medium">Timestamp</th>
                <th className="text-right py-3 px-2 text-gray-400 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((alert) => {
                const SevIcon = severityConfig[alert.severity].icon;
                return (
                  <motion.tr
                    key={alert.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-white/5 hover:bg-white/5"
                  >
                    <td className="py-3 px-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
                          severityConfig[alert.severity].bg,
                          severityConfig[alert.severity].text
                        )}
                      >
                        <SevIcon className="w-3 h-3" />
                        {alert.severity}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-white font-medium">{alert.ruleName}</td>
                    <td className="py-3 px-2 text-gray-300 max-w-xs truncate">{alert.message}</td>
                    <td className="py-3 px-2 text-gray-400 whitespace-nowrap">
                      {formatDate(alert.timestamp)}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {alert.acknowledged ? (
                        <span className="inline-flex items-center gap-1 text-xs text-green-400">
                          <CheckCircle className="w-3 h-3" />
                          Acknowledged
                        </span>
                      ) : (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="px-3 py-1 text-xs font-medium rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
                        >
                          Acknowledge
                        </button>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
