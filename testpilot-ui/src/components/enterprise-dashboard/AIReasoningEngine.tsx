import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { AIReasoningEngineData, ReasoningStatus, ReasoningStep, ConfidenceScores, ReasoningMetrics, KnowledgeGraph, KnowledgeNode, KnowledgeEdge, CentralityMetrics, KnowledgeGap, DecisionTree, DecisionNode, Recommendation } from './enterprise-dashboard-types';
import { Brain as BrainIcon, Zap, Target, Shield, AlertTriangle, Activity, Users, Globe, Wifi, WifiOff, Clock, Hash, List, BookOpen, Lightbulb, FileWarning, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Gauge, UserCheck, TrendingUp, CircleDot, ClipboardList, Sparkles, PieChart, SlidersHorizontal, Camera, ClipboardCheck, FileText, Layers, Search, MapPin, Image, Link, FormInput, Table, Square, Type, Eye, ShoppingCart, CreditCard, LogIn, MessageSquare, Route, ChevronRight, Bot, Bug, ExternalLink, BarChart3, Accessibility, Lock, Monitor, Smartphone, Heart, Download, ClipboardCheck as ClipboardCheckIcon } from 'lucide-react';

interface AIReasoningEngineProps {
  initialUrl?: string;
}

export function AIReasoningEngine({ initialUrl }: AIReasoningEngineProps) {
  const [data, setData] = useState<AIReasoningEngineData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Simulate API call
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockData: AIReasoningEngineData = {
        reasoningStatus: {
          status: 'completed',
          progress: 100,
          estimatedTime: '00:02:15',
          lastUpdated: new Date().toISOString(),
          reasoningDepth: 7,
          reasoningComplexity: 'complex',
        },
        reasoningChain: [
          {
            id: 'step-1',
            step: 1,
            description: 'Analyze website structure and content',
            input: { url: initialUrl || 'https://example.com' },
            output: { pages: 125, sections: 8, contentTypes: ['product', 'blog', 'support'] },
            confidence: 0.92,
            reasoningType: 'deductive',
            sources: ['lighthouse', 'seo-analysis', 'sitemap'],
            timestamp: new Date().toISOString(),
          },
          {
            id: 'step-2',
            step: 2,
            description: 'Identify business model and revenue streams',
            input: { pages: 125, sections: 8 },
            output: { businessModel: 'e-commerce', revenueStreams: ['product-sales', 'subscription', 'ads'] },
            confidence: 0.88,
            reasoningType: 'inductive',
            sources: ['content-analysis', 'pricing-pages', 'checkout-flow'],
            timestamp: new Date().toISOString(),
          },
          {
            id: 'step-3',
            step: 3,
            description: 'Assess technical architecture and stack',
            input: { pages: 125, sections: 8 },
            output: { framework: 'React', backend: 'Node.js', database: 'PostgreSQL', infrastructure: 'AWS' },
            confidence: 0.95,
            reasoningType: 'deductive',
            sources: ['tech-detection', 'server-headers', 'js-analysis'],
            timestamp: new Date().toISOString(),
          },
          {
            id: 'step-4',
            step: 4,
            description: 'Evaluate security posture and compliance',
            input: { framework: 'React', backend: 'Node.js', database: 'PostgreSQL' },
            output: { securityScore: 82.4, compliance: ['GDPR', 'CCPA'], vulnerabilities: 3 },
            confidence: 0.85,
            reasoningType: 'abductive',
            sources: ['security-scanning', 'compliance-checks', 'vulnerability-database'],
            timestamp: new Date().toISOString(),
          },
          {
            id: 'step-5',
            step: 5,
            description: 'Analyze performance metrics and bottlenecks',
            input: { securityScore: 82.4, compliance: ['GDPR', 'CCPA'] },
            output: { performanceScore: 76.2, bottlenecks: ['image-loading', 'js-execution', 'api-calls'] },
            confidence: 0.91,
            reasoningType: 'causal',
            sources: ['lighthouse', 'performance-metrics', 'web-vitals'],
            timestamp: new Date().toISOString(),
          },
          {
            id: 'step-6',
            step: 6,
            description: 'Assess accessibility and usability',
            input: { performanceScore: 76.2, bottlenecks: ['image-loading', 'js-execution', 'api-calls'] },
            output: { accessibilityScore: 84.5, issues: ['color-contrast', 'aria-labels', 'keyboard-navigation'] },
            confidence: 0.89,
            reasoningType: 'deductive',
            sources: ['accessibility-scanning', 'usability-testing'],
            timestamp: new Date().toISOString(),
          },
          {
            id: 'step-7',
            step: 7,
            description: 'Generate comprehensive business impact analysis',
            input: { accessibilityScore: 84.5, issues: ['color-contrast', 'aria-labels', 'keyboard-navigation'] },
            output: { impactScore: 88.2, financialImpact: '$2.4M', customerImpact: 'high', brandImpact: 'medium' },
            confidence: 0.93,
            reasoningType: 'analogical',
            sources: ['business-impact-model', 'market-data', 'competitor-analysis'],
            timestamp: new Date().toISOString(),
          },
        ],
        confidenceScores: {
          overall: 0.91,
          evidenceBased: 0.94,
          logicalConsistency: 0.89,
          domainExpertise: 0.92,
          temporalRelevance: 0.95,
          sourceReliability: 0.93,
        },
        reasoningMetrics: {
          reasoningDepth: 7,
          reasoningBreadth: 5,
          evidenceCount: 24,
          sourceDiversity: 8,
          logicalConnections: 12,
          contradictionCount: 0,
          ambiguityScore: 0.12,
          reasoningEfficiency: 0.87,
        },
        knowledgeGraph: {
          nodes: [
            { id: 'website', label: 'Website', type: 'entity', confidence: 0.98, importance: 1.0, sources: ['url'], timestamp: new Date().toISOString() },
            { id: 'business', label: 'Business Model', type: 'concept', confidence: 0.92, importance: 0.95, sources: ['content-analysis'], timestamp: new Date().toISOString() },
            { id: 'tech', label: 'Technology Stack', type: 'concept', confidence: 0.95, importance: 0.9, sources: ['tech-detection'], timestamp: new Date().toISOString() },
            { id: 'security', label: 'Security Posture', type: 'concept', confidence: 0.85, importance: 0.85, sources: ['security-scanning'], timestamp: new Date().toISOString() },
            { id: 'performance', label: 'Performance Metrics', type: 'concept', confidence: 0.91, importance: 0.8, sources: ['lighthouse'], timestamp: new Date().toISOString() },
            { id: 'accessibility', label: 'Accessibility', type: 'concept', confidence: 0.89, importance: 0.75, sources: ['accessibility-scanning'], timestamp: new Date().toISOString() },
            { id: 'impact', label: 'Business Impact', type: 'concept', confidence: 0.93, importance: 0.98, sources: ['business-impact-model'], timestamp: new Date().toISOString() },
          ],
          edges: [
            { source: 'website', target: 'business', relationship: 'has', confidence: 0.92, strength: 0.95, timestamp: new Date().toISOString() },
            { source: 'website', target: 'tech', relationship: 'uses', confidence: 0.95, strength: 0.98, timestamp: new Date().toISOString() },
            { source: 'website', target: 'security', relationship: 'has', confidence: 0.85, strength: 0.88, timestamp: new Date().toISOString() },
            { source: 'website', target: 'performance', relationship: 'has', confidence: 0.91, strength: 0.92, timestamp: new Date().toISOString() },
            { source: 'website', target: 'accessibility', relationship: 'has', confidence: 0.89, strength: 0.85, timestamp: new Date().toISOString() },
            { source: 'business', target: 'impact', relationship: 'determines', confidence: 0.93, strength: 0.96, timestamp: new Date().toISOString() },
            { source: 'tech', target: 'security', relationship: 'affects', confidence: 0.92, strength: 0.94, timestamp: new Date().toISOString() },
            { source: 'tech', target: 'performance', relationship: 'affects', confidence: 0.94, strength: 0.97, timestamp: new Date().toISOString() },
            { source: 'security', target: 'impact', relationship: 'affects', confidence: 0.88, strength: 0.91, timestamp: new Date().toISOString() },
            { source: 'performance', target: 'impact', relationship: 'affects', confidence: 0.92, strength: 0.95, timestamp: new Date().toISOString() },
            { source: 'accessibility', target: 'impact', relationship: 'affects', confidence: 0.91, strength: 0.93, timestamp: new Date().toISOString() },
          ],
          centralityMetrics: {
            betweenness: 0.85,
            closeness: 0.92,
            eigenvector: 0.96,
            degree: 0.98,
          },
          knowledgeGaps: [
            { topic: 'Mobile App Integration', confidence: 0.65, evidenceNeeded: ['app-store-analysis', 'mobile-analytics'], priority: 'medium' },
            { topic: 'Internationalization', confidence: 0.58, evidenceNeeded: ['language-detection', 'locale-analysis'], priority: 'high' },
            { topic: 'AI Personalization', confidence: 0.42, evidenceNeeded: ['recommendation-engine', 'user-behavior-analysis'], priority: 'critical' },
          ],
        },
        decisionTree: {
          root: {
            id: 'root',
            question: 'What is the primary business objective of this website?',
            answer: 'E-commerce platform for B2B and B2C customers',
            confidence: 0.92,
            children: [
              {
                id: 'child-1',
                question: 'What are the key revenue streams?',
                answer: 'Product sales, subscription services, and advertising',
                confidence: 0.88,
                children: [],
                decision: 'Revenue model confirmed',
                evidence: ['pricing-pages', 'checkout-flow', 'ad-implementation'],
              },
              {
                id: 'child-2',
                question: 'What is the technology stack?',
                answer: 'React frontend, Node.js backend, PostgreSQL database, AWS infrastructure',
                confidence: 0.95,
                children: [],
                decision: 'Technology stack identified',
                evidence: ['tech-detection', 'server-headers', 'js-analysis'],
              },
              {
                id: 'child-3',
                question: 'What are the security and compliance requirements?',
                answer: 'GDPR, CCPA, PCI-DSS compliance required',
                confidence: 0.85,
                children: [],
                decision: 'Compliance requirements identified',
                evidence: ['security-scanning', 'compliance-checks'],
              },
            ],
            decision: 'Business objective confirmed',
            evidence: ['content-analysis', 'pricing-pages', 'checkout-flow'],
          },
          depth: 3,
          branches: 3,
          confidence: 0.92,
        },
        explanation: 'The AI Reasoning Engine has analyzed the website and determined it is an e-commerce platform with multiple revenue streams. The technology stack is modern and well-architected, but there are opportunities for improvement in security posture and accessibility. The business impact analysis shows significant potential for growth through AI personalization and mobile app integration.',
        recommendations: [
          {
            id: 'rec-1',
            title: 'Implement AI Personalization Engine',
            description: 'Add AI-driven product recommendations and personalized content to increase conversion rates by 15-25%',
            confidence: 0.92,
            impact: 'critical',
            effort: 'high',
            timeline: 'medium-term',
            evidence: ['competitor-analysis', 'market-data', 'user-behavior-analysis'],
          },
          {
            id: 'rec-2',
            title: 'Enhance Mobile App Integration',
            description: 'Develop native mobile apps with deep linking and unified authentication to capture mobile revenue opportunities',
            confidence: 0.88,
            impact: 'high',
            effort: 'high',
            timeline: 'medium-term',
            evidence: ['app-store-analysis', 'mobile-analytics'],
          },
          {
            id: 'rec-3',
            title: 'Improve Accessibility Compliance',
            description: 'Address color contrast, ARIA labels, and keyboard navigation issues to achieve WCAG 2.1 AA compliance',
            confidence: 0.95,
            impact: 'high',
            effort: 'medium',
            timeline: 'short-term',
            evidence: ['accessibility-scanning', 'usability-testing'],
          },
          {
            id: 'rec-4',
            title: 'Strengthen Security Posture',
            description: 'Implement additional security controls including rate limiting, WAF rules, and security headers to improve security score to 95+',
            confidence: 0.85,
            impact: 'high',
            effort: 'medium',
            timeline: 'short-term',
            evidence: ['security-scanning', 'compliance-checks'],
          },
        ],
      };
      
      setData(mockData);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-emerald-400';
      case 'processing': return 'text-amber-400';
      case 'failed': return 'text-rose-400';
      case 'idle': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-emerald-400';
    if (confidence >= 0.8) return 'text-amber-400';
    if (confidence >= 0.7) return 'text-orange-400';
    return 'text-rose-400';
  };

  const getReasoningTypeColor = (type: string) => {
    switch (type) {
      case 'deductive': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'inductive': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'abductive': return 'bg-orange-500/15 text-orange-400 border-orange-500/30';
      case 'analogical': return 'bg-violet-500/15 text-violet-400 border-violet-500/30';
      case 'causal': return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      default: return 'bg-muted/50 text-muted-foreground border-muted/30';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'text-rose-400';
      case 'high': return 'text-amber-400';
      case 'medium': return 'text-muted-foreground';
      case 'low': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'high': return 'text-rose-400';
      case 'medium': return 'text-amber-400';
      case 'low': return 'text-emerald-400';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">AI Reasoning Engine</h2>
            <p className="text-muted-foreground mt-1">Advanced AI-powered analysis and decision support</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${data?.reasoningStatus.status === 'completed' ? 'bg-emerald-500' : data?.reasoningStatus.status === 'processing' ? 'bg-amber-500' : 'bg-rose-500'}`}></div>
              <span className={`font-medium ${getStatusColor(data?.reasoningStatus.status || 'idle')}`}>
                {data?.reasoningStatus.status
                  ? data.reasoningStatus.status.charAt(0).toUpperCase() + data.reasoningStatus.status.slice(1)
                  : 'Idle'}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              {data?.reasoningStatus.progress}% complete
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Reasoning Status & Confidence */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Reasoning Status</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Status</span>
                  <span className={`font-medium ${getStatusColor(data?.reasoningStatus.status || 'idle')}`}>
                    {data?.reasoningStatus.status
                      ? data.reasoningStatus.status.charAt(0).toUpperCase() + data.reasoningStatus.status.slice(1)
                      : 'Idle'}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-violet-500 rounded-full transition-all duration-500" 
                    style={{ width: `${data?.reasoningStatus.progress || 0}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Depth</span>
                  <span className="font-medium text-white">{data?.reasoningMetrics.reasoningDepth || 0} levels</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-amber-500 rounded-full" 
                    style={{ width: `${Math.min(100, (data?.reasoningMetrics.reasoningDepth || 0) * 15)}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Complexity</span>
                  <span className="font-medium text-white">
                    {data?.reasoningStatus.reasoningComplexity
                      ? data.reasoningStatus.reasoningComplexity.charAt(0).toUpperCase() + data.reasoningStatus.reasoningComplexity.slice(1)
                      : 'Unknown'}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-blue-500 rounded-full" 
                    style={{ width: `${data?.reasoningStatus.reasoningComplexity === 'simple' ? 25 : data?.reasoningStatus.reasoningComplexity === 'moderate' ? 50 : data?.reasoningStatus.reasoningComplexity === 'complex' ? 75 : 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Estimated Time</span>
                  <span className="font-medium text-white">{data?.reasoningStatus.estimatedTime}</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-emerald-500 rounded-full" 
                    style={{ width: `${Math.min(100, (data?.reasoningStatus.progress || 0) * 1.2)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Confidence Scores</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Overall</span>
                  <span className={`font-medium ${getConfidenceColor(data?.confidenceScores.overall || 0)}`}>
                    {(data?.confidenceScores.overall || 0).toFixed(2)}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-emerald-500 rounded-full" 
                    style={{ width: `${(data?.confidenceScores.overall || 0) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Evidence Based</span>
                  <span className={`font-medium ${getConfidenceColor(data?.confidenceScores.evidenceBased || 0)}`}>
                    {(data?.confidenceScores.evidenceBased || 0).toFixed(2)}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-amber-500 rounded-full" 
                    style={{ width: `${(data?.confidenceScores.evidenceBased || 0) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Logical Consistency</span>
                  <span className={`font-medium ${getConfidenceColor(data?.confidenceScores.logicalConsistency || 0)}`}>
                    {(data?.confidenceScores.logicalConsistency || 0).toFixed(2)}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-blue-500 rounded-full" 
                    style={{ width: `${(data?.confidenceScores.logicalConsistency || 0) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Domain Expertise</span>
                  <span className={`font-medium ${getConfidenceColor(data?.confidenceScores.domainExpertise || 0)}`}>
                    {(data?.confidenceScores.domainExpertise || 0).toFixed(2)}
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full">
                  <div 
                    className="h-2 bg-violet-500 rounded-full" 
                    style={{ width: `${(data?.confidenceScores.domainExpertise || 0) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column - Reasoning Chain */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Reasoning Chain</h3>
            <div className="space-y-4">
              {data?.reasoningChain.map((step, index) => (
                <div key={step.id} className="flex items-start gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-violet-500/15 flex items-center justify-center text-violet-400 font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getReasoningTypeColor(step.reasoningType)}`}>
                        {step.reasoningType.charAt(0).toUpperCase() + step.reasoningType.slice(1)}
                      </span>
                      <span className={`text-sm font-medium ${getConfidenceColor(step.confidence)}`}>
                        {(step.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <h4 className="text-white font-medium mb-2">{step.description}</h4>
                    <div className="text-sm text-muted-foreground mb-2">
                      <span className="font-medium">Input:</span> {JSON.stringify(step.input, null, 2).slice(0, 50)}...
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <span className="font-medium">Output:</span> {JSON.stringify(step.output, null, 2).slice(0, 50)}...
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {step.sources.map((source, i) => (
                        <span key={i} className="text-xs px-2 py-1 bg-white/5 rounded text-muted-foreground">
                          {source}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Knowledge Graph</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-white font-medium mb-2">Key Concepts</h4>
                <div className="space-y-2">
                  {data?.knowledgeGraph.nodes.map((node) => (
                    <div key={node.id} className="flex items-center justify-between p-2 bg-white/5 rounded">
                      <span className="text-white text-sm">{node.label}</span>
                      <span className={`text-xs font-medium ${getConfidenceColor(node.confidence)}`}>
                        {(node.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-white font-medium mb-2">Knowledge Gaps</h4>
                <div className="space-y-2">
                  {data?.knowledgeGraph.knowledgeGaps.map((gap, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-white/5 rounded">
                      <span className="text-white text-sm">{gap.topic}</span>
                      <span className={`text-xs font-medium ${gap.priority === 'critical' ? 'text-rose-400' : gap.priority === 'high' ? 'text-amber-400' : 'text-muted-foreground'}`}>
                        {gap.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section - Recommendations */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">AI Recommendations</h3>
        <div className="space-y-4">
          {data?.recommendations.map((rec) => (
            <div key={rec.id} className="p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                <h4 className="text-white font-medium">{rec.title}</h4>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-medium ${getImpactColor(rec.impact)}`}>
                    Impact: {rec.impact.charAt(0).toUpperCase() + rec.impact.slice(1)}
                  </span>
                  <span className={`text-sm font-medium ${getEffortColor(rec.effort)}`}>
                    Effort: {rec.effort.charAt(0).toUpperCase() + rec.effort.slice(1)}
                  </span>
                </div>
              </div>
              <p className="text-muted-foreground mb-3">{rec.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Confidence:</span>
                  <span className={`text-sm font-medium ${getConfidenceColor(rec.confidence)}`}>
                    {(rec.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Timeline:</span>
                  <span className="text-sm font-medium text-white">
                    {rec.timeline.charAt(0).toUpperCase() + rec.timeline.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
