"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, ChevronDown, ChevronUp, MapPin, CheckCircle, XCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GeoRegion } from "@/types/synthetic-monitoring";

interface Props {
  data: GeoRegion[];
}

const COUNTRY_COORDS: Record<string, { x: number; y: number }> = {
  India: { x: 72, y: 48 },
  USA: { x: 18, y: 35 },
  Germany: { x: 50, y: 22 },
  Singapore: { x: 78, y: 56 },
  UK: { x: 48, y: 18 },
};

function WorldMapDot({ country, flag, successRate, x, y, isActive, onClick }: {
  country: string;
  flag: string;
  successRate: number;
  x: number;
  y: number;
  isActive: boolean;
  onClick: () => void;
}) {
  const isHealthy = successRate >= 99;
  const dotColor = isHealthy ? "bg-emerald-500" : successRate >= 95 ? "bg-yellow-500" : "bg-red-500";

  return (
    <motion.button
      onClick={onClick}
      className="absolute cursor-pointer"
      style={{ left: `${x}%`, top: `${y}%` }}
      whileHover={{ scale: 1.3 }}
      whileTap={{ scale: 0.9 }}
    >
      <div className="relative flex items-center justify-center">
        <span className={cn(
          "w-3.5 h-3.5 rounded-full border-2 border-[#0a0a0a] shadow-lg",
          dotColor,
          isActive && "ring-2 ring-cyan-400 ring-offset-1 ring-offset-[#0a0a0a]"
        )} />
        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-medium whitespace-nowrap text-white/70">
          {flag}
        </span>
      </div>
    </motion.button>
  );
}

function RegionCard({ region, isExpanded, onToggle }: {
  region: GeoRegion;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const isHealthy = region.successRate >= 99;

  return (
    <motion.div
      layout
      className="bg-[#111] border border-white/10 rounded-xl overflow-hidden"
    >
      <motion.button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
        whileHover={{ backgroundColor: "rgba(255,255,255,0.03)" }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{region.flag}</span>
          <div className="text-left">
            <h3 className="font-semibold text-sm text-white/90">{region.country}</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">{region.lastExecution}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className={cn(
              "text-sm font-bold",
              isHealthy ? "text-emerald-400" : region.successRate >= 95 ? "text-yellow-400" : "text-red-400"
            )}>
              {region.successRate}%
            </p>
            <p className="text-[10px] text-muted-foreground">Success</p>
          </div>

          <div className="text-right">
            <p className="text-sm font-bold text-cyan-400">{region.latency}</p>
            <p className="text-[10px] text-muted-foreground">Latency</p>
          </div>

          <div className="text-right">
            <p className="text-sm font-bold text-red-400">{region.failedRuns}</p>
            <p className="text-[10px] text-muted-foreground">Failed</p>
          </div>

          <div className="text-white/40">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2 border-t border-white/5">
              <p className="text-[11px] font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                <MapPin className="w-3 h-3" />
                Cities
              </p>
              <div className="space-y-2">
                {region.cities.map((city) => (
                  <div
                    key={city.name}
                    className="flex items-center justify-between bg-white/[0.02] rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        city.successRate >= 99 ? "bg-emerald-500" :
                        city.successRate >= 95 ? "bg-yellow-500" : "bg-red-500"
                      )} />
                      <span className="text-sm text-white/80">{city.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={cn(
                        "text-xs font-medium",
                        city.successRate >= 99 ? "text-emerald-400" :
                        city.successRate >= 95 ? "text-yellow-400" : "text-red-400"
                      )}>
                        {city.successRate}%
                      </span>
                      <span className="text-xs text-cyan-400 font-medium">{city.latency}</span>
                      {city.failedRuns > 0 && (
                        <span className="text-xs text-red-400/80">{city.failedRuns} failed</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function GeoExecutionMonitoring({ data }: Props) {
  const [expandedCountry, setExpandedCountry] = useState<string | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  const toggleCountry = (country: string) => {
    setExpandedCountry(expandedCountry === country ? null : country);
  };

  const activeCoords = expandedCountry ? COUNTRY_COORDS[expandedCountry] : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <Globe className="w-5 h-5 text-cyan-500" />
        <h2 className="text-lg font-semibold text-white/90">Geo Execution Monitoring</h2>
      </div>

      {/* World Map Visual */}
      <div className="bg-[#111] border border-white/10 rounded-xl p-5 relative">
        {/* Map background */}
        <div className="relative w-full" style={{ aspectRatio: "2/1" }}>
          {/* Grid lines */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="20" height="10" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.3" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          {/* Continent outlines (simplified) */}
          <svg className="absolute inset-0 w-full h-full text-white/5" viewBox="0 0 200 100" fill="none" stroke="currentColor" strokeWidth="0.4">
            {/* North America */}
            <path d="M15 30 L25 25 L30 28 L32 35 L28 42 L20 45 L15 40 Z" />
            {/* Europe */}
            <path d="M45 20 L52 18 L55 22 L53 28 L48 30 L44 27 Z" />
            {/* Asia */}
            <path d="M55 22 L65 18 L75 20 L78 28 L75 35 L68 38 L60 36 L55 30 Z" />
            {/* Southeast Asia */}
            <path d="M72 48 L78 45 L82 50 L80 55 L75 56 L70 52 Z" />
            {/* UK */}
            <path d="M46 16 L49 14 L51 16 L50 19 L47 20 Z" />
          </svg>

          {/* Country Dots */}
          {data.map((region) => {
            const coords = COUNTRY_COORDS[region.country];
            if (!coords) return null;
            return (
              <WorldMapDot
                key={region.country}
                country={region.country}
                flag={region.flag}
                successRate={region.successRate}
                x={coords.x}
                y={coords.y}
                isActive={expandedCountry === region.country}
                onClick={() => toggleCountry(region.country)}
              />
            );
          })}

          {/* Legend */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-4 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{'Healthy (>99%)'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              <span>Warning (95-99%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span>{'Critical (<95%)'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Region List */}
      <div className="space-y-2">
        {data.map((region) => (
          <RegionCard
            key={region.country}
            region={region}
            isExpanded={expandedCountry === region.country}
            onToggle={() => toggleCountry(region.country)}
          />
        ))}
      </div>
    </div>
  );
}
