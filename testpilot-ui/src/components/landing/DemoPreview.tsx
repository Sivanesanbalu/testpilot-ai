"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { Terminal, Eye, Code2 } from "lucide-react";

const tabs = [
  {
    id: "prompt",
    label: "Prompt",
    icon: Terminal,
    code: `# Describe what to test in plain English
test "User can upgrade from Free to Pro plan with Stripe":
  - sign in as "demo@acme.io"
  - go to /billing
  - click "Upgrade to Pro"
  - complete Stripe checkout with 4242 4242 4242 4242
  - expect plan badge to read "Pro"
  - expect email "Welcome to Pro" within 30s`,
  },
  {
    id: "generated",
    label: "Generated test",
    icon: Code2,
    code: `import { test, expect } from '@testpilot/sdk';

test('Free → Pro upgrade via Stripe', async ({ page, mail }) => {
  await page.signInAs('demo@acme.io');
  await page.goto('/billing');
  await page.getByRole('button', { name: /upgrade to pro/i }).click();

  await page.stripe.payWithCard('4242424242424242');

  await expect(page.getByTestId('plan-badge')).toHaveText('Pro');
  await expect(await mail.waitFor('Welcome to Pro')).toBeReceived();
});`,
  },
  {
    id: "run",
    label: "Live run",
    icon: Eye,
    code: `▶ testpilot run upgrade-flow --parallel=8

✓ chromium  upgrade-flow              1.8s
✓ firefox   upgrade-flow              2.1s
✓ webkit    upgrade-flow              2.4s
✓ ios-17    upgrade-flow              3.0s
✓ android   upgrade-flow              3.2s
⟳ AI healed: getByTestId('plan-badge') → 'data-plan="pro"'

All 24 scenarios passing · 8.4s · $0.04 spent`,
  },
];

export function DemoPreview() {
  const [active, setActive] = useState("prompt");
  const current = tabs.find((t) => t.id === active)!;

  return (
    <section id="demo" className="py-24 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center mb-14"
        >
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            From idea to <span className="gradient-text">passing test</span> in 8 seconds
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            See the agent author, execute, and self-heal — live.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative max-w-5xl mx-auto"
        >
          <div className="absolute -inset-4 bg-gradient-primary opacity-20 blur-3xl rounded-3xl" />
          <div className="relative glass-strong rounded-2xl overflow-hidden shadow-elegant">
            <div className="flex border-b border-white/5 bg-white/[0.02]">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActive(t.id)}
                  className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors relative ${
                    active === t.id
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <t.icon className="w-4 h-4" />
                  {t.label}
                  {active === t.id && (
                    <motion.span
                      layoutId="tab-underline"
                      className="absolute bottom-0 inset-x-0 h-px bg-gradient-primary"
                    />
                  )}
                </button>
              ))}
            </div>
            <motion.pre
              key={active}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="p-6 md:p-8 text-sm md:text-[13px] font-mono text-foreground/90 overflow-x-auto leading-relaxed bg-[oklch(0.1_0.02_270)] min-h-[340px]"
            >
              <code>{current.code}</code>
            </motion.pre>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
