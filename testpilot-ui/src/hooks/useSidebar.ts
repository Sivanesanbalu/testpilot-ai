"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface SidebarContextValue {
  isExpanded: boolean;
  isPinned: boolean;
  setIsExpanded: (value: boolean) => void;
  togglePin: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const togglePin = useCallback(() => {
    setIsPinned((prev) => {
      const next = !prev;
      if (next) setIsExpanded(true);
      else setIsExpanded(false);
      return next;
    });
  }, []);

  return createElement(
    SidebarContext.Provider,
    { value: { isExpanded, isPinned, setIsExpanded, togglePin } },
    children,
  );
}

export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within a <SidebarProvider>");
  }
  return ctx;
}
