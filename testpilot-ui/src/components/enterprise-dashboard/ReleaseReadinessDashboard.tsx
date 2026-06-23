import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ReleaseReadinessData, ReadinessDimension, ReadinessCheck, ReadinessGate, ReadinessBlocker } from './enterprise-dashboard-types';
import { Rocket, Shield, Gauge, TrendingUp, AlertTriangle, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Users, Globe, Wifi, WifiOff, Clock, Hash, List, BookOpen, Lightbulb, FileWarning, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Gauge, UserCheck, TrendingUp, CircleDot, ClipboardList, Sparkles, PieChart, SlidersHorizontal, Camera, Brain, ClipboardCheck, FileText, Shield, Target, Layers, Search, MapPin, Image, Link, FormInput, Table, Square, Type, Eye, ShoppingCart, CreditCard, LogIn, MessageSquare, Route, Zap, AlertTriangle, ChevronRight, Bot, Bug, ExternalLink, Activity, BarChart3, Users, Globe, Wifi, WifiOff, Clock, Hash, List, BookOpen, Lightbulb, FileWarning, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Gauge, UserCheck, TrendingUp, CircleDot, ClipboardList, Accessibility, Lock, Monitor, Smartphone, Heart, Download, Sparkles, PieChart, SlidersHorizontal, Camera, Brain, ClipboardCheck } from 'lucide-react';

interface ReleaseReadinessDashboardProps {
  initialUrl?: string;
}

