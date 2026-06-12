"use client";

import { useEffect, useState } from "react";
import { Search, ChevronDown, Command, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

import { auth } from "@/lib/firebase";
import { logout } from "@/lib/auth";

export function Topbar() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe =
      auth.onAuthStateChanged(
        (currentUser) => {
          setUser(currentUser);
        }
      );

    return () => unsubscribe();
  }, []);

  const initials =
    user?.displayName
      ? user.displayName
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : user?.email
          ?.charAt(0)
          .toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-20 glass-strong border-b border-border backdrop-blur-xl">
      <div className="flex items-center justify-between px-6 lg:px-8 h-16 gap-4">

        {/* Left Section */}

        <div className="flex items-center gap-4 flex-1">

          {/* Workspace */}

          <div className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-xl glass">
            <div className="size-2 rounded-full bg-green-500 animate-pulse" />

            <span className="text-sm font-medium">
              TestPilot Workspace
            </span>
          </div>

          {/* Search */}

          <div className="flex-1 max-w-2xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />

            <input
              placeholder="Search projects, reports, tests..."
              className="w-full h-11 pl-10 pr-20 rounded-xl bg-input/30 border border-border focus:border-primary/60 focus:ring-2 focus:ring-primary/20 outline-none text-sm transition"
            />

            <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-1 text-[11px] text-muted-foreground">
              <Command className="size-3" />
              K
            </div>
          </div>

        </div>

        {/* Right Section */}

        <div className="flex items-center gap-3">

          {/* AI Status */}

          <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <span className="size-2 rounded-full bg-purple-500 animate-pulse" />

            <span className="text-xs font-medium text-purple-400">
              AI Active
            </span>
          </div>

          {/* New Test */}

          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ y: -1 }}
            onClick={() => router.push("/projects")}
            className="hidden md:flex items-center gap-2 px-4 h-10 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium shadow-lg"
          >
            <Plus className="size-4" />
            New Test
          </motion.button>

          {/* User */}

          <div className="relative flex items-center gap-2">

            <button
              onClick={() =>
                setMenuOpen(!menuOpen)
              }
              className="flex items-center gap-3 px-2 py-1 rounded-xl glass hover:border-primary/40 transition"
            >

              <div className="size-9 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 flex items-center justify-center text-sm font-semibold text-white">
                {initials}
              </div>

              <div className="hidden md:block text-left">

                <div className="text-sm font-medium">
                  {user?.displayName ||
                    user?.email ||
                    "Guest User"}
                </div>

                <div className="text-xs text-muted-foreground">
                  Authenticated User
                </div>

              </div>

              <ChevronDown className="size-4 text-muted-foreground" />

            </button>

            {menuOpen && user && (
              <div className="absolute top-14 right-0 w-36 rounded-xl border border-border bg-background shadow-xl p-2 z-50">

                <button
                  onClick={async () => {
                    await logout();
                    router.push("/login");
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-red-500 hover:bg-red-500/10"
                >
                  Logout
                </button>

              </div>
            )}

          </div>

        </div>

      </div>
    </header>
  );
}