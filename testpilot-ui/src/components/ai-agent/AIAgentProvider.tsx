"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";

export type BotStatus = "idle" | "thinking" | "processing" | "success" | "error";

export interface StructuredResponse {
  summary: string;
  riskLevel?: "critical" | "high" | "medium" | "low";
  affectedComponents?: string[];
  recommendedFix?: string;
  testCases?: string[];
  automationSuggestions?: string[];
  raw: string;
}

export interface Attachment {
  id: string;
  type: "screenshot" | "report" | "trace";
  url?: string;
  label: string;
}

interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  structured?: StructuredResponse;
  attachments?: Attachment[];
  timestamp: number;
}

interface AIAgentContextValue {
  messages: Message[];
  isOpen: boolean;
  isLoading: boolean;
  botStatus: BotStatus;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  triggerAction: (action: string) => Promise<void>;
}

const AIAgentContext = createContext<AIAgentContextValue | null>(null);

export function useAIAgent() {
  const ctx = useContext(AIAgentContext);
  if (!ctx) {
    throw new Error("useAIAgent must be used within AIAgentProvider");
  }
  return ctx;
}

function parseStructuredResponse(content: string): StructuredResponse | undefined {
  try {
    // Try to parse as JSON first
    if (content.trim().startsWith("{")) {
      const parsed = JSON.parse(content);
      if (parsed.summary || parsed.riskLevel) {
        return { ...parsed, raw: content };
      }
    }
  } catch {
    // Not JSON, use markdown parsing
  }

  const lines = content.split("\n");
  let summary = "";
  let riskLevel: StructuredResponse["riskLevel"] | undefined;
  const affectedComponents: string[] = [];
  let recommendedFix = "";
  const testCases: string[] = [];
  const automationSuggestions: string[] = [];

  let currentSection = "";

  for (const line of lines) {
    const trimmed = line.trim().toLowerCase();

    if (trimmed.startsWith("## ") || trimmed.startsWith("**") && trimmed.endsWith("**")) {
      const section = trimmed.replace(/^##\s+/, "").replace(/^\*\*/, "").replace(/\*\*$/, "").replace(/:$/, "");
      currentSection = section;
      continue;
    }

    if (trimmed.startsWith("risk") || trimmed.startsWith("risk level") || trimmed.startsWith("**risk")) {
      if (trimmed.includes("critical")) riskLevel = "critical";
      else if (trimmed.includes("high")) riskLevel = "high";
      else if (trimmed.includes("medium")) riskLevel = "medium";
      else if (trimmed.includes("low")) riskLevel = "low";
      currentSection = "risk";
      continue;
    }

    if (currentSection === "risk" && !riskLevel) {
      if (trimmed.includes("critical")) riskLevel = "critical";
      else if (trimmed.includes("high")) riskLevel = "high";
      else if (trimmed.includes("medium")) riskLevel = "medium";
      else if (trimmed.includes("low")) riskLevel = "low";
    }

    if (currentSection === "summary" || currentSection === "issue summary") {
      summary += (summary ? " " : "") + line.replace(/^\*\*/, "").replace(/\*\*$/, "");
    }

    if (currentSection === "affected components" || currentSection === "affected") {
      const match = trimmed.match(/[-*]\s+(.+)/);
      if (match) affectedComponents.push(match[1]);
    }

    if (currentSection === "recommended fix" || currentSection === "recommendation") {
      recommendedFix += (recommendedFix ? "\n" : "") + line.replace(/^\*\*/, "").replace(/\*\*$/, "");
    }

    if (currentSection === "test cases" || currentSection === "tests") {
      const match = trimmed.match(/[-*]\s+(.+)/);
      if (match) testCases.push(match[1]);
    }

    if (currentSection === "automation suggestions" || currentSection === "automation") {
      const match = trimmed.match(/[-*]\s+(.+)/);
      if (match) automationSuggestions.push(match[1]);
    }
  }

  if (summary || riskLevel) {
    return {
      summary: summary || content.slice(0, 200),
      riskLevel,
      affectedComponents: affectedComponents.length > 0 ? affectedComponents : undefined,
      recommendedFix: recommendedFix || undefined,
      testCases: testCases.length > 0 ? testCases : undefined,
      automationSuggestions: automationSuggestions.length > 0 ? automationSuggestions : undefined,
      raw: content,
    };
  }

  return undefined;
}

export function AIAgentProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [botStatus, setBotStatus] = useState<BotStatus>("idle");

  const setOpen = useCallback((open: boolean) => {
    setIsOpen(open);
    if (!open) setBotStatus("idle");
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((v) => {
      if (v) setBotStatus("idle");
      return !v;
    });
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setBotStatus("idle");
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setBotStatus("thinking");

    // Brief thinking state transition
    await new Promise((r) => setTimeout(r, 400));
    setBotStatus("processing");

    try {
      const res = await api.post("/ai-agent/chat", { query: content });
      const rawContent = res.data.response ?? res.data.message ?? "No response.";

      const structured = parseStructuredResponse(rawContent);

      // Typing delay proportional to response length
      const typingDelay = Math.min(Math.max(rawContent.length * 3, 500), 2500);
      await new Promise((r) => setTimeout(r, typingDelay));

      const agentMessage: Message = {
        id: crypto.randomUUID(),
        role: "agent",
        content: rawContent,
        structured,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, agentMessage]);
      setBotStatus("success");
      setTimeout(() => setBotStatus("idle"), 3000);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to reach AI agent.";

      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: "agent",
        content: `⚠️ **Connection Error**\n\n${errorMsg}\n\nPlease ensure the backend server is running and try again.`,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, errorMessage]);
      setBotStatus("error");
      setTimeout(() => setBotStatus("idle"), 3000);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const triggerAction = useCallback(
    async (action: string) => {
      await sendMessage(action);
    },
    [sendMessage]
  );

  return (
    <AIAgentContext.Provider
      value={{
        messages,
        isOpen,
        isLoading,
        botStatus,
        setOpen,
        toggle,
        sendMessage,
        clearMessages,
        triggerAction,
      }}
    >
      {children}
    </AIAgentContext.Provider>
  );
}
