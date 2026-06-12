"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  return (
    <section className="py-24 md:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative max-w-5xl mx-auto rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-primary opacity-90" />
          <div className="absolute inset-0 bg-gradient-mesh" />
          <div className="absolute inset-0 grid-bg opacity-50" />

          <div className="relative px-8 py-16 md:px-16 md:py-24 text-center text-white">
            <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight">
              Ready to ship without fear?
            </h2>
            <p className="mt-5 text-lg md:text-xl text-white/80 max-w-xl mx-auto">
              Join 12,000 teams who replaced flaky CI with a testing copilot.
              14-day free trial. No credit card.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 h-12 px-8 text-base group"
              >
                Start free trial
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/10 backdrop-blur text-white hover:bg-white/20 hover:text-white h-12 px-8 text-base"
              >
                Book a demo
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
