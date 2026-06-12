"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Bug,
  CheckCircle2,
  FileCode2,
  PlayCircle,
  Rocket,
} from "lucide-react";

const steps = [
  {
    icon: FileCode2,
    title: "Connect",
    desc: "Add a URL, project, or CI workflow and define the release scope.",
    output: "Application mapped",
  },
  {
    icon: PlayCircle,
    title: "Run",
    desc: "Execute functional, API, UI, mobile, browser, performance, and regression checks.",
    output: "Evidence captured",
  },
  {
    icon: Bug,
    title: "Triage",
    desc: "Group defects by risk with steps, expected result, actual result, screenshot, and video.",
    output: "Issues prioritized",
  },
  {
    icon: BarChart3,
    title: "Report",
    desc: "Publish QA score, coverage, risks, recommendations, and release decision.",
    output: "Stakeholders aligned",
  },
  {
    icon: Rocket,
    title: "Release",
    desc: "Pass CI quality gates or send fixes back to the responsible team.",
    output: "Deploy with confidence",
  },
];

export function Workflow() {
  return (
    <section id="workflow" className="relative overflow-hidden py-24 md:py-28">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-14 max-w-3xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-emerald-300" />
            A workflow QA teams can actually run every sprint
          </div>

          <h2 className="text-4xl font-bold tracking-normal md:text-5xl">
            From requirement to release signal in one{" "}
            <span className="gradient-text">professional QA flow</span>
          </h2>

          <p className="mt-4 text-lg text-muted-foreground">
            TestPilot AI keeps planning, execution, bug evidence, reporting,
            and CI decisions connected.
          </p>
        </motion.div>

        <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:p-6">
          <div className="hidden lg:block absolute left-12 right-12 top-[86px] h-px bg-gradient-to-r from-primary/10 via-primary/60 to-primary/10" />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="relative rounded-xl border border-white/8 bg-background/45 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="size-11 rounded-xl bg-primary/15 text-primary-glow flex items-center justify-center">
                    <step.icon className="size-5" />
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-xs text-muted-foreground">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="mt-2 min-h-[72px] text-sm leading-6 text-muted-foreground">
                  {step.desc}
                </p>

                <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  {step.output}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
