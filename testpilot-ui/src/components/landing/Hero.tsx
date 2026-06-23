"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Play,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { googleLogin } from "@/lib/auth";

const rotatingWords = ["quality", "speed", "confidence", "scale"];

export default function Hero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [authLoading, setAuthLoading] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true });
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((i) => (i + 1) % rotatingWords.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const handleGetStarted = async () => {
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

  const handleLiveDemo = async () => {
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
    <section
      ref={sectionRef}
      className="relative overflow-hidden min-h-screen flex items-center border-b border-white/8"
    >
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-primary opacity-[0.08]" />
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
      </div>

      <div className="container relative mx-auto px-4 py-32 md:py-40">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm"
          >
            <span className="relative flex size-2">
              <span className="absolute inset-0 rounded-full bg-green-500 animate-ping" />
              <span className="relative rounded-full size-2 bg-green-500" />
            </span>
            <span className="text-primary-glow font-medium">AI-Native QA Platform</span>
            <span className="text-muted-foreground hidden sm:inline">·</span>
            <span className="text-muted-foreground hidden sm:inline">v2.0 Released</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-8 text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.95] tracking-tight"
          >
            Ship with
            <br />
            <span className="gradient-text inline-flex">
              <AnimatePresence mode="wait">
                <motion.span
                  key={rotatingWords[wordIndex]}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="inline-block"
                >
                  {rotatingWords[wordIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
            .
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl leading-relaxed text-muted-foreground"
          >
            Run functional, security, mobile, cross-browser, performance, and
            accessibility tests — all from one AI-powered command center.
            <span className="block mt-2 text-foreground/60 text-base">
              No config. No flaky CI. Just release confidence.
            </span>
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button
              onClick={handleGetStarted}
              disabled={authLoading}
              className="group relative inline-flex items-center justify-center gap-2.5 h-14 px-8 rounded-2xl bg-gradient-primary text-white font-semibold text-base shadow-glow hover:brightness-110 transition-all overflow-hidden disabled:opacity-60"
            >
              <span className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.15)_50%,transparent_75%)] bg-[length:250%_250%] animate-shimmer" />
              <span className="relative flex items-center gap-2">
                {authLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    {user ? "Go to Dashboard" : "Get Started Free"}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </span>
            </button>
            <button
              onClick={handleLiveDemo}
              disabled={authLoading}
              className="group inline-flex items-center justify-center gap-2.5 h-14 px-8 rounded-2xl glass border border-white/10 hover:border-white/20 text-foreground font-medium text-base transition-all disabled:opacity-60"
            >
              <Play className="size-4" />
              {authLoading ? "Signing in..." : user ? "Dashboard" : "Live Demo"}
            </button>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-12 flex items-center gap-6 justify-center"
          >
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="size-9 rounded-full border-2 border-background bg-gradient-primary flex items-center justify-center text-xs font-bold text-white"
                >
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <svg key={i} className="size-4 text-yellow-500 fill-yellow-500" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                Trusted by <span className="text-foreground font-semibold">12,000+</span> QA teams
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
