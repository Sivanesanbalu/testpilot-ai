import { motion } from "framer-motion";

const logos = [
  "Acme Corp",
  "Linear",
  "Vercel",
  "Notion",
  "Stripe",
  "Loom",
  "Figma",
  "Ramp",
];

export function TrustBar() {
  return (
    <section className="py-16 border-y border-white/5 bg-white/[0.015]">
      <div className="container mx-auto px-4">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground mb-10"
        >
          Trusted by 12,000+ engineering teams worldwide
        </motion.p>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 items-center">
          {logos.map((logo, i) => (
            <motion.div
              key={logo}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 0.6, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ opacity: 1, scale: 1.05 }}
              className="text-center font-display font-semibold text-lg text-muted-foreground tracking-tight"
            >
              {logo}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
