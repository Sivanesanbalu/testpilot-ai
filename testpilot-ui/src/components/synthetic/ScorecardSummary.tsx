"use client";

import { motion } from "framer-motion";
import { CheckCircle, AlertTriangle, XCircle, Layers } from "lucide-react";
import type { SyntheticScorecard } from "@/types/synthetic-monitoring";

interface Props {
  data: SyntheticScorecard;
}

export function ScorecardSummary({ data }: Props) {
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      className="bg-[#111] border border-white/10 rounded-xl p-5"
    >
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-cyan-500" />
        Synthetic Execution Scorecard
      </h2>
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-center">
          <CheckCircle className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-emerald-400">{data.healthy}</p>
          <p className="text-[10px] text-muted-foreground">Healthy</p>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 text-center">
          <AlertTriangle className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-yellow-400">{data.warning}</p>
          <p className="text-[10px] text-muted-foreground">Warning</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-center">
          <XCircle className="w-5 h-5 text-red-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-red-400">{data.failed}</p>
          <p className="text-[10px] text-muted-foreground">Failed</p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-center">
          <Layers className="w-5 h-5 text-blue-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-blue-400">{data.totalJourneys}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </div>
      </div>
    </motion.div>
  );
}
