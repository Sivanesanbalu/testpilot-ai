"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { AuthProvider } from "./AuthProvider";
import { AIAgentProvider } from "@/components/ai-agent/AIAgentProvider";
import { AIAgentDrawer, FloatingAIAssistant } from "@/components/ai-agent/AIAgentDrawer";
import { SidebarProvider } from "@/hooks/useSidebar";
import { TestPilotRUMSDK } from "@/components/real-user-monitoring/TestPilotRUMSDK";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SidebarProvider>
          <AIAgentProvider>
            <TestPilotRUMSDK />
            {children}
            <AIAgentDrawer />
            <FloatingAIAssistant />
          </AIAgentProvider>
        </SidebarProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
