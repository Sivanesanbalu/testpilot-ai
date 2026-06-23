"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  X,
  Loader2,
  Bot,
  Sparkles,
  Shield,
  Zap,
  Eye,
  Smartphone,
  Globe,
  Bug,
  ClipboardList,
  Code,
  Rocket,
  Trash2,
  ChevronDown,
  Search,
  CheckCircle2,
  FileText,
  MessageSquare,
  Activity,
  Wrench,
  Terminal,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import { useAIAgent, type StructuredResponse } from "./AIAgentProvider";
import { AIBotCharacter } from "./AIBotCharacter";
import { useBotAnimation } from "./useBotAnimation";

// ─── Quick Actions ───────────────────────────────────────
interface QuickAction {
  icon: React.ReactNode;
  label: string;
  prompt: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { icon: <Activity className="size-4" />, label: "Run Full QA Audit", prompt: "Run a comprehensive QA audit on the current website. Check performance, accessibility, security, SEO, and best practices." },
  { icon: <Shield className="size-4" />, label: "Security Scan", prompt: "Perform a thorough security vulnerability scan. Check for XSS, CSRF, SQL injection, insecure headers, and authentication issues." },
  { icon: <Zap className="size-4" />, label: "Performance Audit", prompt: "Run a detailed performance audit. Analyze load times, Core Web Vitals, Lighthouse scores, and provide optimization recommendations." },
  { icon: <Eye className="size-4" />, label: "Accessibility Audit", prompt: "Run a complete WCAG accessibility audit. Check contrast ratios, ARIA attributes, keyboard navigation, screen reader support." },
  { icon: <Smartphone className="size-4" />, label: "Mobile Testing", prompt: "Test mobile responsiveness and mobile-specific issues. Check viewport, touch targets, font sizes, and mobile UX patterns." },
  { icon: <Globe className="size-4" />, label: "Cross Browser Testing", prompt: "Test cross-browser compatibility. Check rendering, functionality, and layout consistency across Chrome, Firefox, Safari, and Edge." },
  { icon: <Bug className="size-4" />, label: "Bug Investigation", prompt: "Investigate and identify bugs on the current website. Create structured bug reports with severity levels and reproduction steps." },
  { icon: <ClipboardList className="size-4" />, label: "Generate Test Cases", prompt: "Generate comprehensive test cases for the website. Include positive, negative, edge cases, and boundary conditions." },
  { icon: <Terminal className="size-4" />, label: "Create Automation Scripts", prompt: "Create automated test scripts using Playwright for the key user flows on this website." },
  { icon: <Rocket className="size-4" />, label: "Release Readiness Report", prompt: "Generate a release readiness assessment. Evaluate if the website is production-ready based on all QA metrics." },
];

// ─── Suggested Prompts ───────────────────────────────────
const SUGGESTED_PROMPTS = [
  "Analyze this website",
  "Find critical issues",
  "Generate Playwright tests",
  "Check security vulnerabilities",
  "Explain failed tests",
  "Create regression suite",
  "Generate test report",
  "Is this website production ready?",
];

