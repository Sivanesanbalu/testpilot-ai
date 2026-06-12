"use client";

import { motion } from "framer-motion";
import {
  Bot,
  Wand2,
  GitBranch,
  Gauge,
  ShieldCheck,
  Globe,
  Bug,
  Workflow,
  Network,
  LineChart,
  Cloud,
  KeySquare,
  type LucideIcon,
} from "lucide-react";

type Feature = { icon: LucideIcon; title: string; desc: string };

const features: Feature[] = [
  { icon: Bot, title: "Agentic Test Authoring", desc: "Describe the flow in plain English. Our agent writes, runs, and verifies the test." },
  { icon: Wand2, title: "Self-Healing Selectors", desc: "Tests adapt to UI changes automatically using a vision + DOM hybrid model." },
  { icon: GitBranch, title: "Git-native Workflow", desc: "PR previews, parallel runs, and inline status checks for GitHub, GitLab & Bitbucket." },
  { icon: Gauge, title: "Massively Parallel Runs", desc: "Spin up 1,000 sandboxed browsers in under 6 seconds. Pay per minute." },
  { icon: ShieldCheck, title: "Enterprise Security", desc: "SOC 2 Type II, GDPR, SSO/SAML, audit logs, and customer-managed encryption keys." },
  { icon: Globe, title: "Cross-browser Cloud", desc: "Chromium, Firefox, WebKit, real iOS & Android devices — all from a single config." },
  { icon: Bug, title: "Flaky Test Detection", desc: "Statistical quarantine for unreliable tests with auto-generated root cause reports." },
  { icon: Workflow, title: "Visual Test Builder", desc: "Record-and-replay with a structured editor. No brittle XPath, ever." },
  { icon: Network, title: "API + E2E Unified", desc: "Stub network calls, replay HAR, and chain API + UI in a single timeline." },
  { icon: LineChart, title: "Insights & Analytics", desc: "Test health, MTTR, coverage gaps, and cost dashboards your VP of Engineering will love." },
  { icon: Cloud, title: "Self-host or Cloud", desc: "Run on our cloud or deploy into your VPC with one Helm chart. Zero egress." },
  { icon: KeySquare, title: "Secrets Vault", desc: "Encrypted environment variables, OIDC short-lived tokens, and per-suite scopes." },
];

export default function Features() {
  return (
    <section id="features" className="py-24 md:py-32 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-3 py-1 mb-4 text-xs text-muted-foreground">
            <span className="gradient-text font-medium">Platform</span>
            <span>·</span>
            <span>Built for the entire SDLC</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Everything you need to <span className="gradient-text">ship with confidence</span>
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            One platform replaces Cypress, Playwright cloud, BrowserStack, and your homegrown CI scripts.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group relative"
            >
              <div className="absolute -inset-px bg-gradient-primary opacity-0 group-hover:opacity-50 rounded-2xl blur-md transition-opacity" />
              <div className="relative glass rounded-2xl p-6 h-full hover:border-white/15 transition-colors">
                <div className="w-11 h-11 rounded-xl bg-gradient-primary/15 border border-primary/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <f.icon className="w-5 h-5 text-primary-glow" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
