"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Menu, X, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { googleLogin } from "@/lib/auth";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const { scrollY } = useScroll();
  const bgOpacity = useTransform(scrollY, [0, 80], [0, 0.85]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = ["features", "workflow", "demo", "pricing", "faq"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div className="container mx-auto px-4">
        <motion.nav
          className="flex items-center justify-between rounded-2xl px-5 py-3 mt-3"
          style={{
            backgroundColor: scrolled ? `rgba(15, 12, 25, ${bgOpacity.get()})` : "transparent",
            backdropFilter: scrolled ? "blur(24px) saturate(160%)" : "none",
            border: scrolled ? "1px solid rgba(255,255,255,0.08)" : "1px solid transparent",
            boxShadow: scrolled ? "0 20px 60px -20px rgba(0,0,0,0.6)" : "none",
          }}
        >
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="size-10 rounded-xl bg-gradient-primary shadow-glow flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="size-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              TestPilot <span className="gradient-text">AI</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-white/[0.04]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-primary rounded-xl hover:brightness-110 transition-all shadow-glow"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-5 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-white/[0.04]"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-primary rounded-xl hover:brightness-110 transition-all shadow-glow"
                >
                  Start Free Trial
                </Link>
              </>
            )}
          </div>

          <button
            className="lg:hidden p-2 rounded-xl glass hover:bg-sidebar-accent/50 transition"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </motion.nav>

        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:hidden mt-2 glass-strong rounded-2xl p-4 border border-sidebar-border shadow-2xl"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="block px-4 py-3 rounded-xl text-sm hover:bg-white/[0.04] transition"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 flex flex-col gap-2 pt-3 border-t border-white/5">
              {user ? (
                <Link
                  href="/dashboard"
                  className="block px-4 py-3 text-sm font-semibold text-center text-white bg-gradient-primary rounded-xl"
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block px-4 py-3 text-sm font-medium text-center rounded-xl glass hover:bg-white/[0.06] transition"
                    onClick={() => setOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className="block px-4 py-3 text-sm font-semibold text-center text-white bg-gradient-primary rounded-xl"
                    onClick={() => setOpen(false)}
                  >
                    Start Free Trial
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}
