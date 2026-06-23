"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { googleLogin } from "@/lib/auth";

export function FloatingCTA() {
  const [visible, setVisible] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    const hero = document.querySelector("section");
    if (hero) observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const handleClick = async () => {
    if (user) {
      router.push("/dashboard");
      return;
    }
    setAuthLoading(true);
    try {
      await googleLogin();
      router.push("/dashboard");
    } catch {
      setAuthLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
        >
          <button
            onClick={handleClick}
            disabled={authLoading}
            className="flex items-center gap-3 h-12 px-6 rounded-2xl bg-gradient-primary text-white font-semibold text-sm shadow-glow hover:brightness-110 transition-all border border-white/20 backdrop-blur-xl disabled:opacity-60"
          >
            <Sparkles className="size-4" />
            {authLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                {user ? "Go to Dashboard" : "Start Free Trial"}
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
