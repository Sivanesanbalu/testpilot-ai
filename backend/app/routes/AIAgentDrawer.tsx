"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Bot,
  Sparkles,
  Zap,
  Shield,
  Smartphone,
  Globe,
  CheckCircle2,
  Bug,
  Loader2,
  FileText,
} from "lucide-react";

import { useAIAgent } from "./AIAgentProvider";
import { aiAgentApi } from "@/lib/api";
import { cn } from "@/lib/utils";

import { AIBotCharacter } from "./AIBotCharacter";

const quickCommands = [
  { label: "Analyze Website", icon: Globe, prompt: "Analyze this website" },
  { label: "QA Audit", icon: CheckCircle2, prompt: "Run complete QA audit" },
  { label: "Find Bugs", icon: Bug, prompt: "Find critical bugs" },
  { label: "Check Security", icon: Shield, prompt: "Check security issues" },
  { label: "Generate Tests", icon: FileText, prompt: "Generate test cases" },
  { label: "Explain Failures", icon: Zap, prompt: "Explain failed tests" },
  { label: "Release Ready?", icon: Sparkles, prompt: "Is this website release ready?" },
];

export function AIAgentDrawer() {
  const { isOpen, close, messages, addMessage, isProcessing, setIsProcessing, clearMessages } = useAIAgent();
  const [input, setInput] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isProcessing) return;

    addMessage({ role: "user", content: text.trim() });
    setInput("");
    setIsProcessing(true);
    setStreamingText("");

    try {
      const response = await aiAgentApi.ask(text);
      const data = response.data;

      const content = data.response || data.message || JSON.stringify(data, null, 2);
      addMessage({ role: "assistant", content });
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || err?.message || "Unable to process request. Please try again.";
      addMessage({ role: "assistant", content: `⚠️ **Error**: ${errorMsg}` });
    } finally {
      setIsProcessing(false);
      setStreamingText("");
    }
  };

  const handleQuickCommand = (command: typeof quickCommands[0]) => {
    handleSend(command.prompt);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
            onClick={close}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 350 }}
            className="fixed top-0 right-0 z-50 h-screen w-[440px] max-w-[100vw] bg-[#0A0A0A] border-l border-white/5 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-xl shrink-0">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                  <AIBotCharacter size={40} autoplay loop />
                </div>
                <div>
                  <div className="font-semibold tracking-tight flex items-center gap-2">
                    TestPilot AI Agent
                    <span className="size-2 rounded-full bg-green-500 animate-pulse" />
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    Online · Autonomous QA
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {messages.length > 0 && (
                  <button
                    onClick={clearMessages}
                    className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-white/10 hover:text-white transition-colors"
                    title="Clear conversation"
                  >
                    <Sparkles className="size-4" />
                  </button>
                )}
                <button
                  onClick={close}
                  className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                  <AIBotCharacter size={96} interactive />
                  <div>
                    <h3 className="text-lg font-semibold">Ask me anything</h3>
                    <p className="text-sm text-muted-foreground mt-1.5 max-w-xs">
                      Run QA audits, check reports, debug failures — I can access every tool in TestPilot.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 w-full max-w-[280px] gap-2 mt-4">
                    {quickCommands.map((cmd) => (
                      <button
                        key={cmd.label}
                        onClick={() => handleQuickCommand(cmd)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/10 text-left text-sm transition-all group"
                      >
                        <cmd.icon className="size-4 shrink-0 text-primary group-hover:text-primary-glow transition" />
                        <span className="truncate">{cmd.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex gap-3",
                        msg.role === "user" ? "justify-end" : "justify-start"
                      )}
                    >
                      {msg.role === "assistant" && (
                        <div className="size-8 shrink-0 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mt-1 overflow-hidden">
                          <AIBotCharacter size={32} autoplay loop />
                        </div>
                      )}

                      <div
                        className={cn(
                          "max-w-[85%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed",
                          msg.role === "user"
                            ? "bg-primary/90 text-white rounded-tr-sm shadow-md"
                            : "bg-white/[0.04] border border-white/5 text-gray-200 rounded-tl-sm"
                        )}
                      >
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                        <div className={cn("text-[10px] mt-2", msg.role === "user" ? "text-primary-foreground/70 text-right" : "text-muted-foreground/50 text-left")}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>

                      {msg.role === "user" && (
                        <div className="size-8 shrink-0 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center mt-1">
                          <span className="text-xs font-bold text-white">U</span>
                        </div>
                      )}
                    </div>
                  ))}

                  {isProcessing && (
                    <div className="flex gap-3">
                      <div className="size-8 shrink-0 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mt-1 overflow-hidden">
                        <AIBotCharacter size={32} autoplay loop />
                      </div>
                      <div className="max-w-[85%] rounded-2xl px-4 py-3 bg-white/[0.04] border border-white/5 rounded-tl-sm">
                        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                          <Loader2 className="size-4 animate-spin" />
                          Thinking...
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Quick commands bar (shown when there are messages) */}
            {messages.length > 0 && (
              <div className="px-4 py-2.5 border-t border-white/5 bg-[#0A0A0A] shrink-0">
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {quickCommands.slice(0, 4).map((cmd) => (
                    <button
                      key={cmd.label}
                      onClick={() => handleQuickCommand(cmd)}
                      disabled={isProcessing}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] text-xs font-medium text-gray-300 whitespace-nowrap transition-colors shrink-0 disabled:opacity-50"
                    >
                      <cmd.icon className="size-3.5 text-primary" />
                      {cmd.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="px-5 py-4 border-t border-white/5 bg-[#0A0A0A]/95 backdrop-blur-md shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(input);
                }}
                className="flex items-end gap-2 bg-[#121212] border border-white/10 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all rounded-xl pl-4 pr-1.5 py-1.5 shadow-sm"
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  disabled={isProcessing}
                  className="flex-1 bg-transparent border-none outline-none text-sm py-2.5 min-h-[44px] max-h-[120px] resize-none placeholder:text-muted-foreground/40 scrollbar-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(input);
                    }
                  }}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isProcessing}
                  className="size-9 mb-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center disabled:opacity-40 transition shrink-0"
                >
                  <Send className="size-4 text-white" />
                </button>
              </form>
              <div className="text-[10px] text-muted-foreground/40 text-center mt-3 font-medium">
                TestPilot AI generates insights directly from your QA results.
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
