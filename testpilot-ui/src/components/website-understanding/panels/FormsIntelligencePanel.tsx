"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  FormInput,
  FileText,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Shield,
  Lock,
  User,
  Mail,
  Search,
  CreditCard,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  List,
  Hash,
  PenTool,
  FileWarning,
} from "lucide-react";
import type { FormIntelligence, AnalyzedForm, FormField, ValidationAnalysis, FormSecurityAnalysis, FormType } from "../enterprise-types";
import { EnterpriseSection, SeverityDot, MetricBar, StatusBadge } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface FormsIntelligencePanelProps {
  data: FormIntelligence;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// FORM TYPE ICONS
// ─────────────────────────────────────────────────────────────────────────

const formTypeIcons: Record<FormType, { icon: React.ElementType; color: string }> = {
  login: { icon: User, color: "text-blue-400 bg-blue-500/10" },
  registration: { icon: PenTool, color: "text-violet-400 bg-violet-500/10" },
  contact: { icon: MessageSquare, color: "text-emerald-400 bg-emerald-500/10" },
  checkout: { icon: CreditCard, color: "text-amber-400 bg-amber-500/10" },
  search: { icon: Search, color: "text-cyan-400 bg-cyan-500/10" },
  newsletter: { icon: Mail, color: "text-rose-400 bg-rose-500/10" },
  feedback: { icon: FileText, color: "text-orange-400 bg-orange-500/10" },
  unknown: { icon: FormInput, color: "text-muted-foreground bg-white/5" },
};

const formTypeLabels: Record<FormType, string> = {
  login: "Login",
  registration: "Registration",
  contact: "Contact",
  checkout: "Checkout",
  search: "Search",
  newsletter: "Newsletter",
  feedback: "Feedback",
  unknown: "Unknown",
};

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export function FormsIntelligencePanel({ data, expanded, onToggle }: FormsIntelligencePanelProps) {
  const [selectedFormIdx, setSelectedFormIdx] = useState<number | null>(null);

  const {
    totalForms,
    forms,
    formTypeDistribution,
    fieldTypeDistribution,
    validationAnalysis,
    securityAnalysis,
    usabilityScore,
    recommendations,
  } = data;

  return (
    <EnterpriseSection
      icon={<FormInput className="size-4" />}
      title="Forms Intelligence"
      subtitle={`${totalForms} form${totalForms !== 1 ? "s" : ""} · ${forms.reduce((s, f) => s + f.fieldCount, 0)} fields`}
      color="indigo"
      expanded={expanded}
      onToggle={onToggle}
      badge={`${usabilityScore}% UX`}
    >
      <div className="space-y-6">

        {/* ── Header Metrics ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center gap-1">
            <FormInput className="size-4 text-violet-400" />
            <span className="text-xl font-bold text-white font-mono">{totalForms}</span>
            <span className="text-[10px] text-muted-foreground">Total Forms</span>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center gap-1">
            <List className="size-4 text-cyan-400" />
            <span className="text-xl font-bold text-white font-mono">{forms.reduce((s, f) => s + f.fieldCount, 0)}</span>
            <span className="text-[10px] text-muted-foreground">Total Fields</span>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center gap-1">
            <Shield className="size-4 text-amber-400" />
            <span className="text-xl font-bold text-white font-mono">{usabilityScore}%</span>
            <span className="text-[10px] text-muted-foreground">Usability Score</span>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 flex flex-col items-center gap-1">
            <Lock className="size-4 text-emerald-400" />
            <span className="text-xl font-bold text-white font-mono">
              {securityAnalysis.httpsForm ? "HTTPS" : "HTTP"}
            </span>
            <span className="text-[10px] text-muted-foreground">Form Security</span>
          </div>
        </div>

        {/* ── Form Type Distribution Bar Chart ── */}
        {Object.keys(formTypeDistribution).length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Hash className="size-4 text-violet-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Form Type Distribution</span>
            </div>
            <div className="space-y-1.5">
              {Object.entries(formTypeDistribution)
                .sort(([, a], [, b]) => b - a)
                .map(([type, count]) => {
                  const ft = type as FormType;
                  const info = formTypeIcons[ft] || formTypeIcons.unknown;
                  const pct = totalForms > 0 ? Math.round((count / totalForms) * 100) : 0;
                  return (
                    <div key={type} className="flex items-center gap-2">
                      <span className={cn("size-6 rounded flex items-center justify-center shrink-0", info.color)}>
                        <info.icon className="size-3" />
                      </span>
                      <span className="text-xs text-white/70 w-24 shrink-0">{formTypeLabels[ft] || type}</span>
                      <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-white/50 w-8 text-right">{count}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ── Field Type Distribution ── */}
        {Object.keys(fieldTypeDistribution).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[10px] text-muted-foreground mr-1 self-center">Field Types:</span>
            {Object.entries(fieldTypeDistribution)
              .sort(([, a], [, b]) => b - a)
              .map(([type, count]) => (
                <span key={type} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/70 border border-white/10">
                  {type}: {count}
                </span>
              ))}
          </div>
        )}

        {/* ── Security Analysis ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="size-4 text-amber-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Security Analysis</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <SecurityCheck label="HTTPS Form" ok={securityAnalysis.httpsForm} />
            <SecurityCheck label="CSRF Protection" ok={securityAnalysis.csrfProtection} />
            <SecurityCheck label="Has CAPTCHA" ok={securityAnalysis.hasCaptcha} />
            <SecurityCheck label="Password Fields" ok={false} detail={securityAnalysis.passwordFieldPresent ? `${securityAnalysis.sensitiveFieldCount} found` : "None"} />
          </div>
          {securityAnalysis.creditCardFieldPresent && (
            <div className="flex items-center gap-2 text-[11px] text-amber-300 bg-amber-500/10 rounded-lg px-3 py-2 border border-amber-500/20">
              <AlertTriangle className="size-3.5 shrink-0" />
              Credit card fields detected — ensure PCI DSS compliance
            </div>
          )}
        </div>

        {/* ── Validation Analysis ── */}
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <FileWarning className="size-4 text-cyan-400" />
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Validation Analysis</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground">Client-side:</span>
              <StatusBadge status={validationAnalysis.hasClientValidation ? "pass" : "fail"} label={validationAnalysis.hasClientValidation ? "Present" : "Missing"} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground">Server-side:</span>
              <StatusBadge status={validationAnalysis.hasServerValidation ? "pass" : "fail"} label={validationAnalysis.hasServerValidation ? "Present" : "Missing"} />
            </div>
          </div>
          {validationAnalysis.missingValidation.length > 0 && (
            <div className="space-y-1">
              <span className="text-[10px] text-rose-300 font-semibold">Missing Validation:</span>
              {validationAnalysis.missingValidation.map((mv, i) => (
                <div key={i} className="flex items-start gap-2 text-[11px] text-muted-foreground">
                  <XCircle className="size-3 text-rose-400 shrink-0 mt-0.5" />
                  {mv}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Individual Forms ── */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <FormInput className="size-4 text-indigo-400" />
            <span className="text-sm font-semibold text-white">Individual Forms</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {forms.length}
            </span>
          </div>

          {forms.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
              <Eye className="size-4" />
              <span>No forms detected on crawled pages</span>
            </div>
          ) : (
            <div className="grid gap-3">
              {forms.map((form, idx) => {
                const ft = form.formType as FormType;
                const info = formTypeIcons[ft] || formTypeIcons.unknown;
                const isSelected = selectedFormIdx === idx;

                return (
                  <div
                    key={idx}
                    className={cn(
                      "rounded-xl border transition-all",
                      isSelected ? "bg-white/[0.03] border-white/10" : "bg-white/[0.02] border-white/5 hover:bg-white/[0.03]"
                    )}
                  >
                    {/* Header */}
                    <div
                      className="flex items-center gap-3 p-3 cursor-pointer"
                      onClick={() => setSelectedFormIdx(isSelected ? null : idx)}
                    >
                      <span className={cn("size-8 rounded-lg flex items-center justify-center shrink-0", info.color)}>
                        <info.icon className="size-4" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-semibold text-white block truncate">{form.name}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {form.fieldCount} fields · {form.method || "N/A"} · {form.action ? "action set" : "no action"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "text-[10px] px-2 py-0.5 rounded-full font-semibold",
                          form.hasValidation ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
                        )}>
                          {form.hasValidation ? "Validated" : "No Validation"}
                        </span>
                        {form.hasCsrf && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300">CSRF</span>
                        )}
                      </div>
                      {isSelected ? (
                        <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                      ) : (
                        <ChevronRight className="size-3.5 text-muted-foreground shrink-0" />
                      )}
                    </div>

                    {/* Expanded body */}
                    {isSelected && (
                      <div className="px-3 pb-4 border-t border-white/5 pt-3 space-y-3">
                        {/* Fields table */}
                        {form.fields.length > 0 && (
                          <div className="overflow-x-auto rounded-lg border border-white/5">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="bg-white/[0.03]">
                                  <th className="text-left px-2 py-1.5 text-muted-foreground font-semibold">Name</th>
                                  <th className="text-left px-2 py-1.5 text-muted-foreground font-semibold">Type</th>
                                  <th className="text-center px-2 py-1.5 text-muted-foreground font-semibold">Required</th>
                                  <th className="text-center px-2 py-1.5 text-muted-foreground font-semibold">Label</th>
                                  <th className="text-left px-2 py-1.5 text-muted-foreground font-semibold">Placeholder</th>
                                  <th className="text-left px-2 py-1.5 text-muted-foreground font-semibold">Validation</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                {form.fields.map((field, fi) => (
                                  <tr key={fi} className="hover:bg-white/[0.02]">
                                    <td className="px-2 py-2 font-mono text-white/80">{field.name}</td>
                                    <td className="px-2 py-2 text-muted-foreground">{field.type}</td>
                                    <td className="px-2 py-2 text-center">
                                      {field.required ? (
                                        <CheckCircle2 className="size-3.5 text-rose-400 inline" />
                                      ) : (
                                        <MinusIcon className="size-3.5 text-muted-foreground inline" />
                                      )}
                                    </td>
                                    <td className="px-2 py-2 text-center">
                                      {field.hasLabel ? (
                                        <CheckCircle2 className="size-3.5 text-emerald-400 inline" />
                                      ) : (
                                        <XCircle className="size-3.5 text-rose-400 inline" />
                                      )}
                                    </td>
                                    <td className="px-2 py-2 text-muted-foreground truncate max-w-[120px]">
                                      {field.placeholder || "—"}
                                    </td>
                                    <td className="px-2 py-2">
                                      {field.validationRules.length > 0 ? (
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300">
                                          {field.validationRules.length} rule{field.validationRules.length > 1 ? "s" : ""}
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-muted-foreground">None</span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Form-level attributes */}
                        <div className="flex flex-wrap gap-2">
                          <FormAttribute label="Action" value={form.action || "Not set"} />
                          <FormAttribute label="Method" value={form.method || "N/A"} />
                          <FormAttribute label="Submit Button" value={form.hasSubmit ? "Present" : "Missing"} ok={form.hasSubmit} />
                          <FormAttribute label="Is Secure" value={form.isSecure ? "Yes" : "No"} ok={form.isSecure} />
                          <FormAttribute label="Usability Score" value={`${form.usabilityScore}%`} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Recommendations ── */}
        {recommendations.length > 0 && (
          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-400" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Recommendations</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">{recommendations.length}</span>
            </div>
            <ul className="space-y-1.5">
              {recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="size-5 rounded-full bg-indigo-500/15 text-indigo-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

      </div>
    </EnterpriseSection>
  );
}

export default FormsIntelligencePanel;

// ─────────────────────────────────────────────────────────────────────────
// INTERNAL SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────

function SecurityCheck({ label, ok, detail }: { label: string; ok: boolean; detail?: string }) {
  return (
    <div className="rounded-lg bg-white/[0.02] border border-white/5 p-2.5">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-muted-foreground">{label}</span>
        {ok ? (
          <CheckCircle2 className="size-3 text-emerald-400" />
        ) : (
          <XCircle className="size-3 text-rose-400" />
        )}
      </div>
      {detail ? (
        <span className="text-xs font-mono text-white/70">{detail}</span>
      ) : (
        <span className={cn("text-xs font-semibold", ok ? "text-emerald-300" : "text-rose-300")}>
          {ok ? "Yes" : "No"}
        </span>
      )}
    </div>
  );
}

function FormAttribute({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="rounded-lg bg-white/[0.02] border border-white/5 px-2.5 py-1.5">
      <span className="text-[10px] text-muted-foreground block">{label}</span>
      <span className={cn(
        "text-xs font-mono",
        ok !== undefined ? (ok ? "text-emerald-300" : "text-rose-300") : "text-white/70"
      )}>{value}</span>
    </div>
  );
}

function MinusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
