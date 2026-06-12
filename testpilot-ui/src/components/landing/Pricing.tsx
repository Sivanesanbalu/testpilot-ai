"use client";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const tiers = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    desc: "For hobbyists and small teams getting started.",
    features: ["3 projects", "500 test runs / mo", "Community support", "1 concurrent run", "7-day history"],
    cta: "Start free",
  },
  {
    name: "Pro",
    price: "$99",
    period: "per user / mo",
    desc: "For growing teams shipping daily.",
    features: ["Unlimited projects", "50K test runs / mo", "20 concurrent runs", "Self-healing AI", "90-day history", "Slack & GitHub", "Priority support"],
    cta: "Start 14-day trial",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "tailored",
    desc: "For org-wide quality at scale.",
    features: ["Unlimited everything", "Self-hosted / VPC", "SSO/SAML & SCIM", "Audit logs", "Dedicated CSM", "Custom SLA & DPA", "On-prem AI model"],
    cta: "Talk to sales",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-24 md:py-32 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center mb-14"
        >
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Pricing that <span className="gradient-text">scales with you</span>
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Start free. Upgrade when you ship. No surprises, ever.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative ${tier.featured ? "lg:-mt-4" : ""}`}
            >
              {tier.featured && (
                <div className="absolute -inset-px bg-gradient-primary rounded-2xl blur opacity-60" />
              )}
              <div
                className={`relative rounded-2xl p-8 h-full flex flex-col ${
                  tier.featured
                    ? "glass-strong border-primary/40"
                    : "glass"
                }`}
              >
                {tier.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-primary text-white text-xs font-semibold shadow-glow">
                    Most popular
                  </span>
                )}
                <h3 className="font-display font-bold text-xl">{tier.name}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-6">{tier.desc}</p>
                <div className="flex items-baseline gap-1.5 mb-6">
                  <span className="text-5xl font-bold font-display tracking-tight">{tier.price}</span>
                  <span className="text-sm text-muted-foreground">/ {tier.period}</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm">
                      <span className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${tier.featured ? "bg-gradient-primary" : "bg-primary/15 border border-primary/20"}`}>
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      </span>
                      <span className="text-foreground/80">{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className={
                    tier.featured
                      ? "bg-gradient-primary text-white hover:opacity-90 shadow-glow w-full h-11"
                      : "glass border border-white/10 hover:bg-white/5 w-full h-11"
                  }
                  variant={tier.featured ? "default" : "outline"}
                >
                  {tier.cta}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
