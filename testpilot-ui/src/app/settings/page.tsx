"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Brain,
  Globe,
  Zap,
  Shield,
  Accessibility,
  GitBranch,
  Bell,
  FileText,
  Palette,
  Building2,
  Save,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Camera,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BreadcrumbNav } from "@/components/layout/BreadcrumbNav";
import { SettingsCategoryNav } from "@/components/settings/SettingsCategoryNav";
import { Toggle } from "@/components/settings/Toggle";
import { cn } from "@/lib/utils";
import type { SettingCategoryId, SettingsState } from "@/components/settings/types";
import { DEFAULT_SETTINGS } from "@/components/settings/types";

// ─── Icon components for category nav ───────────────────
const CATEGORY_ICONS: Record<SettingCategoryId, React.ReactNode> = {
  "profile": <User className="size-4" />,
  "ai-assistant": <Brain className="size-4" />,
  "website-testing": <Globe className="size-4" />,
  "performance": <Zap className="size-4" />,
  "security": <Shield className="size-4" />,
  "accessibility": <Accessibility className="size-4" />,
  "cicd": <GitBranch className="size-4" />,
  "notifications": <Bell className="size-4" />,
  "reports": <FileText className="size-4" />,
  "appearance": <Palette className="size-4" />,
  "organization": <Building2 className="size-4" />,
};

const CATEGORIES: { id: SettingCategoryId; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "ai-assistant", label: "AI Assistant" },
  { id: "website-testing", label: "Website Testing" },
  { id: "performance", label: "Performance" },
  { id: "security", label: "Security" },
  { id: "accessibility", label: "Accessibility" },
  { id: "cicd", label: "CI/CD" },
  { id: "notifications", label: "Notifications" },
  { id: "reports", label: "Reports" },
  { id: "appearance", label: "Appearance" },
  { id: "organization", label: "Organization" },
];

// ─── Input field sub-components ────────────────────────
function TextInput({
  label,
  description,
  value,
  onChange,
  placeholder,
  type = "text",
  icon,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        {icon && <span className="text-muted-foreground/60">{icon}</span>}
        <label className="text-sm font-medium text-foreground/80">{label}</label>
      </div>
      {description && <p className="text-xs text-muted-foreground/60">{description}</p>}
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-foreground placeholder:text-white/20 focus:outline-none focus:border-primary/40 focus:bg-white/[0.07] transition-all"
        />
      </div>
    </div>
  );
}

function NumberInput({
  label,
  description,
  value,
  onChange,
  min,
  max,
  unit,
}: {
  label: string;
  description?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  unit?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground/80">{label}</label>
        <span className="text-xs text-primary/70 font-mono">{value}{unit}</span>
      </div>
      {description && <p className="text-xs text-muted-foreground/60">{description}</p>}
      <div className="flex items-center gap-3">
        <input
          type="range"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          min={min ?? 0}
          max={max ?? 100}
          className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer bg-white/[0.08] accent-violet-500"
          style={{
            background: `linear-gradient(to right, rgb(139, 92, 246) ${((value - (min ?? 0)) / ((max ?? 100) - (min ?? 0))) * 100}%, rgba(255,255,255,0.08) ${((value - (min ?? 0)) / ((max ?? 100) - (min ?? 0))) * 100}%)`,
          }}
        />
        <span className="w-12 text-right text-sm font-mono text-foreground/70">{value}</span>
      </div>
    </div>
  );
}

