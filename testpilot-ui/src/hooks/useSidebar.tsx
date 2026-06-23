"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface SidebarContextValue {
  isExpanded: boolean;
  isPinned: boolean;
  setIsExpanded: (v: boolean) => void;
  setIsPinned: (v: boolean) => void;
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

  return (
    <SidebarContext.Provider value={{ isExpanded, isPinned, setIsExpanded, setIsPinned, togglePin }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within SidebarProvider");
  return ctx;
}
