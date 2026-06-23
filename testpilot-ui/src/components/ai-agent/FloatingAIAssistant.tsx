"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Bot } from "lucide-react";
import { useAIAgent } from "./AIAgentProvider";

export function FloatingAIAssistant() {
  const { isOpen, toggle, messages } = useAIAgent();

  const unreadCount = messages.filter((m) => m.role === "agent").length;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggle}
          className="fixed bottom-6 right-6 z-50 size-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30 flex items-center justify-center hover:from-emerald-400 hover:to-emerald-500 transition-all duration-300 group"
          aria-label="Open TestPilot AI Engineer"
        >
          {/* Glow ring */}
          <div className="absolute inset-0 rounded-2xl bg-emerald-400/20 blur-md animate-pulse" style={{ animationDuration: "2s" }} />
          {/* Ring border */}
          <div className="absolute inset-0 rounded-2xl border border-emerald-400/20" />
          {/* Bot icon */}
          <Bot className="size-6 text-white relative z-10" />

          {/* Notification badge */}
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center shadow-lg shadow-rose-500/40 z-20">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}

          {/* Hover shine effect */}
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