export function ReleaseReadinessDashboard({ initialUrl }: ReleaseReadinessDashboardProps) {
  const [data, setData] = useState<ReleaseReadinessData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Simulate API call
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockData: ReleaseReadinessData = {
        overallReadinessScore: 78,
        overallReadinessLevel: 'good',
        securityReadiness: {
          score: 85,
          level: 'excellent',
          status: 'pass',
          checks: [
            { name: 'HTTPS', status: 'pass', weight: 25, description: 'Site served over HTTPS', recommendation: 'Enable HTTPS' },
            { name: 'Security Headers', status: 'pass', weight: 25, description: 'CSP and security headers present', recommendation: 'Add CSP header' },
            { name: 'Vulnerabilities', status: 'pass', weight: 25, description: 'No critical vulnerabilities', recommendation: 'Fix detected issues' },
          ],
          summary: 'Security readiness is excellent (85/100)'
        },
        performanceReadiness: {
          score: 72,
          level: 'good',
          status: 'warn',
          checks: [
            { name: 'LCP', status: 'warn', weight: 30, description: 'LCP within threshold', recommendation: 'Optimize LCP' },
            { name: 'FCP', status: 'warn', weight: 30, description: 'FCP within threshold', recommendation: 'Optimize FCP' },
          ],
          summary: 'Performance readiness is good (72/100)'
        },
        accessibilityReadiness: {
          score: 88,
          level: 'excellent',
          status: 'pass',
          checks: [
            { name: 'Alt Text', status: 'pass', weight: 30, description: 'Images have alt text', recommendation: 'Add alt text' },
            { name: 'Form Labels', status: 'pass', weight: 30, description: 'Forms have labels', recommendation: 'Add form labels' },
          ],
          summary: 'Accessibility readiness is excellent (88/100)'
        },
        seoReadiness: {
          score: 65,
          level: 'needs-improvement',
          status: 'warn',
          checks: [
            { name: 'Meta Tags', status: 'fail', weight: 30, description: 'Meta title present', recommendation: 'Add meta title' },
            { name: 'Heading Structure', status: 'warn', weight: 30, description: 'H1 tags present', recommendation: 'Add H1' },
          ],
          summary: 'SEO readiness is needs-improvement (65/100)'
        },
        testCoverageReadiness: {
          score: 75,
          level: 'good',
          status: 'warn',
          checks: [
            { name: 'Test Cases Generated', status: 'warn', weight: 40, description: 'Sufficient test coverage', recommendation: 'Generate more test cases' },
          ],
          summary: 'Test Coverage readiness is good (75/100)'
        },
        productionReadinessScore: 82,
        gatingCriteria: [
          { name: 'excellent - Security readiness is excellent (85/100)', status: 'pass', required: false, description: 'Security readiness is excellent (85/100)' },
          { name: 'good - Performance readiness is good (72/100)', status: 'warn', required: false, description: 'Performance readiness is good (72/100)' },
          { name: 'excellent - Accessibility readiness is excellent (88/100)', status: 'pass', required: false, description: 'Accessibility readiness is excellent (88/100)' },
          { name: 'needs-improvement - SEO readiness is needs-improvement (65/100)', status: 'warn', required: true, description: 'SEO readiness is needs-improvement (65/100)' },
          { name: 'good - Test Coverage readiness is good (75/100)', status: 'warn', required: false, description: 'Test Coverage readiness is good (75/100)' },
        ],
        blockingItems: [
          { item: 'SEO', severity: 'critical', dimension: 'SEO', description: 'SEO readiness is needs-improvement (65/100)', action: 'Add meta title' },
        ],
        recommendations: [
          'Resolve all critical blockers before production release',
          'Gate: SEO readiness is needs-improvement (65/100)',
          'Run full regression suite before release',
          'Verify all critical user journeys',
        ],
        lastUpdated: new Date().toISOString(),
      };
      
      setData(mockData);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'excellent': return 'bg-green-500/15 text-green-300 border-green-500/30';
      case 'good': return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'needs-improvement': return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
      case 'critical': return 'bg-red-500/15 text-red-300 border-red-500/30';
      default: return 'bg-gray-500/15 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle2 className="size-4 text-green-400" />;
      case 'warn': return <AlertTriangle className="size-4 text-amber-400" />;
      case 'fail': return <XCircle className="size-4 text-red-400" />;
      default: return <MinusCircle className="size-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Release Readiness Dashboard</h2>
          <p className="text-white/60 mt-1">Assess production readiness across all critical dimensions</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-white/60">Overall Readiness</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-2xl font-bold ${getScoreColor(data?.overallReadinessScore || 0)}`}>
                {data?.overallReadinessScore || 0}/100
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getLevelColor(data?.overallReadinessLevel || 'critical')}`}>
                {data?.overallReadinessLevel || 'critical'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Readiness Score Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Security</p>
              <p className={`text-2xl font-bold mt-1 ${getScoreColor(data?.securityReadiness.score || 0)}`}>
                {data?.securityReadiness.score || 0}/100
              </p>
            </div>
            <Shield className="size-8 text-green-400" />
          </div>
          <div className="mt-3">
            <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(data?.securityReadiness.level || 'critical')}`}>
              {data?.securityReadiness.level || 'critical'}
            </span>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Performance</p>
              <p className={`text-2xl font-bold mt-1 ${getScoreColor(data?.performanceReadiness.score || 0)}`}>
                {data?.performanceReadiness.score || 0}/100
              </p>
            </div>
            <Gauge className="size-8 text-amber-400" />
          </div>
          <div className="mt-3">
            <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(data?.performanceReadiness.level || 'critical')}`}>
              {data?.performanceReadiness.level || 'critical'}
            </span>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Accessibility</p>
              <p className={`text-2xl font-bold mt-1 ${getScoreColor(data?.accessibilityReadiness.score || 0)}`}>
                {data?.accessibilityReadiness.score || 0}/100
              </p>
            </div>
            <Accessibility className="size-8 text-green-400" />
          </div>
          <div className="mt-3">
            <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(data?.accessibilityReadiness.level || 'critical')}`}>
              {data?.accessibilityReadiness.level || 'critical'}
            </span>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">SEO</p>
              <p className={`text-2xl font-bold mt-1 ${getScoreColor(data?.seoReadiness.score || 0)}`}>
                {data?.seoReadiness.score || 0}/100
              </p>
            </div>
            <Search className="size-8 text-orange-400" />
          </div>
          <div className="mt-3">
            <span className={`px-2 py-1 rounded text-xs font-medium ${getLevelColor(data?.seoReadiness.level || 'critical')}`}>
              {data?.seoReadiness.level || 'critical'}
            </span>
          </div>
        </div>
      </div>

      {/* Readiness Dimensions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Rocket className="size-5" />
            Readiness Dimensions
          </h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">Security</span>
                <span className="text-white/60">{data?.securityReadiness.score || 0}/100</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${data?.securityReadiness.score || 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">Performance</span>
                <span className="text-white/60">{data?.performanceReadiness.score || 0}/100</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className="bg-amber-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${data?.performanceReadiness.score || 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">Accessibility</span>
                <span className="text-white/60">{data?.accessibilityReadiness.score || 0}/100</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${data?.accessibilityReadiness.score || 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">SEO</span>
                <span className="text-white/60">{data?.seoReadiness.score || 0}/100</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className="bg-orange-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${data?.seoReadiness.score || 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">Test Coverage</span>
                <span className="text-white/60">{data?.testCoverageReadiness.score || 0}/100</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className="bg-amber-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${data?.testCoverageReadiness.score || 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="size-5" />
            Critical Blockers
          </h3>
          
          {data?.blockingItems && data.blockingItems.length > 0 ? (
            <div className="space-y-3">
              {data.blockingItems.map((blocker, index) => (
                <div key={index} className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <XCircle className="size-5 text-red-400" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{blocker.item}</h4>
                      <p className="text-white/60 text-sm mt-1">{blocker.description}</p>
                      <p className="text-red-400 text-sm mt-2 font-medium">Action: {blocker.action}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle2 className="size-12 text-green-400 mx-auto mb-3" />
              <p className="text-white/60">No critical blockers found</p>
              <p className="text-white/40 text-sm mt-1">Ready for production release</p>
            </div>
          )}
        </div>
      </div>

      {/* Gating Criteria */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Shield className="size-5" />
          Release Gates
        </h3>
        
        <div className="space-y-3">
          {data?.gatingCriteria && data.gatingCriteria.map((gate, index) => (
            <div key={index} className="flex items-center justify-between p-4 rounded-lg border border-white/10 hover:border-white/20 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/5">
                  {getStatusIcon(gate.status)}
                </div>
                <div>
                  <h4 className="font-medium text-white">{gate.name}</h4>
                  <p className="text-white/60 text-sm mt-1">{gate.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {gate.required && (
                  <span className="px-2 py-1 bg-red-500/15 text-red-300 text-xs rounded-full font-medium">
                    Required
                  </span>
                )}
                <span className="text-white/60 text-sm">{gate.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Lightbulb className="size-5" />
          Recommendations
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data?.recommendations && data.recommendations.map((rec, index) => (
            <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="mt-1 flex-shrink-0">
                <Lightbulb className="size-5 text-amber-400" />
              </div>
              <p className="text-white/80">{rec}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}