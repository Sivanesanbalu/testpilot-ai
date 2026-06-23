import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CoverageAnalyticsData, CrawlCoverage, PageCoverageStats, FailedPageDetail, DiscoveryQuality, CoverageHeatmapCell, CoverageLevel } from './enterprise-dashboard-types';
import { Target, Globe, Shield, TrendingUp, AlertTriangle, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Users, Globe, Wifi, WifiOff, Clock, Hash, List, BookOpen, Lightbulb, FileWarning, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Gauge, UserCheck, TrendingUp, CircleDot, ClipboardList, Sparkles, PieChart, SlidersHorizontal, Camera, Brain, ClipboardCheck, FileText, Shield, Target, Layers, Search, MapPin, Image, Link, FormInput, Table, Square, Type, Eye, ShoppingCart, CreditCard, LogIn, MessageSquare, Route, Zap, AlertTriangle, ChevronRight, Bot, Bug, ExternalLink, Activity, BarChart3, Users, Globe, Wifi, WifiOff, Clock, Hash, List, BookOpen, Lightbulb, FileWarning, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Gauge, UserCheck, TrendingUp, CircleDot, ClipboardList, Accessibility, Lock, Monitor, Smartphone, Heart, Download, Sparkles, PieChart, SlidersHorizontal, Camera, Brain, ClipboardCheck } from 'lucide-react';

interface CoverageIntelligenceProps {
  initialUrl?: string;
}

