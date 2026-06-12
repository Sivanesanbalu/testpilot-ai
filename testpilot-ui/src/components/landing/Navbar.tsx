"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

const links = [
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "Demo", href: "#demo" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 inset-x-0 z-50 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="container mx-auto px-4">
        <nav
          className={`flex items-center justify-between rounded-2xl px-4 md:px-6 py-3 ${
            scrolled ? "glass-strong shadow-elegant" : ""
          }`}
        >
          <Link
            href="/"
            className="flex items-center gap-2"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>

            <span className="font-bold text-lg">
              TestPilot
              <span className="gradient-text">
                {" "}AI
              </span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-white transition"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link href="/login">
                Sign In
              </Link>
            </Button>

            <Button
              asChild
              className="bg-gradient-primary text-white"
            >
              <Link href="/signup">
                Get Started
              </Link>
            </Button>
          </div>

          <button
            className="md:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </nav>

        {open && (
          <div className="md:hidden mt-2 glass-strong rounded-xl p-4">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="block py-2"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}

            <div className="mt-4 flex flex-col gap-2">
              <Button asChild variant="ghost">
                <Link href="/login">
                  Sign In
                </Link>
              </Button>

              <Button
                asChild
                className="bg-gradient-primary text-white"
              >
                <Link href="/signup">
                  Get Started
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </motion.header>
  );
}