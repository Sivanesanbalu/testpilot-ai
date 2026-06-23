"use client";

import { useState, useEffect } from "react";

export function useBotAnimation() {
  const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/animations/ai-bot.json");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setAnimationData(data);
        }
      } catch (err) {
        console.warn("Failed to load bot animation, using SVG fallback", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { animationData, isLoading };
}