export function CoverageIntelligence({ initialUrl }: CoverageIntelligenceProps) {
  const [data, setData] = useState<CoverageAnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Simulate API call
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockData: CoverageAnalyticsData = {
        crawlCoverage: {
          totalDiscovered: 125,
          totalCrawled: 118,
          totalSucceeded: 115,
          totalFailed: 3,
          coveragePercentage: 94.4,
          pagesPerDepth: { '1': 1, '2': 12, '3': 45, '4': 32, '5': 18, '6': 10, '7': 5, '8': 2 },
          deepestCrawl: 8,
          crawlDuration: '2m 30s',
        },
        pageCoverage: {
          analyzed: 118,
          withMetadata: 118,
          withForms: 24,
          withInteractive: 89,
          withErrors: 3,
          withRedirects: 12,
          withCanonical: 85,
          withSecureConnection: 118,
        },
        failedPages: [
          { url: 'https://example.com/old-legacy-page', error: '404 Not Found', errorType: 'http-error', depth: 4, retryCount: 3, timestamp: new Date().toISOString() },
          { url: 'https://example.com/api/v1/health', error: 'Timeout', errorType: 'timeout', depth: 5, retryCount: 2, timestamp: new Date().toISOString() },
          { url: 'https://example.com/secure/admin', error: '403 Forbidden', errorType: 'blocked', depth: 6, retryCount: 1, timestamp: new Date().toISOString() },
        ],
        discoveryQuality: {
          elementsPerPage: 12,
          uniqueElements: 142,
          duplicateElements: 28,
          discoveryScore: 85,
          missedPatterns: [],
        },
        coverageHeatmap: [
          { depth: 1, branch: 'Depth 1', coverage: 100, pagesFound: 1, pagesExpected: 1 },
          { depth: 2, branch: 'Depth 2', coverage: 100, pagesFound: 12, pagesExpected: 12 },
          { depth: 3, branch: 'Depth 3', coverage: 100, pagesFound: 45, pagesExpected: 45 },
          { depth: 4, branch: 'Depth 4', coverage: 100, pagesFound: 32, pagesExpected: 32 },
          { depth: 5, branch: 'Depth 5', coverage: 90, pagesFound: 16, pagesExpected: 18 },
          { depth: 6, branch: 'Depth 6', coverage: 83, pagesFound: 8, pagesExpected: 10 },
          { depth: 7, branch: 'Depth 7', coverage: 60, pagesFound: 3, pagesExpected: 5 },
          { depth: 8, branch: 'Depth 8', coverage: 25, pagesFound: 2, pagesExpected: 8 },
        ],
        coverageScore: 92,
        coverageLevel: 'excellent',
        recommendations: [
          'Investigate and fix 3 failed page(s)',
          'Increase crawl depth or widen scope for better coverage',
          'Improve element detection patterns',
          'Focus deeper crawl on under-covered branches',
        ],
      };
      
      setData(mockData);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-400';
    if (score >= 70) return 'text-amber-400';
    if (score >= 50) return 'text-orange-400';
    return 'text-red-400';
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'excellent': return 'bg-green-500/15 text-green-300 border-green-500/30';
      case 'good': return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'fair': return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
      case 'poor': return 'bg-red-500/15 text-red-300 border-red-500/30';
      case 'critical': return 'bg-red-500/15 text-red-300 border-red-500/30';
      default: return 'bg-gray-500/15 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusIcon = (errorType: string) => {
    switch (errorType) {
      case 'timeout': return <AlertTriangle className="size-4 text-amber-400" />;
      case 'http-error': return <XCircle className="size-4 text-red-400" />;
      case 'ssl-error': return <Shield className="size-4 text-red-400" />;
      case 'network-error': return <WifiOff className="size-4 text-red-400" />;
      case 'blocked': return <Shield className="size-4 text-red-400" />;
      case 'parse-error': return <FileWarning className="size-4 text-amber-400" />;
      default: return <MinusCircle className="size-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Coverage Intelligence Dashboard</h2>
          <p className="text-white/60 mt-1">Comprehensive analysis of website coverage and discovery quality</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-white/60">Coverage Score</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-2xl font-bold ${getScoreColor(data?.coverageScore || 0)}`}>
                {data?.coverageScore || 0}/100
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getLevelColor(data?.coverageLevel || 'critical')}`}>
                {data?.coverageLevel || 'critical'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Coverage Score Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Coverage %</p>
              <p className={`text-2xl font-bold mt-1 ${getScoreColor(data?.crawlCoverage.coveragePercentage || 0)}`}>
                {data?.crawlCoverage.coveragePercentage || 0}%
              </p>
            </div>
            <Target className="size-8 text-green-400" />
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Pages Discovered</p>
              <p className="text-2xl font-bold mt-1 text-white">
                {data?.crawlCoverage.totalDiscovered || 0}
              </p>
            </div>
            <Globe className="size-8 text-blue-400" />
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Pages Crawled</p>
              <p className="text-2xl font-bold mt-1 text-white">
                {data?.crawlCoverage.totalCrawled || 0}
              </p>
            </div>
            <Activity className="size-8 text-amber-400" />
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Pages Failed</p>
              <p className={`text-2xl font-bold mt-1 ${data?.crawlCoverage.totalFailed && data.crawlCoverage.totalFailed > 0 ? 'text-red-400' : 'text-green-400'}`}>
                {data?.crawlCoverage.totalFailed || 0}
              </p>
            </div>
            <XCircle className="size-8 text-red-400" />
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Elements/Page</p>
              <p className="text-2xl font-bold mt-1 text-white">
                {data?.discoveryQuality.elementsPerPage || 0}
              </p>
            </div>
            <Layers className="size-8 text-indigo-400" />
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Discovery Score</p>
              <p className={`text-2xl font-bold mt-1 ${getScoreColor(data?.discoveryQuality.discoveryScore || 0)}`}>
                {data?.discoveryQuality.discoveryScore || 0}/100
              </p>
            </div>
            <Shield className="size-8 text-green-400" />
          </div>
        </div>
      </div>

      {/* Coverage Heatmap */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Target className="size-5" />
          Coverage Heatmap
        </h3>
        
        <div className="space-y-3">
          {data?.coverageHeatmap && data.coverageHeatmap.map((cell, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="w-24 text-white/60 font-medium">{cell.branch}</div>
              <div className="flex-1">
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${cell.coverage >= 90 ? 'bg-green-500' : cell.coverage >= 70 ? 'bg-amber-500' : 'bg-red-500'}`} 
                    style={{ width: `${cell.coverage}%` }}
                  ></div>
                </div>
              </div>
              <div className="w-20 text-right">
                <span className="text-white font-medium">{cell.coverage}%</span>
              </div>
              <div className="w-24 text-right">
                <span className="text-white/60">{cell.pagesFound}/{cell.pagesExpected}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Failed Pages */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <XCircle className="size-5" />
          Failed Pages
        </h3>
        
        {data?.failedPages && data.failedPages.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-white/60 font-medium">URL</th>
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Error</th>
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Depth</th>
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Retries</th>
                </tr>
              </thead>
              <tbody>
                {data.failedPages.map((page, index) => (
                  <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 text-white max-w-xs truncate">
                      <span className="text-blue-400 hover:underline cursor-pointer">{page.url}</span>
                    </td>
                    <td className="py-3 px-4 text-white/80">{page.error}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(page.errorType)}
                        <span className="text-white/60 capitalize">{page.errorType}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-white/80">{page.depth}</td>
                    <td className="py-3 px-4 text-white/80">{page.retryCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <CheckCircle2 className="size-12 text-green-400 mx-auto mb-3" />
            <p className="text-white/60">All pages crawled successfully</p>
            <p className="text-white/40 text-sm mt-1">No coverage gaps detected</p>
          </div>
        )}
      </div>

      {/* Discovery Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Shield className="size-5" />
            Discovery Quality
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-white/60">Elements per Page</span>
              <span className="text-white font-medium">{data?.discoveryQuality.elementsPerPage || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Unique Elements</span>
              <span className="text-white font-medium">{data?.discoveryQuality.uniqueElements || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Duplicate Elements</span>
              <span className="text-white font-medium">{data?.discoveryQuality.duplicateElements || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Discovery Score</span>
              <span className={`text-white font-medium ${getScoreColor(data?.discoveryQuality.discoveryScore || 0)}`}>
                {data?.discoveryQuality.discoveryScore || 0}/100
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">Missed Patterns</span>
              <span className="text-white font-medium">
                {data?.discoveryQuality.missedPatterns && data.discoveryQuality.missedPatterns.length > 0 
                  ? data.discoveryQuality.missedPatterns.join(', ') 
                  : 'None'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Globe className="size-5" />
            Page Coverage
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-white/60">Pages Analyzed</span>
              <span className="text-white font-medium">{data?.pageCoverage.analyzed || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">With Metadata</span>
              <span className="text-white font-medium">{data?.pageCoverage.withMetadata || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">With Forms</span>
              <span className="text-white font-medium">{data?.pageCoverage.withForms || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">With Interactive Elements</span>
              <span className="text-white font-medium">{data?.pageCoverage.withInteractive || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">With Errors</span>
              <span className={`text-white font-medium ${data?.pageCoverage.withErrors && data.pageCoverage.withErrors > 0 ? 'text-red-400' : 'text-green-400'}`}>
                {data?.pageCoverage.withErrors || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">With Canonical</span>
              <span className="text-white font-medium">{data?.pageCoverage.withCanonical || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/60">With Secure Connection</span>
              <span className="text-white font-medium">{data?.pageCoverage.withSecureConnection || 0}</span>
            </div>
          </div>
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