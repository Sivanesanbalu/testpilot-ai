
"use client";
import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How does TestPilot generate tests automatically?",
    a: "Our agent crawls your application, learns user flows from analytics or descriptions you provide, and emits Playwright-compatible tests. You review and merge — nothing runs without your approval.",
  },
  {
    q: "What languages and frameworks do you support?",
    a: "Tests run on top of Playwright (TypeScript & Python). We integrate with every framework Playwright supports: React, Vue, Svelte, Angular, Next.js, Remix, Rails, Django, Phoenix and more.",
  },
  {
    q: "Can we self-host TestPilot?",
    a: "Yes. Enterprise customers can deploy our entire stack into their VPC via Helm. The AI model can run on-prem or via your private OpenAI/Anthropic/Bedrock endpoint.",
  },
  {
    q: "How is pricing calculated?",
    a: "Pro is per-seat plus included test minutes. Overages are billed per browser-minute used. Most teams pay 60–80% less than equivalent BrowserStack + Cypress Cloud bundles.",
  },
  {
    q: "Is my data secure?",
    a: "We are SOC 2 Type II, GDPR, and CCPA compliant. All data is encrypted at rest (AES-256) and in transit (TLS 1.3). Customer-managed encryption keys are available on Enterprise.",
  },
  {
    q: "Do you support mobile testing?",
    a: "Yes — real iOS and Android devices in our cloud, with native Appium support and a hosted Xcode/Android Studio for video debugging.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="py-24 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center mb-14"
        >
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Frequently asked <span className="gradient-text">questions</span>
          </h2>
        </motion.div>

        <div className="max-w-3xl mx-auto glass rounded-2xl p-2 md:p-4">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="border-white/5 last:border-0"
              >
                <AccordionTrigger className="text-left text-base font-medium px-4 hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground px-4 leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
