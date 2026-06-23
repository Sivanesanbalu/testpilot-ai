"use client";

import { useMemo } from "react";
import {
  Code2,
  Layout,
  Server,
  BarChart3,
  CreditCard,
  Wifi,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TechStackDetection, DetectedTechnology } from "../enterprise-types";
import { EnterpriseSection, MetricBar } from "../enterprise-shared";

// ─────────────────────────────────────────────────────────────────────────
// PROPS
// ─────────────────────────────────────────────────────────────────────────

interface TechStackPanelProps {
  data: TechStackDetection;
  expanded: boolean;
  onToggle: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// CATEGORY GROUP CONFIG
// ─────────────────────────────────────────────────────────────────────────

interface CategoryGroup {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  technologies: DetectedTechnology[];
}

// ─────────────────────────────────────────────────────────────────────────
// TECHNOLOGY CARD
// ─────────────────────────────────────────────────────────────────────────

function TechCard({ tech }: { tech: DetectedTechnology }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 hover:bg-white/[0.06] transition-colors">
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <span className="text-xl shrink-0 leading-none">{tech.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-white truncate">{tech.name}</span>
            {tech.version && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/10 font-mono">
                v{tech.version}
              </span>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground capitalize">{tech.category.replace(/-/g, " ")}</span>
        </div>
      </div>

      {/* Confidence */}
      <MetricBar
        label="Confidence"
        value={Math.round(tech.confidence * 100)}
        maxValue={100}
      />

      {/* Evidence */}
      {tech.evidence.length > 0 && (
        <ul className="mt-2 space-y-0.5">
          {tech.evidence.slice(0, 3).map((ev, i) => (
            <li key={i} className="text-[10px] text-muted-foreground flex items-start gap-1.5">
              <span className="text-[8px] text-white/20 mt-0.5 shrink-0">•</span>
              <span className="truncate">{ev}</span>
            </li>
          ))}
          {tech.evidence.length > 3 && (
            <li className="text-[10px] text-muted-foreground/60 pl-3.5">
              +{tech.evidence.length - 3} more
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// CATEGORY SECTION
// ─────────────────────────────────────────────────────────────────────────

function CategorySection({
  group,
}: {
  group: CategoryGroup;
}) {
  if (group.technologies.length === 0) return null;

  return (
    <div className="space-y-3">
      {/* Section header */}
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "size-7 rounded-lg flex items-center justify-center shrink-0",
            group.color === "violet" && "bg-violet-500/15 text-violet-300",
            group.color === "blue" && "bg-blue-500/15 text-blue-300",
            group.color === "cyan" && "bg-cyan-500/15 text-cyan-300",
            group.color === "amber" && "bg-amber-500/15 text-amber-300",
            group.color === "emerald" && "bg-emerald-500/15 text-emerald-300",
          )}
        >
          {group.icon}
        </span>
        <span className="text-sm font-semibold text-white">{group.title}</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">
          {group.technologies.length}
        </span>
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {group.technologies.map((tech, i) => (
          <TechCard key={`${tech.name}-${i}`} tech={tech} />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────

export default function TechStackPanel({
  data,
  expanded,
  onToggle,
}: TechStackPanelProps) {
  // Build category groups from the data
  const groups: CategoryGroup[] = useMemo(() => {
    const result: CategoryGroup[] = [];

    // Frameworks & Libraries
    const frameworksAndLibs = [
      ...(data.frameworks || []),
      ...(data.libraries || []),
    ];
    if (frameworksAndLibs.length > 0) {
      result.push({
        id: "frameworks-libraries",
        title: "Frameworks & Libraries",
        icon: <Code2 className="size-4" />,
        color: "violet",
        technologies: frameworksAndLibs,
      });
    }

    // Content Management (CMS)
    if (data.cms && data.cms.length > 0) {
      result.push({
        id: "cms",
        title: "Content Management (CMS)",
        icon: <Layout className="size-4" />,
        color: "blue",
        technologies: data.cms,
      });
    }

    // Servers & Infrastructure
    const serversAndInfra = [
      ...(data.servers || []),
      ...(data.hosting || []),
    ];
    if (serversAndInfra.length > 0) {
      result.push({
        id: "servers-infrastructure",
        title: "Servers & Infrastructure",
        icon: <Server className="size-4" />,
        color: "cyan",
        technologies: serversAndInfra,
      });
    }

    // Analytics & Tracking
    if (data.analytics && data.analytics.length > 0) {
      result.push({
        id: "analytics",
        title: "Analytics & Tracking",
        icon: <BarChart3 className="size-4" />,
        color: "amber",
        technologies: data.analytics,
      });
    }

    // Payments & Commerce
    if (data.payments && data.payments.length > 0) {
      result.push({
        id: "payments",
        title: "Payments & Commerce",
        icon: <CreditCard className="size-4" />,
        color: "emerald",
        technologies: data.payments,
      });
    }

    return result;
  }, [data]);

  const totalTechnologies = data.all?.length ?? 0;

  return (
    <EnterpriseSection
      icon={<Wifi className="size-4" />}
      title="Tech Stack"
      subtitle={totalTechnologies > 0 ? `${totalTechnologies} technologies detected` : "No technologies detected"}
      color="blue"
      expanded={expanded}
      onToggle={onToggle}
      badge={totalTechnologies > 0 ? `${totalTechnologies} techs` : undefined}
    >
      {totalTechnologies === 0 ? (
        // Empty state
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Wifi className="size-10 text-white/10 mb-3" />
          <span className="text-sm font-medium text-muted-foreground">
            No technologies detected
          </span>
          <span className="text-xs text-muted-foreground/60 mt-1 max-w-xs">
            The scan could not identify any technologies on this website. Try
            re-running the analysis.
          </span>
        </div>
      ) : (
        // Category sections
        <div className="space-y-6">
          {/* Summary stat */}
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3">
            <Wifi className="size-5 text-blue-300 shrink-0" />
            <span className="text-sm text-white/90 font-semibold">
              {totalTechnologies} technologie{totalTechnologies !== 1 ? "s" : ""} detected
            </span>
          </div>

          {groups.map((group) => (
            <CategorySection key={group.id} group={group} />
          ))}
        </div>
      )}
    </EnterpriseSection>
  );
}

// Named export for consistency
export { TechStackPanel };