function SelectInput({
  label,
  description,
  value,
  onChange,
  options,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground/80">{label}</label>
      {description && <p className="text-xs text-muted-foreground/60">{description}</p>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-foreground focus:outline-none focus:border-primary/40 focus:bg-white/[0.07] transition-all appearance-none cursor-pointer"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.3)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 12px center",
          paddingRight: "36px",
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#0c0e1a]">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SliderInput({
  label,
  description,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = "",
}: {
  label: string;
  description?: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground/80">{label}</label>
        <span className="text-xs font-mono text-foreground/60">{value}{unit}</span>
      </div>
      {description && <p className="text-xs text-muted-foreground/60">{description}</p>}
      <input
        type="range"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/[0.08] accent-violet-500"
        style={{
          background: `linear-gradient(to right, rgb(139, 92, 246) ${pct}%, rgba(255,255,255,0.08) ${pct}%)`,
        }}
      />
    </div>
  );
}

function SectionCard({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "glass rounded-2xl p-6 space-y-6 border border-white/[0.06] hover:border-white/[0.10] transition-all duration-300",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <div className="size-10 rounded-xl bg-gradient-to-br from-primary/20 to-purple-600/20 border border-primary/20 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          {description && <p className="text-sm text-muted-foreground/60 mt-0.5">{description}</p>}
        </div>
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </motion.div>
  );
}

function SettingRow({
  icon,
  label,
  description,
  control,
}: {
  icon?: React.ReactNode;
  label: string;
  description?: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-white/[0.04] last:border-0">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {icon && <span className="size-5 shrink-0 mt-0.5 text-muted-foreground/40">{icon}</span>}
        <div className="min-w-0">
          <span className="text-sm font-medium text-foreground/80 block">{label}</span>
          {description && (
            <span className="text-xs text-muted-foreground/50 block mt-0.5">{description}</span>
          )}
        </div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

// ─── Main Settings Page ────────────────────────────────
export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [activeCategory, setActiveCategory] = useState<SettingCategoryId>("profile");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<{ show: boolean; type: "success" | "error"; message: string }>({ show: false, type: "success", message: "" });

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type, message: "" }), 3000);
  }, []);

  const updateSetting = useCallback(<K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const saveSettings = useCallback(() => {
    showToast("success", "Settings saved successfully");
  }, [showToast]);

  const resetToDefaults = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    showToast("success", "Settings reset to defaults");
  }, [showToast]);

  // ─── Category nav items ──
  const categoryItems = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        id: cat.id,
        label: cat.label,
        icon: CATEGORY_ICONS[cat.id],
      })),
    [],
  );

  // ─── Search filtering ──
  const isSearching = searchQuery.length > 0;
  const query = searchQuery.toLowerCase();

  // ─── Render category content ──
  const renderCategoryContent = () => {
    // If searching, show all matching sections
    if (isSearching) {
      return (
        <div className="space-y-6">
          <div className="mb-4">
            <p className="text-sm text-muted-foreground/60">
              Results for &ldquo;{searchQuery}&rdquo;
            </p>
          </div>
          {CATEGORIES.map((cat) => (
            <div key={cat.id} id={cat.id}>
              {renderCategory(cat.id, true)}
            </div>
          ))}
        </div>
      );
    }

    return renderCategory(activeCategory, false);
  };

  // ─── Render individual category ──
  const renderCategory = (catId: SettingCategoryId, filterMode: boolean) => {
    const s = settings;

    const match = (text: string) => !filterMode || text.toLowerCase().includes(query);

    const sections: React.ReactNode[] = [];

    // ─── PROFILE ──────────────────────────────────────
    if ((catId === "profile" || filterMode) && (filterMode ? match("Profile Name Email Avatar Role Organization Timezone Language Password") : true)) {
      sections.push(
        <SectionCard
          key="profile"
          icon={<User className="size-5 text-violet-400" />}
          title="Profile Settings"
          description="Manage your personal information and account preferences"
        >
          {/* Avatar */}
          <div className="flex items-center gap-4 pb-4 border-b border-white/[0.04]">
            <div className="relative size-16 rounded-full bg-gradient-to-br from-primary/30 to-purple-600/30 border-2 border-primary/20 flex items-center justify-center overflow-hidden group cursor-pointer">
              {s.avatar ? (
                <img src={s.avatar} alt="Avatar" className="size-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-primary">{s.name.charAt(0)}</span>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="size-5 text-white" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{s.name}</p>
              <p className="text-xs text-muted-foreground/60">{s.role}</p>
              <button className="mt-1 text-xs text-primary/70 hover:text-primary transition-colors">Change avatar</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput label="Full Name" value={s.name} onChange={(v) => updateSetting("name", v)} placeholder="Your name" />
            <TextInput label="Email Address" value={s.email} onChange={(v) => updateSetting("email", v)} placeholder="email@example.com" type="email" />
            <TextInput label="Job Role" value={s.role} onChange={(v) => updateSetting("role", v)} placeholder="e.g. QA Engineer" />
            <TextInput label="Organization" value={s.organization} onChange={(v) => updateSetting("organization", v)} placeholder="Company name" />
            <SelectInput
              label="Timezone"
              value={s.timezone}
              onChange={(v) => updateSetting("timezone", v)}
              options={[
                { value: "Asia/Kolkata (UTC +5:30)", label: "Asia/Kolkata (UTC +5:30)" },
                { value: "America/New_York (UTC -5:00)", label: "America/New_York (UTC -5:00)" },
                { value: "Europe/London (UTC +0:00)", label: "Europe/London (UTC +0:00)" },
                { value: "Asia/Tokyo (UTC +9:00)", label: "Asia/Tokyo (UTC +9:00)" },
                { value: "Australia/Sydney (UTC +11:00)", label: "Australia/Sydney (UTC +11:00)" },
                { value: "Pacific/Auckland (UTC +13:00)", label: "Pacific/Auckland (UTC +13:00)" },
              ]}
            />
            <SelectInput
              label="Language"
              value={s.language}
              onChange={(v) => updateSetting("language", v)}
              options={[
                { value: "English (US)", label: "English (US)" },
                { value: "English (UK)", label: "English (UK)" },
                { value: "Spanish", label: "Spanish" },
                { value: "French", label: "French" },
                { value: "German", label: "German" },
                { value: "Japanese", label: "Japanese" },
                { value: "Chinese (Simplified)", label: "Chinese (Simplified)" },
              ]}
            />
          </div>

          {/* Password */}
          <div className="pt-2 border-t border-white/[0.04]">
            <h4 className="text-sm font-semibold text-foreground/70 mb-3">Password Management</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <TextInput label="Current Password" value="" onChange={() => {}} placeholder="Enter current password" type="password" />
              </div>
              <TextInput label="New Password" value="" onChange={() => {}} placeholder="Enter new password" type="password" />
              <TextInput label="Confirm New Password" value="" onChange={() => {}} placeholder="Confirm new password" type="password" />
            </div>
            <button className="mt-3 h-9 px-4 rounded-xl bg-primary/15 text-primary text-sm font-medium hover:bg-primary/25 transition-colors border border-primary/20">
              Update Password
            </button>
          </div>
        </SectionCard>,
      );
    }

    // ─── AI ASSISTANT ─────────────────────────────────
    if ((catId === "ai-assistant" || filterMode) && (filterMode ? match("AI Model Auto Bug Analysis Test Case Release Recommendations Root Cause Response Style Context Memory") : true)) {
      sections.push(
        <SectionCard
          key="ai-assistant"
          icon={<Brain className="size-5 text-pink-400" />}
          title="AI Assistant Settings"
          description="Configure how TestPilot AI analyzes, recommends, and assists your QA workflow"
        >
          <SelectInput
            label="AI Model"
            description="Select the AI model used for analysis and recommendations"
            value={s.aiModel}
            onChange={(v) => updateSetting("aiModel", v)}
            options={[
              { value: "GPT-4 Turbo", label: "GPT-4 Turbo — Fast & Accurate" },
              { value: "GPT-4o", label: "GPT-4o — Multimodal" },
              { value: "Claude 3.5 Sonnet", label: "Claude 3.5 Sonnet — Balanced" },
              { value: "Claude 3 Opus", label: "Claude 3 Opus — Deep Analysis" },
              { value: "Gemini 1.5 Pro", label: "Gemini 1.5 Pro — Large Context" },
            ]}
          />

          <div className="space-y-1">
            <SettingRow
              label="Auto Bug Analysis"
              description="Automatically analyze and classify new bugs when detected"
              control={<Toggle enabled={s.autoBugAnalysis} onChange={(v) => updateSetting("autoBugAnalysis", v)} />}
            />
            <SettingRow
              label="Auto Test Case Generation"
              description="Generate test cases automatically from feature descriptions"
              control={<Toggle enabled={s.autoTestCaseGeneration} onChange={(v) => updateSetting("autoTestCaseGeneration", v)} />}
            />
            <SettingRow
              label="Auto Release Recommendations"
              description="Get automated Go/No-Go recommendations for releases"
              control={<Toggle enabled={s.autoReleaseRecommendations} onChange={(v) => updateSetting("autoReleaseRecommendations", v)} />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectInput
              label="Root Cause Analysis Mode"
              description="Depth of root cause investigation"
              value={s.rootCauseAnalysisMode}
              onChange={(v) => updateSetting("rootCauseAnalysisMode", v)}
              options={[
                { value: "quick", label: "Quick — Surface-level analysis" },
                { value: "standard", label: "Standard — Balanced depth" },
                { value: "deep", label: "Deep — Full stack trace investigation" },
                { value: "comprehensive", label: "Comprehensive — Exhaustive analysis" },
              ]}
            />
            <SelectInput
              label="AI Response Style"
              description="How the AI communicates findings"
              value={s.aiResponseStyle}
              onChange={(v) => updateSetting("aiResponseStyle", v)}
              options={[
                { value: "technical", label: "Technical — Developer-focused" },
                { value: "balanced", label: "Balanced — Mixed audience" },
                { value: "executive", label: "Executive — Business summary" },
                { value: "detailed", label: "Detailed — Full report" },
              ]}
            />
          </div>

          <SettingRow
            label="Context Memory"
            description="Remember past interactions and project history for smarter analysis"
            control={<Toggle enabled={s.contextMemory} onChange={(v) => updateSetting("contextMemory", v)} />}
          />
        </SectionCard>,
      );
    }

    // ─── WEBSITE TESTING ──────────────────────────────
    if ((catId === "website-testing" || filterMode) && (filterMode ? match("Browser Crawl Depth Max Pages Auth Login Credentials Screenshot Timeout Ignore URL") : true)) {
      sections.push(
        <SectionCard
          key="website-testing"
          icon={<Globe className="size-5 text-emerald-400" />}
          title="Website Testing Settings"
          description="Configure how TestPilot AI crawls and tests your web applications"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectInput
              label="Default Browser"
              description="Browser engine used for crawling and testing"
              value={s.defaultBrowser}
              onChange={(v) => updateSetting("defaultBrowser", v)}
              options={[
                { value: "Chrome (Headless)", label: "Chrome (Headless)" },
                { value: "Chrome", label: "Chrome (Visible)" },
                { value: "Firefox (Headless)", label: "Firefox (Headless)" },
                { value: "Firefox", label: "Firefox (Visible)" },
                { value: "Edge (Headless)", label: "Edge (Headless)" },
                { value: "Safari", label: "Safari" },
              ]}
            />
            <NumberInput label="Crawl Depth" value={s.crawlDepth} onChange={(v) => updateSetting("crawlDepth", v)} min={1} max={10} unit=" levels" />
            <NumberInput label="Max Pages to Scan" value={s.maxPages} onChange={(v) => updateSetting("maxPages", v)} min={1} max={500} unit=" pages" />
            <NumberInput label="Scan Timeout (seconds)" value={s.scanTimeout} onChange={(v) => updateSetting("scanTimeout", v)} min={10} max={600} unit="s" />
          </div>

          <div className="space-y-3 border-t border-white/[0.04] pt-4">
            <h4 className="text-sm font-semibold text-foreground/70">Authentication</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput label="Authentication URLs" value={s.authUrls} onChange={(v) => updateSetting("authUrls", v)} placeholder="/login, /auth/signin" description="Comma-separated login page URLs" />
              <TextInput label="Login Credentials (JSON)" value={s.loginCredentials} onChange={(v) => updateSetting("loginCredentials", v)} placeholder='{"username":"admin","password":"..."}' />
            </div>
          </div>

          <div className="space-y-1 border-t border-white/[0.04] pt-4">
            <SettingRow
              label="Screenshot Capture"
              description="Capture screenshots of each page during crawl"
              control={<Toggle enabled={s.screenshotCapture} onChange={(v) => updateSetting("screenshotCapture", v)} />}
            />
          </div>

          <TextInput
            label="Ignore URLs (Patterns)"
            value={s.ignoreUrls}
            onChange={(v) => updateSetting("ignoreUrls", v)}
            placeholder="/logout, /admin, *.pdf"
            description="URL patterns to skip during crawling"
          />
        </SectionCard>,
      );
    }

    // ─── PERFORMANCE ──────────────────────────────────
    if ((catId === "performance" || filterMode) && (filterMode ? match("Concurrent Users Ramp-Up Test Duration CPU Memory Network Simulation") : true)) {
      sections.push(
        <SectionCard
          key="performance"
          icon={<Zap className="size-5 text-yellow-400" />}
          title="Performance Testing Settings"
          description="Configure load testing parameters and performance thresholds"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <NumberInput label="Concurrent Users" value={s.concurrentUsers} onChange={(v) => updateSetting("concurrentUsers", v)} min={1} max={10000} unit="" />
            <NumberInput label="Ramp-Up Time (seconds)" value={s.rampUpTime} onChange={(v) => updateSetting("rampUpTime", v)} min={1} max={600} unit="s" />
            <NumberInput label="Test Duration (seconds)" value={s.testDuration} onChange={(v) => updateSetting("testDuration", v)} min={10} max={3600} unit="s" />
            <SelectInput
              label="Network Simulation"
              value={s.networkSimulation}
              onChange={(v) => updateSetting("networkSimulation", v)}
              options={[
                { value: "No Throttling", label: "No Throttling" },
                { value: "4G (Medium Latency)", label: "4G (Medium Latency)" },
                { value: "3G (High Latency)", label: "3G (High Latency)" },
                { value: "2G (Very High Latency)", label: "2G (Very High Latency)" },
                { value: "Offline", label: "Offline" },
                { value: "Custom", label: "Custom" },
              ]}
            />
          </div>

          <div className="space-y-4 border-t border-white/[0.04] pt-4">
            <h4 className="text-sm font-semibold text-foreground/70">Thresholds</h4>
            <SliderInput label="CPU Threshold" value={s.cpuThreshold} onChange={(v) => updateSetting("cpuThreshold", v)} min={10} max={100} unit="%" description="Alert when CPU usage exceeds this level" />
            <SliderInput label="Memory Threshold" value={s.memoryThreshold} onChange={(v) => updateSetting("memoryThreshold", v)} min={10} max={100} unit="%" description="Alert when memory usage exceeds this level" />
          </div>
        </SectionCard>,
      );
    }

    // ─── SECURITY ─────────────────────────────────────
    if ((catId === "security" || filterMode) && (filterMode ? match("OWASP SQL Injection XSS Header SSL Cookie") : true)) {
      sections.push(
        <SectionCard
          key="security"
          icon={<Shield className="size-5 text-rose-400" />}
          title="Security Settings"
          description="Configure security scanning and vulnerability testing parameters"
        >
          <SelectInput
            label="OWASP Scan Level"
            description="Depth of OWASP Top 10 vulnerability scanning"
            value={s.owaspScanLevel}
            onChange={(v) => updateSetting("owaspScanLevel", v)}
            options={[
              { value: "Minimal", label: "Minimal — Quick surface check" },
              { value: "Standard", label: "Standard — Common vulnerabilities" },
              { value: "Deep", label: "Deep — Thorough analysis" },
              { value: "Comprehensive", label: "Comprehensive — Full OWASP Top 10" },
            ]}
          />

          <div className="space-y-1">
            <SettingRow
              icon={<Shield className="size-4" />}
              label="SQL Injection Testing"
              description="Test for SQL injection vulnerabilities in all forms and inputs"
              control={<Toggle enabled={s.sqlInjectionTesting} onChange={(v) => updateSetting("sqlInjectionTesting", v)} />}
            />
            <SettingRow
              icon={<Shield className="size-4" />}
              label="XSS Testing"
              description="Cross-site scripting vulnerability detection"
              control={<Toggle enabled={s.xssTesting} onChange={(v) => updateSetting("xssTesting", v)} />}
            />
            <SettingRow
              icon={<Shield className="size-4" />}
              label="Header Validation"
              description="Validate security headers (CSP, HSTS, X-Frame-Options)"
              control={<Toggle enabled={s.headerValidation} onChange={(v) => updateSetting("headerValidation", v)} />}
            />
            <SettingRow
              icon={<Shield className="size-4" />}
              label="SSL/TLS Verification"
              description="Verify SSL certificate validity and TLS configuration"
              control={<Toggle enabled={s.sslVerification} onChange={(v) => updateSetting("sslVerification", v)} />}
            />
            <SettingRow
              icon={<Shield className="size-4" />}
              label="Cookie Security Validation"
              description="Check cookie flags (Secure, HttpOnly, SameSite)"
              control={<Toggle enabled={s.cookieSecurityValidation} onChange={(v) => updateSetting("cookieSecurityValidation", v)} />}
            />
          </div>
        </SectionCard>,
      );
    }

    // ─── ACCESSIBILITY ────────────────────────────────
    if ((catId === "accessibility" || filterMode) && (filterMode ? match("WCAG Compliance Keyboard Color Contrast Screen Reader") : true)) {
      sections.push(
        <SectionCard
          key="accessibility"
          icon={<Accessibility className="size-5 text-blue-400" />}
          title="Accessibility Settings"
          description="Configure accessibility testing standards and validation rules"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectInput
              label="WCAG Version"
              description="Web Content Accessibility Guidelines version"
              value={s.wcagVersion}
              onChange={(v) => updateSetting("wcagVersion", v)}
              options={[
                { value: "WCAG 2.0", label: "WCAG 2.0" },
                { value: "WCAG 2.1", label: "WCAG 2.1" },
                { value: "WCAG 2.2", label: "WCAG 2.2" },
                { value: "WCAG 3.0 (Draft)", label: "WCAG 3.0 (Draft)" },
              ]}
            />
            <SelectInput
              label="Compliance Level"
              description="Target accessibility compliance level"
              value={s.complianceLevel}
              onChange={(v) => updateSetting("complianceLevel", v)}
              options={[
                { value: "A", label: "Level A — Minimum" },
                { value: "AA", label: "Level AA — Standard (Recommended)" },
                { value: "AAA", label: "Level AAA — Highest" },
              ]}
            />
          </div>

          <div className="space-y-1">
            <SettingRow
              label="Keyboard Navigation Testing"
              description="Verify all functionality is accessible via keyboard"
              control={<Toggle enabled={s.keyboardNavTesting} onChange={(v) => updateSetting("keyboardNavTesting", v)} />}
            />
            <SettingRow
              label="Color Contrast Validation"
              description="Check text and UI element color contrast ratios"
              control={<Toggle enabled={s.colorContrastValidation} onChange={(v) => updateSetting("colorContrastValidation", v)} />}
            />
            <SettingRow
              label="Screen Reader Checks"
              description="Validate ARIA labels and screen reader compatibility"
              control={<Toggle enabled={s.screenReaderChecks} onChange={(v) => updateSetting("screenReaderChecks", v)} />}
            />
          </div>
        </SectionCard>,
      );
    }

    // ─── CI/CD ────────────────────────────────────────
    if ((catId === "cicd" || filterMode) && (filterMode ? match("GitHub GitLab Jenkins Azure DevOps Auto Trigger PR Validation") : true)) {
      sections.push(
        <SectionCard
          key="cicd"
          icon={<GitBranch className="size-5 text-orange-400" />}
          title="CI/CD Integration Settings"
          description="Connect TestPilot AI with your CI/CD pipeline and automate quality gates"
        >
          <div className="space-y-1">
            <SettingRow
              label="GitHub Integration"
              description="Connect to GitHub repositories for PR checks and commit status"
              control={<Toggle enabled={s.githubIntegration} onChange={(v) => updateSetting("githubIntegration", v)} />}
            />
            <SettingRow
              label="GitLab Integration"
              description="Connect to GitLab for MR validation and pipeline integration"
              control={<Toggle enabled={s.gitlabIntegration} onChange={(v) => updateSetting("gitlabIntegration", v)} />}
            />
            <SettingRow
              label="Jenkins Integration"
              description="Trigger Jenkins jobs and report results back"
              control={<Toggle enabled={s.jenkinsIntegration} onChange={(v) => updateSetting("jenkinsIntegration", v)} />}
            />
            <SettingRow
              label="Azure DevOps Integration"
              description="Connect Azure DevOps pipelines for automated testing"
              control={<Toggle enabled={s.azureDevOpsIntegration} onChange={(v) => updateSetting("azureDevOpsIntegration", v)} />}
            />
          </div>

          <div className="border-t border-white/[0.04] pt-4 space-y-1">
            <SettingRow
              label="Auto Trigger Tests"
              description="Automatically start test suites on new commits or PRs"
              control={<Toggle enabled={s.autoTriggerTests} onChange={(v) => updateSetting("autoTriggerTests", v)} />}
            />
            <SettingRow
              label="Pull Request Validation"
              description="Block PRs that fail critical quality checks"
              control={<Toggle enabled={s.prValidation} onChange={(v) => updateSetting("prValidation", v)} />}
            />
          </div>
        </SectionCard>,
      );
    }

    // ─── NOTIFICATIONS ────────────────────────────────
    if ((catId === "notifications" || filterMode) && (filterMode ? match("Email Slack Teams Critical Weekly Release") : true)) {
      sections.push(
        <SectionCard
          key="notifications"
          icon={<Bell className="size-5 text-amber-400" />}
          title="Notification Settings"
          description="Configure how and when TestPilot AI sends alerts and reports"
        >
          <div className="space-y-1">
            <SettingRow
              icon={<Bell className="size-4" />}
              label="Email Alerts"
              description="Receive critical alerts and reports via email"
              control={<Toggle enabled={s.emailAlerts} onChange={(v) => updateSetting("emailAlerts", v)} />}
            />
            <SettingRow
              icon={<Bell className="size-4" />}
              label="Slack Alerts"
              description="Send notifications to your Slack workspace"
              control={<Toggle enabled={s.slackAlerts} onChange={(v) => updateSetting("slackAlerts", v)} />}
            />
            <SettingRow
              icon={<Bell className="size-4" />}
              label="Microsoft Teams Alerts"
              description="Send notifications to your Teams channels"
              control={<Toggle enabled={s.teamsAlerts} onChange={(v) => updateSetting("teamsAlerts", v)} />}
            />
          </div>

          <div className="border-t border-white/[0.04] pt-4 space-y-1">
            <SettingRow
              label="Critical Issue Notifications"
              description="Immediate alerts for P0 and P1 issues"
              control={<Toggle enabled={s.criticalIssueNotifications} onChange={(v) => updateSetting("criticalIssueNotifications", v)} />}
            />
            <SettingRow
              label="Weekly Reports"
              description="Receive weekly QA summary reports"
              control={<Toggle enabled={s.weeklyReports} onChange={(v) => updateSetting("weeklyReports", v)} />}
            />
            <SettingRow
              label="Release Notifications"
              description="Get notified when releases are ready for deployment"
              control={<Toggle enabled={s.releaseNotifications} onChange={(v) => updateSetting("releaseNotifications", v)} />}
            />
          </div>
        </SectionCard>,
      );
    }

    // ─── REPORTS ──────────────────────────────────────
    if ((catId === "reports" || filterMode) && (filterMode ? match("PDF Excel CSV Screenshots Logs Executive AI Insights") : true)) {
      sections.push(
        <SectionCard
          key="reports"
          icon={<FileText className="size-5 text-cyan-400" />}
          title="Report Settings"
          description="Configure report export formats and included content"
        >
          <div className="space-y-1">
            <SettingRow label="PDF Export" description="Export reports in PDF format" control={<Toggle enabled={s.pdfExport} onChange={(v) => updateSetting("pdfExport", v)} />} />
            <SettingRow label="Excel Export" description="Export data tables in Excel (.xlsx) format" control={<Toggle enabled={s.excelExport} onChange={(v) => updateSetting("excelExport", v)} />} />
            <SettingRow label="CSV Export" description="Export raw data in CSV format" control={<Toggle enabled={s.csvExport} onChange={(v) => updateSetting("csvExport", v)} />} />
          </div>

          <div className="border-t border-white/[0.04] pt-4 space-y-1">
            <SettingRow label="Include Screenshots" description="Attach screenshots to exported reports" control={<Toggle enabled={s.includeScreenshots} onChange={(v) => updateSetting("includeScreenshots", v)} />} />
            <SettingRow label="Include Logs" description="Include detailed execution logs in reports" control={<Toggle enabled={s.includeLogs} onChange={(v) => updateSetting("includeLogs", v)} />} />
            <SettingRow label="Executive Summary" description="Include high-level executive summary page" control={<Toggle enabled={s.executiveSummary} onChange={(v) => updateSetting("executiveSummary", v)} />} />
            <SettingRow label="AI Insights" description="Include AI-generated insights and recommendations" control={<Toggle enabled={s.aiInsights} onChange={(v) => updateSetting("aiInsights", v)} />} />
          </div>
        </SectionCard>,
      );
    }

    // ─── APPEARANCE ───────────────────────────────────
    if ((catId === "appearance" || filterMode) && (filterMode ? match("Dark Light Accent Color Compact Sidebar") : true)) {
      sections.push(
        <SectionCard
          key="appearance"
          icon={<Palette className="size-5 text-purple-400" />}
          title="Appearance Settings"
          description="Customize the look and feel of TestPilot AI"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Theme</label>
              <div className="flex gap-3">
                <button
                  onClick={() => updateSetting("theme", "dark")}
                  className={cn(
                    "flex-1 h-20 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1",
                    s.theme === "dark"
                      ? "border-primary bg-primary/10"
                      : "border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.05]",
                  )}
                >
                  <div className="size-6 rounded-full bg-[#0c0e1a] border border-white/10" />
                  <span className="text-xs font-medium text-foreground/60">Dark</span>
                </button>
                <button
                  onClick={() => updateSetting("theme", "light")}
                  className={cn(
                    "flex-1 h-20 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1",
                    s.theme === "light"
                      ? "border-primary bg-primary/10"
                      : "border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.05]",
                  )}
                >
                  <div className="size-6 rounded-full bg-white border border-black/10" />
                  <span className="text-xs font-medium text-foreground/60">Light</span>
                </button>
              </div>
            </div>

            <SelectInput
              label="Accent Color"
              description="Primary accent color for the UI"
              value={s.accentColor}
              onChange={(v) => updateSetting("accentColor", v)}
              options={[
                { value: "purple", label: "Purple" },
                { value: "indigo", label: "Indigo" },
                { value: "emerald", label: "Emerald" },
                { value: "blue", label: "Blue" },
                { value: "rose", label: "Rose" },
                { value: "amber", label: "Amber" },
              ]}
            />
          </div>

          <div className="space-y-1">
            <SettingRow label="Compact Mode" description="Reduce spacing for higher density information display" control={<Toggle enabled={s.compactMode} onChange={(v) => updateSetting("compactMode", v)} />} />
            <SettingRow label="Sidebar Auto Collapse" description="Automatically collapse sidebar when not in use" control={<Toggle enabled={s.sidebarAutoCollapse} onChange={(v) => updateSetting("sidebarAutoCollapse", v)} />} />
          </div>
        </SectionCard>,
      );
    }

    // ─── ORGANIZATION ─────────────────────────────────
    if ((catId === "organization" || filterMode) && (filterMode ? match("Team Roles Permissions Invite Members Access Control Audit Logs") : true)) {
      sections.push(
        <SectionCard
          key="organization"
          icon={<Building2 className="size-5 text-indigo-400" />}
          title="Organization Settings"
          description="Manage your organization, teams, and access controls"
        >
          <div className="space-y-1">
            <SettingRow label="Team Management" description="Create and manage teams within your organization" control={<Toggle enabled={s.teamManagement} onChange={(v) => updateSetting("teamManagement", v)} />} />
            <SettingRow label="Roles & Permissions" description="Define custom roles and granular permission sets" control={<Toggle enabled={s.rolesPermissions} onChange={(v) => updateSetting("rolesPermissions", v)} />} />
            <SettingRow label="Invite Members" description="Allow team members to invite new users" control={<Toggle enabled={s.inviteMembers} onChange={(v) => updateSetting("inviteMembers", v)} />} />
            <SettingRow label="Access Control" description="Enable SSO, SAML, and directory sync" control={<Toggle enabled={s.accessControl} onChange={(v) => updateSetting("accessControl", v)} />} />
            <SettingRow label="Audit Logs" description="Track all configuration and access changes" control={<Toggle enabled={s.auditLogs} onChange={(v) => updateSetting("auditLogs", v)} />} />
          </div>

          <div className="border-t border-white/[0.04] pt-4 flex gap-3">
            <button className="h-10 px-5 rounded-xl bg-primary/15 text-primary text-sm font-medium hover:bg-primary/25 transition-colors border border-primary/20">
              Manage Teams
            </button>
            <button className="h-10 px-5 rounded-xl bg-primary/15 text-primary text-sm font-medium hover:bg-primary/25 transition-colors border border-primary/20">
              View Audit Log
            </button>
          </div>
        </SectionCard>,
      );
    }

    // If filtering and nothing matched for this category, return null
    if (filterMode && sections.length === 0) return null;

    return <>{sections}</>;
  };

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col">
        {/* Breadcrumbs */}
        <BreadcrumbNav items={[{ label: "Settings" }]} showHome />

        {/* Header */}
        <div className="flex items-center justify-between mt-2 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Settings</h1>
            <p className="text-muted-foreground/60 mt-1 text-sm">
              Manage your TestPilot AI workspace configuration
            </p>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={resetToDefaults}
              className="h-10 px-4 rounded-xl border border-white/[0.10] text-sm font-medium text-foreground/60 hover:text-foreground hover:bg-white/[0.05] transition-all flex items-center gap-2"
            >
              <RotateCcw className="size-4" />
              Reset
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={saveSettings}
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-semibold shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all flex items-center gap-2"
            >
              <Save className="size-4" />
              Save Changes
            </motion.button>
          </div>
        </div>

        {/* Main layout: sidebar nav + content */}
        <div className="flex-1 flex gap-6 min-h-0">
          {/* Category sidebar */}
          <div className="w-60 shrink-0 hidden lg:block">
            <div className="glass rounded-2xl border border-white/[0.06] overflow-hidden h-full">
              <SettingsCategoryNav
                categories={categoryItems}
                activeId={activeCategory}
                onSelect={setActiveCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            </div>
          </div>

          {/* Mobile category selector */}
          <div className="lg:hidden w-full mb-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all whitespace-nowrap",
                    activeCategory === cat.id
                      ? "bg-primary/15 text-primary border-primary/20"
                      : "bg-white/[0.03] text-foreground/50 border-white/[0.06] hover:bg-white/[0.06]",
                  )}
                >
                  {CATEGORY_ICONS[cat.id]}
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content area */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-6 pb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={isSearching ? "search" : activeCategory}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {renderCategoryContent()}

                {/* Bottom action bar */}
                <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
                  <p className="text-xs text-muted-foreground/40">
                    Changes are applied after clicking Save Changes
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={resetToDefaults}
                      className="h-9 px-4 rounded-xl border border-white/[0.10] text-xs font-medium text-foreground/50 hover:text-foreground hover:bg-white/[0.05] transition-all flex items-center gap-2"
                    >
                      <RotateCcw className="size-3.5" />
                      Reset to Default
                    </button>
                    <button
                      onClick={saveSettings}
                      className="h-9 px-5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-xs font-semibold shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all flex items-center gap-2"
                    >
                      <Save className="size-3.5" />
                      Save Changes
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Toast notification */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 40, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={cn(
              "fixed bottom-8 left-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl border",
              toast.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : "bg-red-500/10 border-red-500/20 text-red-400",
            )}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="size-5" />
            ) : (
              <XCircle className="size-5" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
