"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Timer,
  Bot,
  Globe,
  Smartphone,
  Shield,
  Zap,
  Layout,
  Terminal,
  Database,
  Cloud,
  Cpu,
} from "lucide-react";

interface TestResult {
  id: string;
  name: string;
  status: "passed" | "failed" | "flaky" | "running";
  duration: string;
  browser: string;
  timestamp: string;
}

const testResults: TestResult[] = [
  { id: "1", name: "Checkout flow · Stripe payment", status: "passed", duration: "2.3s", browser: "Chromium", timestamp: "just now" },
  { id: "2", name: "Auth · OTP verification", status: "passed", duration: "1.8s", browser: "Firefox", timestamp: "12s ago" },
  { id: "3", name: "API · /v2/users endpoint", status: "passed", duration: "0.9s", browser: "WebKit", timestamp: "24s ago" },
  { id: "4", name: "Dashboard · Chart rendering", status: "flaky", duration: "3.1s", browser: "Chromium", timestamp: "31s ago" },
  { id: "5", name: "Mobile · Payment sheet", status: "passed", duration: "4.2s", browser: "iOS 17", timestamp: "45s ago" },
  { id: "6", name: "Cross-browser · Signup form", status: "passed", duration: "2.7s", browser: "Safari", timestamp: "1m ago" },
  { id: "7", name: "Regression · Search results", status: "failed", duration: "5.4s", browser: "Edge", timestamp: "1m ago" },
  { id: "8", name: "Performance · Page load", status: "passed", duration: "1.2s", browser: "Chromium", timestamp: "1m ago" },
  { id: "9", name: "Accessibility · WCAG scan", status: "passed", duration: "6.0s", browser: "All", timestamp: "2m ago" },
  { id: "10", name: "Security · XSS injection", status: "passed", duration: "3.8s", browser: "Firefox", timestamp: "2m ago" },
  { id: "11", name: "E2E · User onboarding", status: "passed", duration: "8.2s", browser: "Chromium", timestamp: "3m ago" },
  { id: "12", name: "API · Rate limiting", status: "passed", duration: "1.5s", browser: "WebKit", timestamp: "3m ago" },
  { id: "13", name: "Mobile · Push notification", status: "flaky", duration: "4.9s", browser: "Android 14", timestamp: "4m ago" },
  { id: "14", name: "Visual · Homepage regress", status: "passed", duration: "2.1s", browser: "Chromium", timestamp: "4m ago" },
  { id: "15", name: "Integration · Stripe webhook", status: "passed", duration: "1.6s", browser: "--", timestamp: "5m ago" },
  { id: "16", name: "Database · Migration test", status: "passed", duration: "11.3s", browser: "--", timestamp: "6m ago" },
  { id: "17", name: "Auth · SSO SAML", status: "failed", duration: "7.2s", browser: "Firefox", timestamp: "6m ago" },
  { id: "18", name: "UI · Dark mode toggle", status: "passed", duration: "1.9s", browser: "WebKit", timestamp: "7m ago" },
];

const integrations = [
  { name: "React", icon: Layout, color: "text-cyan-300" },
  { name: "Next.js", icon: Zap, color: "text-white" },
  { name: "Node.js", icon: Terminal, color: "text-green-400" },
  { name: "Python", icon: Terminal, color: "text-yellow-300" },
  { name: "Docker", icon: Cloud, color: "text-blue-400" },
  { name: "AWS", icon: Cloud, color: "text-orange-300" },
  { name: "PostgreSQL", icon: Database, color: "text-blue-300" },
  { name: "GraphQL", icon: Cpu, color: "text-pink-300" },
  { name: "Redis", icon: Database, color: "text-red-300" },
  { name: "Kubernetes", icon: Cloud, color: "text-blue-400" },
  { name: "TypeScript", icon: Terminal, color: "text-blue-400" },
  { name: "GitHub", icon: Globe, color: "text-white" },
  { name: "Stripe", icon: Zap, color: "text-purple-300" },
  { name: "Firebase", icon: Database, color: "text-yellow-300" },
  { name: "React", icon: Layout, color: "text-cyan-300" },
  { name: "Next.js", icon: Zap, color: "text-white" },
  { name: "Node.js", icon: Terminal, color: "text-green-400" },
  { name: "Python", icon: Terminal, color: "text-yellow-300" },
  { name: "Docker", icon: Cloud, color: "text-blue-400" },
  { name: "AWS", icon: Cloud, color: "text-orange-300" },
];

const statusConfig = {
  passed: { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", label: "Passed" },
  failed: { icon: XCircle, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", label: "Failed" },
  flaky: { icon: AlertCircle, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", label: "Flaky" },
  running: { icon: Timer, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", label: "Running" },
};

function TestResultCard({ result }: { result: TestResult }) {
  const status = statusConfig[result.status];
  const Icon = status.icon;

  return (
    <div
      className="flex items-center gap-3 rounded-xl border px-4 py-2.5 shrink-0 whitespace-nowrap backdrop-blur-sm transition-colors cursor-default select-none"
      style={{ borderColor: "var(--color-border)" }}
    >
      <div className={`size-7 rounded-lg ${status.bg} flex items-center justify-center`}>
        <Icon className={`size-3.5 ${status.color}`} />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-medium leading-tight text-foreground/90">{result.name}</span>
        <span className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
          <span className={`text-[10px] font-medium ${status.color}`}>{status.label}</span>
          <span>·</span>
          <span>{result.duration}</span>
          <span>·</span>
          <span>{result.browser}</span>
        </span>
      </div>
    </div>
  );
}

function IntegrationBadge({ name, icon: Icon, color }: { name: string; icon: any; color: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/8 bg-white/[0.03] backdrop-blur-sm shrink-0 select-none">
      <Icon className={`size-4 ${color}`} />
      <span className="text-sm font-medium text-muted-foreground">{name}</span>
    </div>
  );
}

export function Marquee() {
  return (
    <section className="relative py-12 md:py-16 overflow-hidden border-y border-white/5">
      {/* Subtle bg glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5" />

      <div className="relative">
        {/* Section label */}
        <div className="container mx-auto px-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3"
          >
            <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">
              Live test activity · {testResults.length} results today
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
          </motion.div>
        </div>

        {/* Row 1: Test results → scrolling left */}
        <div className="relative mb-4">
          {/* Fade edges */}
          <div className="absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

          <div className="flex overflow-hidden mask-fade-edges">
            <div className="flex gap-3 animate-marquee-left pr-3">
              {[...testResults, ...testResults].map((result, i) => (
                <TestResultCard key={`${result.id}-${i}`} result={result} />
              ))}
            </div>
            <div className="flex gap-3 animate-marquee-left pr-3" aria-hidden="true">
              {[...testResults, ...testResults].map((result, i) => (
                <TestResultCard key={`clone-${result.id}-${i}`} result={result} />
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Integrations → scrolling right */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

          <div className="flex overflow-hidden">
            <div className="flex gap-3 animate-marquee-right pr-3">
              {[...integrations, ...integrations].map((item, i) => (
                <IntegrationBadge key={`${item.name}-${i}`} {...item} />
              ))}
            </div>
            <div className="flex gap-3 animate-marquee-right pr-3" aria-hidden="true">
              {[...integrations, ...integrations].map((item, i) => (
                <IntegrationBadge key={`clone-${item.name}-${i}`} {...item} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
