"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FileSearch,
  GitBranch,
  Play,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const workflowSlides = [
  {
    title: "Discover",
    subtitle: "AI crawls your app and maps critical user journeys.",
    icon: FileSearch,
    metric: "42 flows",
    checks: ["Login", "Checkout", "API contracts"],
  },
  {
    title: "Execute",
    subtitle: "Functional, API, UI, mobile, and regression checks run together.",
    icon: Play,
    metric: "8 suites",
    checks: ["Chrome", "Firefox", "iPhone"],
  },
  {
    title: "Diagnose",
    subtitle: "Bugs are grouped with evidence, screenshots, video, and risk.",
    icon: Radar,
    metric: "7 issues",
    checks: ["Root cause", "Severity", "Owner"],
  },
  {
    title: "Release",
    subtitle: "Quality gates block risky deploys and publish clean reports.",
    icon: ShieldCheck,
    metric: "82 score",
    checks: ["CI passed", "Report ready", "Ship decision"],
  },
];

const liveRuns = [
  ["Functional testing", "24/24 passed", "text-emerald-300"],
  ["API testing", "31 checks", "text-cyan-300"],
  ["Mobile testing", "2 devices", "text-violet-300"],
  ["Regression testing", "0.8% diff", "text-orange-300"],
];

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = workflowSlides[activeSlide];
  const SlideIcon = slide.icon;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % workflowSlides.length);
    }, 2600);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-white/8 pt-32 pb-16 md:pt-36 md:pb-20">
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(ellipse_at_top,oklch(0.62_0.22_285_/_0.24),transparent_58%)] pointer-events-none" />

      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr]">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs text-primary-glow"
            >
              <Sparkles className="size-3.5" />
              AI-native QA workflow for 2026 teams
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-6 max-w-4xl text-5xl font-bold leading-[1.05] tracking-normal md:text-6xl lg:text-7xl"
            >
              Test, diagnose, and ship with{" "}
              <span className="gradient-text">release confidence.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground"
            >
              Run functional, UI, regression, API, mobile, cross-browser,
              performance, accessibility, and automation testing from one
              clean command center.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Button
                asChild
                size="lg"
                className="h-12 bg-gradient-primary px-7 text-white shadow-glow"
              >
                <Link href="/signup">
                  Start testing
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 border-white/12 bg-white/[0.03] px-7"
              >
                <Link href="/dashboard">
                  <Play className="size-4" />
                  View dashboard
                </Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.34 }}
              className="mt-8 grid max-w-xl grid-cols-3 gap-3"
            >
              {[
                ["12", "test types"],
                ["5 min", "release signal"],
                ["1", "QA workflow"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/8 bg-white/[0.03] p-3"
                >
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative"
          >
            <div className="rounded-2xl border border-white/10 bg-card/85 shadow-elegant overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Bot className="size-4 text-primary-glow" />
                  <span className="text-sm font-medium">
                    Autonomous QA Run
                  </span>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
                  Live
                </span>
              </div>

              <div className="grid min-h-[440px] lg:grid-cols-[230px_1fr]">
                <div className="border-b border-white/8 p-4 lg:border-b-0 lg:border-r">
                  <div className="space-y-2">
                    {workflowSlides.map((item, index) => (
                      <button
                        key={item.title}
                        onClick={() => setActiveSlide(index)}
                        className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                          activeSlide === index
                            ? "border-primary/35 bg-primary/15"
                            : "border-white/8 bg-white/[0.03] hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm font-medium">
                          <item.icon className="size-4 text-primary-glow" />
                          {item.title}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          Step {index + 1}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slide.title}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.35 }}
                      className="rounded-xl border border-white/8 bg-background/40 p-5"
                    >
                      <div className="flex items-start justify-between gap-5">
                        <div>
                          <div className="size-11 rounded-xl bg-primary/15 text-primary-glow flex items-center justify-center">
                            <SlideIcon className="size-5" />
                          </div>
                          <h2 className="mt-4 text-2xl font-semibold">
                            {slide.title}
                          </h2>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {slide.subtitle}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 text-right">
                          <div className="text-2xl font-bold">
                            {slide.metric}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            current signal
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-2 sm:grid-cols-3">
                        {slide.checks.map((check) => (
                          <div
                            key={check}
                            className="rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2 text-xs text-muted-foreground"
                          >
                            <CheckCircle2 className="mr-1.5 inline size-3.5 text-emerald-300" />
                            {check}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-4 space-y-2">
                    {liveRuns.map(([name, value, tone], index) => (
                      <motion.div
                        key={name}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 + index * 0.08 }}
                        className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3"
                      >
                        <span className="flex items-center gap-2 text-sm">
                          <GitBranch className="size-4 text-muted-foreground" />
                          {name}
                        </span>
                        <span className={`text-sm font-medium ${tone}`}>
                          {value}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