// ─── Risk Badge ──────────────────────────────────────────
function RiskBadge({ level }: { level: StructuredResponse["riskLevel"] }) {
  const config = {
    critical: { bg: "bg-red-500/15", text: "text-red-400", border: "border-red-500/20", label: "CRITICAL" },
    high: { bg: "bg-orange-500/15", text: "text-orange-400", border: "border-orange-500/20", label: "HIGH" },
    medium: { bg: "bg-amber-500/15", text: "text-amber-400", border: "border-amber-500/20", label: "MEDIUM" },
    low: { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/20", label: "LOW" },
  };

  if (!level) return null;
  const c = config[level];

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${c.bg} ${c.text} ${c.border} border`}>
      <AlertTriangle className="size-3" />
      {c.label}
    </span>
  );
}

// ─── Typing Indicator ────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-1">
      <span className="size-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "0ms" }} />
      <span className="size-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "150ms" }} />
      <span className="size-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "300ms" }} />
    </div>
  );
}

// ─── Structured Response Renderer ────────────────────────
function StructuredSection({ response }: { response: StructuredResponse }) {
  return (
    <div className="space-y-3">
      {/* Risk Level + Summary */}
      <div className="flex items-start gap-3">
        <RiskBadge level={response.riskLevel} />
        <p className="text-sm text-white/70 leading-relaxed">{response.summary}</p>
      </div>

      {/* Affected Components */}
      {response.affectedComponents && response.affectedComponents.length > 0 && (
        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Affected Components</h4>
          <div className="flex flex-wrap gap-1.5">
            {response.affectedComponents.map((comp, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-red-500/10 border border-red-500/15 text-[11px] text-red-300 font-medium">
                {comp}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Fix */}
      {response.recommendedFix && (
        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Recommended Fix</h4>
          <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
            <p className="text-sm text-emerald-300/80 leading-relaxed">{response.recommendedFix}</p>
          </div>
        </div>
      )}

      {/* Test Cases */}
      {response.testCases && response.testCases.length > 0 && (
        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Test Cases</h4>
          <div className="space-y-1">
            {response.testCases.map((tc, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-white/60">
                <ChevronRight className="size-3 mt-0.5 text-emerald-400 shrink-0" />
                <span>{tc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Automation Suggestions */}
      {response.automationSuggestions && response.automationSuggestions.length > 0 && (
        <div className="space-y-1">
          <h4 className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Automation</h4>
          <div className="space-y-1">
            {response.automationSuggestions.map((as, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-white/60">
                <Code className="size-3 mt-0.5 text-emerald-400 shrink-0" />
                <span>{as}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Full Markdown Message Renderer ──────────────────────
function formatAgentResponse(content: string, structured?: StructuredResponse): React.ReactNode {
  // If we have a structured response, render it in the QA Engineer format
  if (structured) {
    return <StructuredSection response={structured} />;
  }

  // Fallback: parse markdown
  const sections: React.ReactNode[] = [];
  const lines = content.split("\n");
  let inCodeBlock = false;
  let codeContent = "";
  let currentSection: React.ReactNode[] = [];

  const flushSection = () => {
    if (currentSection.length > 0) {
      sections.push(
        <div key={sections.length} className="space-y-1">
          {currentSection}
        </div>
      );
      currentSection = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        flushSection();
        sections.push(
          <pre
            key={sections.length}
            className="my-2 p-3 rounded-lg bg-black/40 border border-emerald-500/10 text-xs font-mono overflow-x-auto text-emerald-300"
          >
            <code>{codeContent}</code>
          </pre>
        );
        codeContent = "";
        inCodeBlock = false;
      } else {
        flushSection();
        inCodeBlock = true;
        codeContent = "";
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent += (codeContent ? "\n" : "") + line;
      continue;
    }

    const processedLine = line
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-emerald-300 font-semibold">$1</strong>')
      .replace(/__(.*?)__/g, '<strong class="text-emerald-300 font-semibold">$1</strong>');

    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      const text = line.trim().slice(2);
      currentSection.push(
        <div key={`${i}-bullet`} className="flex items-start gap-2 text-sm">
          <span className="text-emerald-400 mt-1 shrink-0">•</span>
          <span dangerouslySetInnerHTML={{ __html: text }} />
        </div>
      );
    } else if (line.trim().match(/^\d+\.\s/)) {
      currentSection.push(
        <div key={`${i}-num`} className="flex items-start gap-2 text-sm">
          <span className="text-emerald-400 font-mono text-xs mt-0.5 shrink-0">
            {line.trim().match(/^\d+/)?.[0]}
          </span>
          <span dangerouslySetInnerHTML={{ __html: line.trim().replace(/^\d+\.\s/, "") }} />
        </div>
      );
    } else if (line.trim().startsWith("**") || line.trim().match(/^[A-Z][A-Za-z\s]+:/)) {
      const text = processedLine.replace(/:$/, "");
      flushSection();
      sections.push(
        <h4
          key={sections.length}
          className="text-sm font-semibold text-emerald-300 mt-2 first:mt-0"
          dangerouslySetInnerHTML={{ __html: text }}
        />
      );
    } else if (line.trim()) {
      currentSection.push(
        <p
          key={`${i}-p`}
          className="text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: processedLine }}
        />
      );
    }
  }

  flushSection();
  if (codeContent) {
    sections.push(
      <pre
        key={sections.length}
        className="my-2 p-3 rounded-lg bg-black/40 border border-emerald-500/10 text-xs font-mono overflow-x-auto text-emerald-300"
      >
        <code>{codeContent}</code>
      </pre>
    );
  }

  return sections.length > 0 ? sections : <p className="text-sm">{content}</p>;
}

// ─── Main Panel Component ────────────────────────────────
export function TestPilotAIAssistant() {
  const {
    messages,
    isOpen,
    isLoading,
    botStatus,
    setOpen,
    toggle,
    sendMessage,
    clearMessages,
    triggerAction,
  } = useAIAgent();

  const { animationData } = useBotAnimation();

  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showActions, setShowActions] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 500);
    }
  }, [isOpen]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isLoading) return;
      setInput("");
      setShowSuggestions(false);
      setShowActions(false);
      await sendMessage(trimmed);
    },
    [input, isLoading, sendMessage]
  );

  const handleSuggestedPrompt = useCallback(
    async (prompt: string) => {
      setInput("");
      setShowSuggestions(false);
      setShowActions(false);
      await sendMessage(prompt);
    },
    [sendMessage]
  );

  const handleQuickAction = useCallback(
    async (action: QuickAction) => {
      setShowSuggestions(false);
      setShowActions(false);
      await sendMessage(action.prompt);
    },
    [sendMessage]
  );

  const showWelcome = messages.length === 0 && !isLoading;

  const formattedMessages = useMemo(
    () =>
      messages.map((msg) => ({
        ...msg,
        rendered: msg.role === "agent" ? formatAgentResponse(msg.content, msg.structured) : msg.content,
      })),
    [messages]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: isMobile ? 0 : 340, y: isMobile ? 60 : 0, scale: isMobile ? 0.95 : 1 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: isMobile ? 0 : 340, y: isMobile ? 60 : 0, scale: isMobile ? 0.95 : 1 }}
            transition={{ type: "spring", damping: 26, stiffness: 240 }}
            className={`fixed z-50 flex flex-col overflow-hidden border border-emerald-500/10 bg-[#0b0e1a]/95 backdrop-blur-2xl shadow-2xl shadow-emerald-500/5
              ${isMobile
                ? "inset-0 rounded-none"
                : "right-4 top-4 bottom-4 w-[480px] max-w-[calc(100vw-32px)] rounded-2xl"
              }`}
          >
            {/* Ambient glow effects */}
            <div className="absolute -top-48 -right-48 w-96 h-96 rounded-full bg-emerald-500/[0.04] blur-3xl pointer-events-none" />
            <div className="absolute -bottom-48 -left-48 w-96 h-96 rounded-full bg-emerald-400/[0.03] blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/[0.02] blur-3xl pointer-events-none" />

            {/* ── HEADER ── */}
            <div className="relative shrink-0 px-5 pt-5 pb-3 border-b border-white/[0.06]">
              {/* Header glow */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  {/* Robot Avatar */}
                  <div className="relative">
                    <AIBotCharacter
                      size={52}
                      status={botStatus}
                      animationData={animationData}
                      showGlow={true}
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[15px] font-bold text-white tracking-tight font-display">
                        TestPilot AI Engineer
                      </h2>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {/* Online indicator */}
                      <span className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        <span className="relative flex size-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                        </span>
                        <span className="text-[9px] font-semibold text-emerald-400 uppercase tracking-widest">Online</span>
                      </span>
                      <span className="text-[9px] text-white/30 font-mono">Senior QA Automation Engineer</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={toggle}
                  className="size-8 rounded-xl bg-white/5 hover:bg-white/10 hover:border-emerald-500/20 border border-white/[0.06] flex items-center justify-center text-white/30 hover:text-white/70 transition-all"
                  aria-label="Close panel"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Badge */}
              <div className="mt-2.5 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gradient-to-r from-emerald-500/10 to-emerald-400/5 border border-emerald-500/15">
                  <Sparkles className="size-3 text-emerald-400" />
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-[0.15em]">AI Powered QA Agent</span>
                </span>
              </div>
            </div>

            {/* ── BODY ── */}
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto px-5 py-4 space-y-1 scroll-smooth"
              style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.04) transparent" }}
            >
              {/* Welcome Section */}
              {showWelcome && (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center text-center pt-8 pb-2"
                >
                  {/* Prominent Robot */}
                  <div className="relative mb-6">
                    <div className="absolute inset-0 rounded-full bg-emerald-400/10 blur-2xl animate-pulse" style={{ animationDuration: "3s" }} />
                    <div className="absolute inset-0 rounded-full bg-emerald-500/5 blur-xl" />
                    <AIBotCharacter
                      size={130}
                      status="idle"
                      animationData={animationData}
                      showGlow={true}
                    />
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-3 font-display tracking-tight">
                    Hi, I'm your AI QA Engineer
                  </h3>
                  <p className="text-sm text-white/45 max-w-sm leading-relaxed mb-8 font-sans">
                    I can analyze websites, generate test cases, run audits,
                    investigate bugs, explain failures and help automate testing.
                  </p>
                </motion.div>
              )}

              {/* Quick Action Cards */}
              {showWelcome && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em]">
                      Quick Actions
                    </span>
                    <button
                      onClick={() => setShowActions(!showActions)}
                      className="text-white/15 hover:text-white/40 transition-colors"
                      aria-label={showActions ? "Collapse quick actions" : "Expand quick actions"}
                    >
                      <ChevronDown className={`size-3 transition-transform duration-200 ${showActions ? "" : "-rotate-90"}`} />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {showActions && (
                      <motion.div
                        key="actions"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-2 gap-1.5 mb-5">
                          {QUICK_ACTIONS.map((action, idx) => (
                            <motion.button
                              key={action.label}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.02 * idx }}
                              onClick={() => handleQuickAction(action)}
                              disabled={isLoading}
                              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-emerald-500/20 text-left transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/5"
                            >
                              <span className="shrink-0 size-7 rounded-lg bg-emerald-500/10 border border-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500/15 group-hover:border-emerald-500/20 transition-colors">
                                {action.icon}
                              </span>
                              <span className="text-[11px] font-medium text-white/50 group-hover:text-white/75 leading-tight transition-colors">
                                {action.label}
                              </span>
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Suggested Prompts */}
              {showWelcome && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em]">
                      Suggested Prompts
                    </span>
                    <button
                      onClick={() => setShowSuggestions(!showSuggestions)}
                      className="text-white/15 hover:text-white/40 transition-colors"
                      aria-label={showSuggestions ? "Collapse suggestions" : "Expand suggestions"}
                    >
                      <ChevronDown className={`size-3 transition-transform duration-200 ${showSuggestions ? "" : "-rotate-90"}`} />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {showSuggestions && (
                      <motion.div
                        key="suggestions"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {SUGGESTED_PROMPTS.map((prompt, idx) => (
                            <motion.button
                              key={prompt}
                              initial={{ opacity: 0, scale: 0.92 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.025 * idx }}
                              onClick={() => handleSuggestedPrompt(prompt)}
                              disabled={isLoading}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] hover:border-emerald-500/15 text-xs text-white/45 hover:text-white/70 transition-all"
                            >
                              <Search className="size-3" />
                              {prompt}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Messages */}
              <div className="space-y-4 pt-1">
                {formattedMessages.map((msg, idx) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.35,
                      ease: [0.16, 1, 0.3, 1],
                      delay: idx === formattedMessages.length - 1 ? 0.08 : 0,
                    }}
                    className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    {/* Agent Avatar */}
                    {msg.role === "agent" && (
                      <div className="shrink-0 mt-0.5">
                        <AIBotCharacter
                          size={26}
                          status="idle"
                          animationData={animationData}
                          showGlow={false}
                        />
                      </div>
                    )}

                    {/* Bubble */}
                    <div
                      className={`max-w-[88%] ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-emerald-500/15 to-emerald-600/8 border border-emerald-500/15 rounded-2xl rounded-tr-md px-4 py-2.5"
                          : "bg-white/[0.03] border border-white/[0.06] rounded-2xl rounded-tl-md px-4 py-3"
                      }`}
                    >
                      {msg.role === "agent" ? (
                        <div className="space-y-2">
                          {/* QA Engineer header */}
                          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/[0.06]">
                            <Wrench className="size-3 text-emerald-400" />
                            <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">QA Engineer Analysis</span>
                          </div>
                          <div className="space-y-2">
                            {msg.rendered}
                          </div>
                          {/* Footer */}
                          <div className="flex items-center gap-3 mt-3 pt-2 border-t border-white/[0.04]">
                            <span className="flex items-center gap-1 text-[9px] text-white/15">
                              <CheckCircle2 className="size-2.5" />
                              AI Generated
                            </span>
                            <span className="flex items-center gap-1 text-[9px] text-white/15">
                              <FileText className="size-2.5" />
                              QA Analysis
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-white/85 leading-relaxed">{msg.content}</p>
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Loading indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex gap-3">
                      <div className="shrink-0 mt-0.5">
                        <AIBotCharacter
                          size={26}
                          status="thinking"
                          animationData={animationData}
                          showGlow={false}
                        />
                      </div>
                      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl rounded-tl-md px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            {botStatus === "processing" ? (
                              <>
                                <Activity className="size-3.5 text-emerald-400 animate-pulse" />
                                <span className="text-xs text-white/35 font-medium">Running Analysis</span>
                              </>
                            ) : (
                              <>
                                <Loader2 className="size-3.5 text-emerald-400 animate-spin" />
                                <span className="text-xs text-white/35 font-medium">Thinking</span>
                              </>
                            )}
                          </div>
                          <TypingIndicator />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Message count */}
              {messages.length > 0 && (
                <div className="flex justify-center py-2">
                  <span className="text-[9px] text-white/10 font-mono">
                    {isLoading ? "Processing..." : `${messages.length} message${messages.length !== 1 ? "s" : ""}`}
                  </span>
                </div>
              )}
            </div>

            {/* ── INPUT ── */}
            <div className="relative shrink-0 px-4 py-3 border-t border-white/[0.06] bg-gradient-to-t from-[#0b0e1a] via-[#0b0e1a]/95 to-transparent">
              <form onSubmit={handleSubmit}>
                <div className="relative flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 focus-within:border-emerald-500/25 focus-within:bg-white/[0.05] transition-all duration-200">
                  <MessageSquare className="size-4 text-white/15 shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask the AI QA Engineer..."
                    className="flex-1 bg-transparent text-sm text-white/80 outline-none placeholder:text-white/20 font-sans"
                    disabled={isLoading}
                    autoComplete="off"
                  />
                  <div className="flex items-center gap-1">
                    {messages.length > 0 && !isLoading && (
                      <button
                        type="button"
                        onClick={clearMessages}
                        className="size-7 rounded-lg hover:bg-white/5 flex items-center justify-center text-white/15 hover:text-white/40 transition-all"
                        title="Clear conversation"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      className="size-8 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-emerald-500/15 hover:shadow-emerald-500/25 active:scale-95"
                    >
                      {isLoading ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Send className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
