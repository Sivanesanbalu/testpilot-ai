import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { BusinessIntelligenceData, BusinessIntelligenceOverview, RevenueMetrics, ConversionMetrics, UserEngagementMetrics, BusinessHealthMetrics, BusinessTrends, BusinessKPI, BusinessCharts } from './enterprise-dashboard-types';
import { BarChart3, TrendingUp, Users, DollarSign, Target, AlertTriangle, Activity, Clock, Globe, MapPin, Smartphone, Laptop, Tablet, Eye, Zap, CheckCircle2, XCircle, MinusCircle, ArrowRight, Home, Gauge, UserCheck, TrendingDown, CircleDot, ClipboardList, Sparkles, PieChart, SlidersHorizontal, Camera, Brain, ClipboardCheck, FileText, Shield, Layers, Search, Image, Link, FormInput, Table, Square, Type, ShoppingCart, CreditCard, LogIn, MessageSquare, Route, ChevronRight, Bot, Bug, ExternalLink, Wifi, WifiOff, Hash, List, BookOpen, Lightbulb, FileWarning, Accessibility, Lock, Monitor, Heart, Download } from 'lucide-react';

interface BusinessIntelligenceDashboardProps {
  initialUrl?: string;
}

export function BusinessIntelligenceDashboard({ initialUrl }: BusinessIntelligenceDashboardProps) {
  const [data, setData] = useState<BusinessIntelligenceData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Simulate API call
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockData: BusinessIntelligenceData = {
        overview: {
          businessType: 'E-commerce Platform',
          industry: 'Retail & E-commerce',
          revenueModel: 'Transaction Fees + Subscription',
          targetMarket: 'Global B2B & B2C',
          competitivePosition: 'leader',
          marketShare: 24.5,
          growthRate: 18.2,
          businessMaturity: 'mature',
        },
        revenueMetrics: {
          monthlyRevenue: 12500000,
          annualRevenue: 150000000,
          revenueGrowth: 18.2,
          avgOrderValue: 125.75,
          customerLifetimeValue: 850.25,
          revenuePerUser: 42.5,
          conversionRate: 3.2,
          cartAbandonmentRate: 68.4,
        },
        conversionMetrics: {
          funnelStages: [
            { name: 'Landing', visitors: 1250000, conversions: 0, conversionRate: 0, avgTimeOnPage: '00:02:15', bounceRate: 42.3 },
            { name: 'Product View', visitors: 525000, conversions: 0, conversionRate: 0, avgTimeOnPage: '00:03:42', bounceRate: 28.7 },
            { name: 'Add to Cart', visitors: 215000, conversions: 0, conversionRate: 0, avgTimeOnPage: '00:01:28', bounceRate: 15.2 },
            { name: 'Checkout', visitors: 142000, conversions: 0, conversionRate: 0, avgTimeOnPage: '00:04:12', bounceRate: 32.4 },
            { name: 'Payment', visitors: 89000, conversions: 0, conversionRate: 0, avgTimeOnPage: '00:02:55', bounceRate: 24.7 },
            { name: 'Confirmation', visitors: 72500, conversions: 72500, conversionRate: 81.4, avgTimeOnPage: '00:01:18', bounceRate: 8.2 },
          ],
          conversionPaths: [
            { name: 'Standard Path', steps: ['Landing', 'Product View', 'Add to Cart', 'Checkout', 'Payment', 'Confirmation'], conversionRate: 5.78, avgConversionTime: '00:15:22', revenueImpact: 12500000 },
            { name: 'Mobile Path', steps: ['Landing', 'Product View', 'Add to Cart', 'Checkout', 'Payment', 'Confirmation'], conversionRate: 4.23, avgConversionTime: '00:12:45', revenueImpact: 8500000 },
            { name: 'Search Path', steps: ['Landing', 'Search', 'Product View', 'Add to Cart', 'Checkout', 'Payment', 'Confirmation'], conversionRate: 6.82, avgConversionTime: '00:18:33', revenueImpact: 15200000 },
          ],
          dropOffPoints: [
            { stage: 'Landing → Product View', dropOffRate: 58.0, visitorsLost: 725000, potentialRevenueLost: 9250000, rootCause: 'Slow page load, poor mobile experience' },
            { stage: 'Product View → Add to Cart', dropOffRate: 59.0, visitorsLost: 310000, potentialRevenueLost: 3950000, rootCause: 'Missing product reviews, unclear pricing' },
            { stage: 'Add to Cart → Checkout', dropOffRate: 33.8, visitorsLost: 73000, potentialRevenueLost: 930000, rootCause: 'Complex checkout process, unexpected fees' },
          ],
          funnelEfficiency: 5.78,
          timeToConvert: '00:15:22',
          channelPerformance: [
            { channel: 'Organic Search', visitors: 425000, conversions: 24500, conversionRate: 5.76, costPerAcquisition: 0, roi: 12.5 },
            { channel: 'Paid Search', visitors: 315000, conversions: 18200, conversionRate: 5.78, costPerAcquisition: 42.5, roi: 8.2 },
            { channel: 'Social Media', visitors: 285000, conversions: 16400, conversionRate: 5.75, costPerAcquisition: 28.3, roi: 10.4 },
            { channel: 'Email Marketing', visitors: 125000, conversions: 7200, conversionRate: 5.76, costPerAcquisition: 15.2, roi: 15.8 },
          ],
        },
        userEngagement: {
          dailyActiveUsers: 125000,
          monthlyActiveUsers: 3750000,
          sessionDuration: '00:04:22',
          pagesPerSession: 3.8,
          bounceRate: 32.4,
          returnRate: 42.8,
          engagementScore: 78.5,
          retentionRate: 65.2,
        },
        businessHealth: {
          healthScore: 82.4,
          riskScore: 24.8,
          stabilityScore: 89.2,
          growthScore: 76.5,
          profitabilityScore: 85.3,
          liquidityScore: 92.1,
          operationalEfficiency: 78.4,
          customerSatisfaction: 84.2,
        },
        trends: {
          revenueTrend: { current: 12500000, previous: 10500000, change: 2000000, changePercent: 19.0, trend: 'up', forecast: 13250000 },
          engagementTrend: { current: 78.5, previous: 75.2, change: 3.3, changePercent: 4.4, trend: 'up', forecast: 80.2 },
          conversionTrend: { current: 5.78, previous: 5.42, change: 0.36, changePercent: 6.6, trend: 'up', forecast: 6.12 },
          userGrowthTrend: { current: 3750000, previous: 3450000, change: 300000, changePercent: 8.7, trend: 'up', forecast: 3950000 },
          technologyAdoptionTrend: { current: 72.4, previous: 68.2, change: 4.2, changePercent: 6.2, trend: 'up', forecast: 75.8 },
        },
        kpis: [
          { id: 'revenue-growth', name: 'Revenue Growth', value: 18.2, unit: '%', target: 15, status: 'excellent', description: 'Year-over-year revenue growth', category: 'financial' },
          { id: 'conversion-rate', name: 'Conversion Rate', value: 5.78, unit: '%', target: 5.5, status: 'excellent', description: 'Percentage of visitors who complete purchase', category: 'conversion' },
          { id: 'customer-satisfaction', name: 'Customer Satisfaction', value: 84.2, unit: '%', target: 80, status: 'excellent', description: 'Net Promoter Score (NPS)', category: 'customer' },
          { id: 'engagement-score', name: 'Engagement Score', value: 78.5, unit: '%', target: 75, status: 'excellent', description: 'Composite score of user engagement metrics', category: 'engagement' },
          { id: 'uptime', name: 'System Uptime', value: 99.99, unit: '%', target: 99.95, status: 'excellent', description: 'Application availability', category: 'operational' },
          { id: 'response-time', name: 'Response Time', value: 125, unit: 'ms', target: 200, status: 'excellent', description: 'Average API response time', category: 'performance' },
        ],
        charts: {
          revenueChart: {
            type: 'line',
            data: [
              { month: 'Jan', revenue: 10500000, growth: 12.5 },
              { month: 'Feb', revenue: 10800000, growth: 13.2 },
              { month: 'Mar', revenue: 11200000, growth: 14.8 },
              { month: 'Apr', revenue: 11800000, growth: 16.2 },
              { month: 'May', revenue: 12200000, growth: 17.5 },
              { month: 'Jun', revenue: 12500000, growth: 18.2 },
            ],
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          },
          conversionFunnel: {
            type: 'funnel',
            data: [
              { stage: 'Landing', value: 100 },
              { stage: 'Product View', value: 42 },
              { stage: 'Add to Cart', value: 17 },
              { stage: 'Checkout', value: 11 },
              { stage: 'Payment', value: 7 },
              { stage: 'Confirmation', value: 5.78 },
            ],
            labels: ['Landing', 'Product View', 'Add to Cart', 'Checkout', 'Payment', 'Confirmation'],
          },
          engagementHeatmap: {
            type: 'heatmap',
            data: [
              { day: 'Mon', hour: '00', value: 12 },
              { day: 'Mon', hour: '01', value: 8 },
              { day: 'Mon', hour: '02', value: 5 },
              { day: 'Mon', hour: '03', value: 3 },
              { day: 'Mon', hour: '04', value: 2 },
              { day: 'Mon', hour: '05', value: 4 },
              { day: 'Mon', hour: '06', value: 12 },
              { day: 'Mon', hour: '07', value: 28 },
              { day: 'Mon', hour: '08', value: 45 },
              { day: 'Mon', hour: '09', value: 62 },
              { day: 'Mon', hour: '10', value: 78 },
              { day: 'Mon', hour: '11', value: 85 },
              { day: 'Mon', hour: '12', value: 92 },
              { day: 'Mon', hour: '13', value: 88 },
              { day: 'Mon', hour: '14', value: 82 },
              { day: 'Mon', hour: '15', value: 76 },
              { day: 'Mon', hour: '16', value: 72 },
              { day: 'Mon', hour: '17', value: 68 },
              { day: 'Mon', hour: '18', value: 62 },
              { day: 'Mon', hour: '19', value: 58 },
              { day: 'Mon', hour: '20', value: 52 },
              { day: 'Mon', hour: '21', value: 48 },
              { day: 'Mon', hour: '22', value: 42 },
              { day: 'Mon', hour: '23', value: 35 },
            ],
            labels: ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'],
          },
          userGrowth: {
            type: 'line',
            data: [
              { month: 'Jan', users: 3250000, growth: 8.2 },
              { month: 'Feb', users: 3320000, growth: 9.1 },
              { month: 'Mar', users: 3450000, growth: 10.2 },
              { month: 'Apr', users: 3580000, growth: 11.5 },
              { month: 'May', users: 3680000, growth: 12.8 },
              { month: 'Jun', users: 3750000, growth: 13.2 },
            ],
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          },
          channelPerformance: {
            type: 'bar',
            data: [
              { channel: 'Organic Search', conversions: 24500, roi: 12.5, cost: 0 },
              { channel: 'Paid Search', conversions: 18200, roi: 8.2, cost: 773500 },
              { channel: 'Social Media', conversions: 16400, roi: 10.4, cost: 452000 },
              { channel: 'Email Marketing', conversions: 7200, roi: 15.8, cost: 109000 },
            ],
            labels: ['Organic Search', 'Paid Search', 'Social Media', 'Email Marketing'],
          },
        },
      };
      
      setData(mockData);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-emerald-400';
      case 'on-track': return 'text-emerald-400';
      case 'at-risk': return 'text-amber-400';
      case 'off-track': return 'text-rose-400';
      default: return 'text-muted-foreground';
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="size-4 text-emerald-400" />;
      case 'down': return <TrendingDown className="size-4 text-rose-400" />;
      default: return <CircleDot className="size-4 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Revenue Growth</p>
              <p className="text-2xl font-bold text-white mt-1">{formatPercentage(data?.trends.revenueTrend.changePercent || 0)}</p>
              <p className="text-xs text-muted-foreground mt-1">{getTrendIcon(data?.trends.revenueTrend.trend || 'stable')} {formatCurrency(data?.trends.revenueTrend.change || 0)} vs last month</p>
            </div>
            <div className="p-2 bg-emerald-500/15 rounded-lg">
              <DollarSign className="size-5 text-emerald-400" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Conversion Rate</p>
              <p className="text-2xl font-bold text-white mt-1">{formatPercentage(data?.conversionMetrics.funnelEfficiency || 0)}</p>
              <p className="text-xs text-muted-foreground mt-1">{getTrendIcon(data?.trends.conversionTrend.trend || 'stable')} {formatPercentage(data?.trends.conversionTrend.changePercent || 0)} vs last month</p>
            </div>
            <div className="p-2 bg-amber-500/15 rounded-lg">
              <Target className="size-5 text-amber-400" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Engagement Score</p>
              <p className="text-2xl font-bold text-white mt-1">{formatPercentage(data?.userEngagement.engagementScore || 0)}</p>
              <p className="text-xs text-muted-foreground mt-1">{getTrendIcon(data?.trends.engagementTrend.trend || 'stable')} {formatPercentage(data?.trends.engagementTrend.changePercent || 0)} vs last month</p>
            </div>
            <div className="p-2 bg-violet-500/15 rounded-lg">
              <Activity className="size-5 text-violet-400" />
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Business Health</p>
              <p className="text-2xl font-bold text-white mt-1">{formatPercentage(data?.businessHealth.healthScore || 0)}</p>
              <p className="text-xs text-muted-foreground mt-1">{getTrendIcon(data?.trends.revenueTrend.trend || 'stable')} {formatPercentage(data?.trends.revenueTrend.changePercent || 0)} vs last month</p>
            </div>
            <div className="p-2 bg-blue-500/15 rounded-lg">
              <Gauge className="size-5 text-blue-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Business Overview */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Business Overview</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Business Type</span>
                <span className="text-sm font-medium text-white">{data?.overview.businessType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Industry</span>
                <span className="text-sm font-medium text-white">{data?.overview.industry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Revenue Model</span>
                <span className="text-sm font-medium text-white">{data?.overview.revenueModel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Target Market</span>
                <span className="text-sm font-medium text-white">{data?.overview.targetMarket}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Competitive Position</span>
                <span className="text-sm font-medium text-white">{data?.overview.competitivePosition}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Market Share</span>
                <span className="text-sm font-medium text-white">{formatPercentage(data?.overview.marketShare || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Growth Rate</span>
                <span className="text-sm font-medium text-white">{formatPercentage(data?.overview.growthRate || 0)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Key KPIs</h3>
            <div className="space-y-3">
              {data?.kpis.map((kpi) => (
                <div key={kpi.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-white">{kpi.name}</p>
                    <p className="text-xs text-muted-foreground">{kpi.description}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${getStatusColor(kpi.status)}`}>
                      {kpi.unit === '%' ? formatPercentage(kpi.value as number) : kpi.unit === 'ms' ? `${kpi.value}ms` : formatNumber(kpi.value as number)}
                    </p>
                    <p className="text-xs text-muted-foreground">Target: {kpi.unit === '%' ? formatPercentage(kpi.target) : kpi.unit === 'ms' ? `${kpi.target}ms` : formatNumber(kpi.target)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle Column - Charts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Revenue Performance</h3>
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">{formatCurrency(data?.revenueMetrics.monthlyRevenue || 0)}</div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Conversion Funnel</h3>
              <div className="h-48 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-2">{formatPercentage(data?.conversionMetrics.funnelEfficiency || 0)}</div>
                  <p className="text-sm text-muted-foreground">Overall Funnel Efficiency</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Channel Performance</h3>
              <div className="h-48 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-2">{formatNumber(data?.conversionMetrics.channelPerformance[0]?.conversions || 0)}</div>
                  <p className="text-sm text-muted-foreground">Top Channel Conversions</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">User Engagement</h3>
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">{formatNumber(data?.userEngagement.monthlyActiveUsers || 0)}</div>
                <p className="text-sm text-muted-foreground">Monthly Active Users</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section - Business Health */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Business Health Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-muted-foreground mb-1">Uptime</div>
            <div className="text-2xl font-bold text-white">{formatPercentage(data?.businessHealth.uptime || 0)}</div>
            <div className="h-2 bg-white/10 rounded-full mt-2">
              <div className="h-2 bg-emerald-500 rounded-full" style={{ width: `${data?.businessHealth.uptime || 0}%` }}></div>
            </div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground mb-1">Stability</div>
            <div className="text-2xl font-bold text-white">{formatPercentage(data?.businessHealth.stabilityScore || 0)}</div>
            <div className="h-2 bg-white/10 rounded-full mt-2">
              <div className="h-2 bg-blue-500 rounded-full" style={{ width: `${data?.businessHealth.stabilityScore || 0}%` }}></div>
            </div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground mb-1">Growth</div>
            <div className="text-2xl font-bold text-white">{formatPercentage(data?.businessHealth.growthScore || 0)}</div>
            <div className="h-2 bg-white/10 rounded-full mt-2">
              <div className="h-2 bg-amber-500 rounded-full" style={{ width: `${data?.businessHealth.growthScore || 0}%` }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
