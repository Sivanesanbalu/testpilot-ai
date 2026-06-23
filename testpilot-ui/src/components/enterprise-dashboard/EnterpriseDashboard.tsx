import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { BusinessIntelligenceDashboard } from './BusinessIntelligenceDashboard';
import { AIReasoningEngine } from './AIReasoningEngine';
import { ReleaseReadinessDashboard } from './ReleaseReadinessDashboard';
import { CoverageIntelligence } from './CoverageIntelligence';
import { TechnologyIntelligence } from './TechnologyIntelligence';
import { EnterpriseScorecard } from './EnterpriseScorecard';
import { AutonomousQAPlanner } from './AutonomousQAPlanner';
import { BusinessImpactAnalysis } from './BusinessImpactAnalysis';
import { EnterpriseDashboardLayout } from './EnterpriseDashboardLayout';
import { Globe, Brain, Rocket, Target, Database, Shield, TrendingUp, AlertTriangle } from 'lucide-react';

interface EnterpriseDashboardProps {
  initialUrl?: string;
}

export function EnterpriseDashboard({ initialUrl }: EnterpriseDashboardProps) {
  const [activeModule, setActiveModule] = useState<string>('business-intelligence');
  const [loading, setLoading] = useState<boolean>(true);
  
  // Simulate loading data
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);

  const modules = [
    { id: 'business-intelligence', label: 'Business Intelligence', icon: <Globe className="size-4" />, color: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
    { id: 'ai-reasoning', label: 'AI Reasoning Engine', icon: <Brain className="size-4" />, color: 'bg-violet-500/15 text-violet-300 border-violet-500/30' },
    { id: 'release-readiness', label: 'Release Readiness', icon: <Rocket className="size-4" />, color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    { id: 'coverage-intelligence', label: 'Coverage Intelligence', icon: <Target className="size-4" />, color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    { id: 'technology-intelligence', label: 'Technology Intelligence', icon: <Database className="size-4" />, color: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
    { id: 'enterprise-scorecard', label: 'Enterprise Scorecard', icon: <Shield className="size-4" />, color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
    { id: 'autonomous-qa', label: 'Autonomous QA Planner', icon: <TrendingUp className="size-4" />, color: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
    { id: 'business-impact', label: 'Business Impact Analysis', icon: <AlertTriangle className="size-4" />, color: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
  ];

  const renderModule = () => {
    switch (activeModule) {
      case 'business-intelligence':
        return <BusinessIntelligenceDashboard initialUrl={initialUrl} />;
      case 'ai-reasoning':
        return <AIReasoningEngine initialUrl={initialUrl} />;
      case 'release-readiness':
        return <ReleaseReadinessDashboard initialUrl={initialUrl} />;
      case 'coverage-intelligence':
        return <CoverageIntelligence initialUrl={initialUrl} />;
      case 'technology-intelligence':
        return <TechnologyIntelligence initialUrl={initialUrl} />;
      case 'enterprise-scorecard':
        return <EnterpriseScorecard initialUrl={initialUrl} />;
      case 'autonomous-qa':
        return <AutonomousQAPlanner initialUrl={initialUrl} />;
      case 'business-impact':
        return <BusinessImpactAnalysis initialUrl={initialUrl} />;
      default:
        return <BusinessIntelligenceDashboard initialUrl={initialUrl} />;
    }
  };

  return (
    <EnterpriseDashboardLayout
      title="Enterprise AI QA Platform"
      description="Comprehensive enterprise-grade quality assurance and intelligence platform"
      actions={
        <div className="flex items-center gap-2">
          <div className="flex flex-wrap gap-1">
            {modules.map((module) => (
              <button
                key={module.id}
                onClick={() => setActiveModule(module.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all",
                  activeModule === module.id
                    ? `${module.color} border ${module.color.split(' ')[0].replace('bg-', 'border-')} shadow-sm`
                    : "bg-white/5 text-muted-foreground border border-white/10 hover:bg-white/10"
                )}
              >
                {module.icon}
                {module.label}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {loading ? (
        <div className="col-span-3 flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500 mx-auto mb-4"></div>
            <p className="text-white/70">Loading enterprise intelligence dashboard...</p>
          </div>
        </div>
      ) : (
        <div className="col-span-3">
          {renderModule()}
        </div>
      )}
    </EnterpriseDashboardLayout>
  );
}
