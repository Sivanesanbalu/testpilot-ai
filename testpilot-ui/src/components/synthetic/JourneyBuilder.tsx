"use client";

import { useState } from "react";
import { motion, Reorder } from "framer-motion";
import {
  Globe,
  MousePointerClick,
  Type,
  Send,
  Eye,
  CheckSquare,
  Link,
  Camera,
  Beaker,
  FileDown,
  Plus,
  Trash2,
  GripVertical,
  Play,
  ArrowDown,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { JourneyBuilderStep, JourneyStepType } from "@/types/synthetic-monitoring";

const STEP_CONFIG: { type: JourneyStepType; icon: any; color: string; bg: string }[] = [
  { type: "Open URL", icon: Globe, color: "text-cyan-400", bg: "bg-cyan-500/10" },
  { type: "Click Element", icon: MousePointerClick, color: "text-blue-400", bg: "bg-blue-500/10" },
  { type: "Fill Input", icon: Type, color: "text-violet-400", bg: "bg-violet-500/10" },
  { type: "Submit Form", icon: Send, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { type: "Wait For Element", icon: Eye, color: "text-amber-400", bg: "bg-amber-500/10" },
  { type: "Verify Text", icon: CheckSquare, color: "text-lime-400", bg: "bg-lime-500/10" },
  { type: "Verify URL", icon: Link, color: "text-purple-400", bg: "bg-purple-500/10" },
  { type: "Screenshot", icon: Camera, color: "text-pink-400", bg: "bg-pink-500/10" },
  { type: "API Validation", icon: Beaker, color: "text-orange-400", bg: "bg-orange-500/10" },
  { type: "File Download Validation", icon: FileDown, color: "text-rose-400", bg: "bg-rose-500/10" },
];

const DEFAULT_STEPS: JourneyBuilderStep[] = [
  { id: "step-1", stepType: "Open URL", label: "Homepage", config: { url: "https://example.com" } },
  { id: "step-2", stepType: "Click Element", label: "Login", config: { selector: "#login-btn" } },
  { id: "step-3", stepType: "Submit Form", label: "Generate Report", config: { selector: "#report-form" } },
  { id: "step-4", stepType: "File Download Validation", label: "Download PDF", config: { expectedFileType: ".pdf" } },
];

export function JourneyBuilder() {
  const [steps, setSteps] = useState<JourneyBuilderStep[]>(DEFAULT_STEPS);
  const [showStepPicker, setShowStepPicker] = useState(false);

  const addStep = (type: JourneyStepType) => {
    const newStep: JourneyBuilderStep = {
      id: `step-${Date.now()}`,
      stepType: type,
      label: type,
      config: {},
    };
    setSteps([...steps, newStep]);
    setShowStepPicker(false);
  };

  const removeStep = (id: string) => {
    setSteps(steps.filter((s) => s.id !== id));
  };

  const updateLabel = (id: string, label: string) => {
    setSteps(steps.map((s) => (s.id === id ? { ...s, label } : s)));
  };

  return (
    <div className="bg-[#111] border border-white/10 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10">
            <Save className="w-4 h-4 text-cyan-400" />
          </div>
          <h2 className="text-lg font-semibold">Create Synthetic Journey</h2>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors border border-emerald-500/20">
            <Play className="w-3.5 h-3.5" />
            Run
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors border border-cyan-500/20">
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
        </div>
      </div>

      <div className="p-5">
        {/* Visual Flow */}
        <div className="space-y-2">
          <Reorder.Group axis="y" values={steps} onReorder={setSteps} className="space-y-2">
            {steps.map((step, idx) => {
              const config = STEP_CONFIG.find((c) => c.type === step.stepType);
              const Icon = config?.icon || Globe;
              return (
                <Reorder.Item key={step.id} value={step} className="relative">
                  <motion.div
                    layout
                    className="flex items-center gap-3 bg-[#0a0a0a] border border-white/10 rounded-xl p-3 group hover:border-cyan-500/30 transition-colors"
                  >
                    {/* Drag handle */}
                    <div className="cursor-grab active:cursor-grabbing text-white/20 hover:text-white/50 transition-colors">
                      <GripVertical className="w-4 h-4" />
                    </div>

                    {/* Step number */}
                    <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-bold text-white/40 shrink-0">
                      {idx + 1}
                    </div>

                    {/* Icon */}
                    <div className={cn("p-1.5 rounded-lg shrink-0", config?.bg)}>
                      <Icon className={cn("w-4 h-4", config?.color)} />
                    </div>

                    {/* Label */}
                    <input
                      value={step.label}
                      onChange={(e) => updateLabel(step.id, e.target.value)}
                      className="flex-1 bg-transparent text-sm font-medium text-white/80 border-none outline-none focus:text-white placeholder:text-white/20"
                      placeholder="Step name..."
                    />

                    {/* Step type badge */}
                    <span className="text-[10px] text-muted-foreground px-2 py-0.5 rounded bg-white/5 border border-white/5">
                      {step.stepType}
                    </span>

                    {/* Remove */}
                    <button
                      onClick={() => removeStep(step.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-red-400/50 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>

                  {/* Arrow down connector */}
                  {idx < steps.length - 1 && (
                    <div className="flex justify-center py-1">
                      <ArrowDown className="w-4 h-4 text-white/10" />
                    </div>
                  )}
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        </div>

        {/* Add Step Button */}
        <div className="relative mt-4">
          <motion.button
            onClick={() => setShowStepPicker(!showStepPicker)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-white/10 hover:border-cyan-500/30 text-white/30 hover:text-cyan-400 transition-all bg-white/[0.02] hover:bg-cyan-500/5"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Add Step</span>
          </motion.button>

          {/* Step Picker Dropdown */}
          {showStepPicker && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute left-0 right-0 bottom-full mb-2 bg-[#1a1a1a] border border-white/10 rounded-xl p-3 grid grid-cols-2 gap-2 shadow-2xl z-10"
            >
              {STEP_CONFIG.map((step) => {
                const Icon = step.icon;
                return (
                  <button
                    key={step.type}
                    onClick={() => addStep(step.type)}
                    className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-white/5 transition-colors text-left"
                  >
                    <div className={cn("p-1.5 rounded-lg shrink-0", step.bg)}>
                      <Icon className={cn("w-3.5 h-3.5", step.color)} />
                    </div>
                    <span className="text-xs font-medium text-white/70">{step.type}</span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Visual Flow Preview */}
        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-xs font-medium text-muted-foreground mb-3">Visual Flow Preview</p>
          <div className="flex flex-wrap items-center gap-2">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-xs font-medium text-cyan-400">
                  {step.label}
                </div>
                {idx < steps.length - 1 && (
                  <ArrowDown className="w-3.5 h-3.5 text-white/20 rotate-[-90deg]" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
