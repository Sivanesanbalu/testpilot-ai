import {
  Sparkles,
  Globe,
  Mail,
  Link,
} from "lucide-react";
const cols = [
  {
    title: "Product",
    links: ["Features", "Pricing", "Changelog", "Roadmap", "Integrations"],
  },
  {
    title: "Developers",
    links: ["Docs", "API reference", "CLI", "SDKs", "Status"],
  },
  {
    title: "Company",
    links: ["About", "Customers", "Careers", "Blog", "Press"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Security", "DPA", "SOC 2"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-white/[0.015] pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10 mb-14">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>

              <span className="font-display font-bold text-lg">
                TestPilot<span className="gradient-text"> AI</span>
              </span>
            </div>

            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              The AI-native testing platform for modern engineering teams.
              Ship software that never breaks.
            </p>

            <div className="flex items-center gap-3 mt-6">
              {[Globe, Mail, Link].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg glass flex items-center justify-center hover:border-primary/40 transition-colors"
                  aria-label="Social link"
                >
                  <Icon className="w-4 h-4 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="font-display font-semibold text-sm mb-4">
                {col.title}
              </h4>

              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} TestPilot AI, Inc. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            All systems operational
          </div>
        </div>
      </div>
    </footer>
  );
}