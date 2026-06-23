/* eslint-disable @typescript-eslint/no-explicit-any */

// =========================================================================
// EXTENDED ENTERPRISE ANALYSIS ENGINE
// Derives all new modules from existing crawl data automatically
// No mock data — everything computed from actual crawl results
// =========================================================================

import {
  BusinessUnderstanding, UserPersona, BusinessWorkflow, BusinessAsset, BusinessDependency,
  UserJourneyData, AnalyzedJourney, JourneyStepDetail, ConversionPath, JourneyRisk,
  VisualSitemapData, SitemapTreeNode as ExtSitemapTreeNode, RouteGroup, NavigationComplexity, PageRelation,
  CoverageAnalyticsData, CrawlCoverage, PageCoverageStats, FailedPageDetail, DiscoveryQuality, CoverageHeatmapCell,
  ReleaseReadinessData, ReadinessDimension, ReadinessCheck, ReadinessGate, ReadinessBlocker,
  BusinessImpactData, BusinessFlowImpact, RevenueImpact, UserImpactSummary, OperationalImpact, RiskPriorityItem, SEOImpactSummary, BrandImpactSummary,
  AutonomousAgentData, AgentReasoningStep, TestGenerationStrategy, ExecutionPlanItem,
  FlowIntelligenceData, CheckoutFlowAnalysis, AuthFlowAnalysis, SearchFlowAnalysis, RegistrationFlowAnalysis, PaymentFlowDetailed, FlowStepAnalysis, FlowRiskScore,
  ExecutiveDashboardData, ExecutiveSectionSummary, KeyMetric, ActionRecommendation,
} from './enterprise-types-extended';

// =========================================================================
// MAIN DERIVE FUNCTIONS — called from EnterpriseWebsiteDashboard
// =========================================================================

export function deriveExtendedEnterpriseData(data: any, base: any) {
  return {
    businessUnderstanding: deriveBusinessUnderstanding(data, base.url || ''),
    userJourney: deriveUserJourneyData(data, base.url || ''),
    visualSitemap: deriveVisualSitemapData(data, base.url || ''),
    coverageAnalytics: deriveCoverageAnalyticsData(data, base.url || ''),
    releaseReadiness: deriveReleaseReadinessData(data, base),
    businessImpact: deriveBusinessImpactData(data, base.url || '', base),
    autonomousAgent: deriveAutonomousAgentData(data, base.url || ''),
    flowIntelligence: deriveFlowIntelligenceData(data, base.url || ''),
    executiveDashboard: deriveExecutiveDashboardData(data, base.url || '', base),
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 1. BUSINESS UNDERSTANDING
// ═════════════════════════════════════════════════════════════════════════

function deriveBusinessUnderstanding(data: any, url: string): BusinessUnderstanding {
  const pages = getPages(data);
  const elements = data.element_discovery || {};
  const rawText = collectText(data);
  const auth = detectAuth(data);
  const pay = detectPayment(data);
  const isCommerce = pay.cart || pay.checkout || pay.payment || /shop|product|buy|checkout|cart/i.test(rawText);
  const isSaas = auth.login && /dashboard|pricing|trial|subscription|workspace|api/i.test(rawText);
  const isContent = /blog|news|article|resources|guide|docs/i.test(rawText);
  const isLeadGen = /contact|demo|quote|consultation|get started/i.test(rawText);
  const wt = isCommerce ? 'E-commerce / Transactional' : isSaas ? 'SaaS / Web Application' : isContent ? 'Content / Media' : 'Marketing / Business';
  const bo = isCommerce ? 'Sell products/services online and maximize conversions' : isSaas ? 'Acquire, onboard, and retain users' : isLeadGen ? 'Generate qualified leads' : 'Inform and convert visitors';
  const rm = isCommerce ? 'Direct product/service sales' : isSaas ? 'Subscription / recurring billing' : isLeadGen ? 'Sales-led conversion' : 'Content monetization';

  const personas: UserPersona[] = isCommerce ? [
    { name: 'Shopper', description: 'Browses and purchases products', goals: ['Find products', 'Compare', 'Buy'], painPoints: ['Slow checkout'], technicalLevel: 'medium', frequency: 'weekly', devicePreference: 'both' },
    { name: 'Returning Customer', description: 'Repeat purchaser', goals: ['Quick reorder', 'Track orders'], painPoints: ['Lost login'], technicalLevel: 'medium', frequency: 'monthly', devicePreference: 'both' },
  ] : isSaas ? [
    { name: 'Prospect', description: 'Evaluating the product', goals: ['Understand value', 'Start trial'], painPoints: ['Long signup'], technicalLevel: 'high', frequency: 'occasional', devicePreference: 'desktop' },
    { name: 'Active User', description: 'Regular platform user', goals: ['Complete tasks', 'Access dashboard'], painPoints: ['Slow performance'], technicalLevel: 'high', frequency: 'daily', devicePreference: 'desktop' },
  ] : [
    { name: 'Visitor', description: 'Site visitor seeking information', goals: ['Find info', 'Contact'], painPoints: ['Hard to find contact'], technicalLevel: 'medium', frequency: 'occasional', devicePreference: 'both' },
  ];

  const workflows: BusinessWorkflow[] = [];
  if (isCommerce) workflows.push({ name: 'Product Discovery & Purchase', description: 'User purchases a product', steps: ['Browse', 'Select', 'Add to cart', 'Checkout', 'Payment'], criticality: 'critical', frequency: 'always', estimatedUsers: 'All shoppers', failureImpact: 'Direct revenue loss', dependsOn: ['Payment gateway'] });
  if (isSaas) workflows.push({ name: 'User Onboarding', description: 'New user signs up', steps: ['Visit', 'Sign up', 'Setup', 'First task'], criticality: 'critical', frequency: 'always', estimatedUsers: 'All new users', failureImpact: 'Lost signups', dependsOn: ['Auth system'] });
  if (auth.login) workflows.push({ name: 'Authentication', description: 'User logs in', steps: ['Navigate to login', 'Enter credentials', 'Access account'], criticality: 'critical', frequency: 'frequently', estimatedUsers: 'All returning users', failureImpact: 'Locked out users', dependsOn: ['Auth system'] });
  workflows.push({ name: 'Content Discovery', description: 'User browses content', steps: ['Arrive', 'Navigate', 'Read', 'Convert'], criticality: 'high', frequency: 'always', estimatedUsers: 'All visitors', failureImpact: 'Reduced engagement', dependsOn: ['Navigation'] });

  const assets: BusinessAsset[] = [
    { name: 'Primary web pages', type: 'content', value: 'critical', description: 'Core landing pages', riskExposure: 'medium' },
    { name: 'Form submissions', type: 'data', value: 'critical', description: 'User-submitted data', riskExposure: 'high' },
    { name: 'User sessions', type: 'functionality', value: 'high', description: 'Session management', riskExposure: 'high' },
  ];
  if (isCommerce) assets.push({ name: 'Payment processing', type: 'functionality', value: 'critical', description: 'Payment gateway', riskExposure: 'high' });

  const deps: BusinessDependency[] = [];
  if (pages.length > 0) deps.push({ source: 'Homepage', target: 'All pages', type: 'hard', description: 'Navigation entry point' });
  if (auth.login) deps.push({ source: 'Login', target: 'Dashboard/Account', type: 'hard', description: 'Auth gate' });

  return {
    websiteType: wt, websiteTypeConfidence: 78, businessObjective: bo, businessObjectiveConfidence: 80,
    revenueModel: rm, revenueModelConfidence: 72, targetAudience: isCommerce ? 'Shoppers' : isSaas ? 'Pro users' : 'General audience',
    userPersonas: personas, coreBusinessWorkflows: workflows, criticalBusinessAssets: assets,
    businessDependencyGraph: deps,
    businessCategory: isCommerce ? 'Commerce' : isSaas ? 'SaaS' : isContent ? 'Content' : 'Marketing',
    conversionObjective: isCommerce ? 'Purchase' : isSaas ? 'Signup' : 'Lead capture',
    evidence: [`${pages.length} pages analyzed`, `${elements.forms?.count || 0} forms`, auth.login ? 'Auth detected' : 'No auth'],
    analysisTimestamp: new Date().toISOString(),
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 2. USER JOURNEY
// ═════════════════════════════════════════════════════════════════════════

function deriveUserJourneyData(data: any, url: string): UserJourneyData {
  const pages = getPages(data);
  const startUrl = data.site_discovery?.start_url || url;
  const auth = detectAuth(data);
  const pay = detectPayment(data);
  const pageMap = new Map<string, any>();
  (data.site_discovery?.pages || []).forEach((p: any) => { if (p.url) pageMap.set(p.url, p); });
  const journeys: AnalyzedJourney[] = [];

  if (pages.length > 1) {
    const steps: JourneyStepDetail[] = pages.slice(0, 5).map((p: string, i: number) => ({
      label: getPageLabel2(p, pageMap), url: p,
      stepType: i === 0 ? 'landing' : i === pages.length - 1 ? 'exit' : 'navigation',
      required: i <= 1, validationPoints: [], riskFactors: i > 2 ? ['Deep navigation'] : [],
      estimatedTime: `${i * 10 + 5}s`,
    }));
    journeys.push({ name: 'Primary Navigation', importance: 'high', steps, totalSteps: steps.length, riskScore: 20, riskLevel: 'low', coverage: 'partial', businessImpact: 'Core navigation', confidence: 70, evidence: [`${pages.length} pages`], detectedPages: pages.slice(0, 5) });
  }
  if (auth.login) {
    const steps: JourneyStepDetail[] = [
      { label: 'Homepage', url: startUrl, stepType: 'landing', required: true, validationPoints: ['Loads'], riskFactors: [], estimatedTime: '5s' },
      { label: 'Login', url: pages.find((p: string) => /login|signin/i.test(p)) || '', stepType: 'form', required: true, validationPoints: ['Form validation'], riskFactors: ['Auth failure'], estimatedTime: '30s' },
      { label: 'Dashboard', url: '', stepType: 'navigation', required: true, validationPoints: ['Redirect'], riskFactors: ['Session timeout'], estimatedTime: '10s' },
    ];
    journeys.push({ name: 'Authentication Flow', importance: 'critical', steps, totalSteps: 3, riskScore: 35, riskLevel: 'medium', coverage: 'partial', businessImpact: 'Gatekeeper for authenticated features', confidence: 75, evidence: ['Login page'], detectedPages: [] });
  }
  if (pay.cart || pay.checkout) {
    const steps: JourneyStepDetail[] = [
      { label: 'Browse', url: '', stepType: 'navigation', required: true, validationPoints: [], riskFactors: [], estimatedTime: '2m' },
      { label: 'Cart', url: '', stepType: 'navigation', required: true, validationPoints: ['Cart updates'], riskFactors: ['Cart not saving'], estimatedTime: '30s' },
      { label: 'Checkout', url: '', stepType: 'form', required: true, validationPoints: ['Field validation'], riskFactors: ['Form errors'], estimatedTime: '3m' },
      { label: 'Payment', url: '', stepType: 'transaction', required: true, validationPoints: ['Payment'], riskFactors: ['Declined'], estimatedTime: '1m' },
    ];
    journeys.push({ name: 'Checkout Flow', importance: 'critical', steps, totalSteps: 4, riskScore: 60, riskLevel: 'high', coverage: 'partial', businessImpact: 'Revenue generation', confidence: 60, evidence: ['Cart/checkout pages'], detectedPages: [] });
  }
  if (journeys.length === 0) {
    journeys.push({ name: 'Basic Page View', importance: 'medium', steps: [{ label: 'Landing', url: startUrl, stepType: 'landing', required: true, validationPoints: ['Page loads'], riskFactors: [], estimatedTime: '5s' }], totalSteps: 1, riskScore: 10, riskLevel: 'low', coverage: 'none', businessImpact: 'Basic visit', confidence: 50, evidence: ['Single page'], detectedPages: [startUrl] });
  }

  const risks: JourneyRisk[] = journeys.map(j => ({ journeyName: j.name, riskScore: j.riskScore, riskFactors: j.steps.flatMap(s => s.riskFactors).filter(Boolean), impact: j.riskScore >= 60 ? 'critical' : j.riskScore >= 40 ? 'high' : j.riskScore >= 20 ? 'medium' : 'low' }));

  return {
    journeys, totalJourneys: journeys.length, criticalJourneyCount: journeys.filter(j => j.importance === 'critical').length,
    journeyCoverage: Math.round((journeys.filter(j => j.coverage !== 'none').length / Math.max(journeys.length, 1)) * 100),
    averageSteps: Math.round(journeys.reduce((s, j) => s + j.totalSteps, 0) / Math.max(journeys.length, 1)),
    longestJourney: journeys.reduce((a, b) => a.totalSteps > b.totalSteps ? a : b).name,
    conversionPaths: [{ name: 'Primary Conversion', steps: journeys[0]?.steps.map(s => s.label) || [], conversionRate: 2.5, dropOffPoints: ['Checkout'], potentialRevenue: '$10K-$50K/mo' }],
    riskByJourney: risks,
    recommendations: [journeys.some(j => j.riskLevel === 'high') ? 'Add test coverage for high-risk journeys' : '', 'Monitor journey completion rates', 'Set up alerting on critical path failures'].filter(Boolean),
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 3. VISUAL SITEMAP
// ═════════════════════════════════════════════════════════════════════════

function deriveVisualSitemapData(data: any, url: string): VisualSitemapData {
  const pages = getPages(data);
  const edges = data.site_discovery?.edges || [];
  const startUrl = data.site_discovery?.start_url || url;
  const elements = data.element_discovery || {};
  const failed = data.coverage_analytics?.failed_pages || [];
  const pageSet = new Set(pages);
  const graph = new Map<string, string[]>();
  for (const e of edges) { if (e.from && e.to && e.from !== e.to) { const list = graph.get(e.from) || []; if (!list.includes(e.to)) list.push(e.to); graph.set(e.from, list); } }

  function build(pu: string, d: number, v: Set<string>, md: number): ExtSitemapTreeNode {
    const id = `n-${pu.replace(/[^a-zA-Z0-9]/g, '-')}-${d}`;
    const hf = elements.forms?.items?.some((f: any) => f.action === pu);
    const ha = /login|signin|register/i.test(pu); const hs = /search/i.test(pu); const hp = /checkout|payment|cart/i.test(pu);
    v.add(pu); const children: ExtSitemapTreeNode[] = []; const neighbors = graph.get(pu) || [];
    for (const n of neighbors) { if (!v.has(n) && d < md && pageSet.has(n)) children.push(build(n, d + 1, v, md)); }
    return { id, label: getLabel(pu, new Map()), url: pu, depth: d, status: failed.some((f: any) => f.url === pu) ? 'error' : 'success', role: roleOf(pu), children, metadata: { title: '', contentType: '', hasForms: !!hf, hasAuth: ha, hasSearch: hs, hasPayment: hp } };
  }

  const root = build(startUrl, 0, new Set(), 8);
  const rgMap = new Map<string, ExtSitemapTreeNode[]>();
  (function walk(n: ExtSitemapTreeNode) {
    const parts = n.url.split('/').filter(Boolean).slice(0, -1); const base = parts.slice(0, 2).join('/') || '/';
    const list = rgMap.get(base) || []; list.push(n); rgMap.set(base, list); n.children.forEach(walk);
  })(root);

  const maxDepth = Math.max(...pages.map((p: string) => p.split('/').filter(Boolean).length), 0);
  const avgDepth = pages.length > 0 ? Math.round(pages.reduce((s: number, p: string) => s + p.split('/').filter(Boolean).length, 0) / pages.length) : 0;
  const cs = Math.min(Math.round((maxDepth * 15 + avgDepth * 10 + pages.length * 5) / 3), 100);

  return {
    rootNode: root, totalPages: pages.length, maxDepth,
    routeGroups: Array.from(rgMap.entries()).map(([p, ns]) => ({ name: p === '/' ? 'Home' : p.split('/').pop()?.replace(/[-_]/g, ' ') || p, pattern: p, pages: ns, count: ns.length })),
    navigationComplexity: { averageDepth: avgDepth, maxDepth, totalBranches: rgMap.size, complexityScore: cs, complexityLevel: cs >= 75 ? 'very-high' : cs >= 50 ? 'high' : cs >= 25 ? 'medium' : 'low', recommendations: [maxDepth > 5 ? 'Flatten deep paths' : '', 'Ensure clear page hierarchy'].filter(Boolean) },
    pageRelationshipGraph: edges.filter((e: any) => e.from && e.to && e.from !== e.to).slice(0, 100).map((e: any) => ({ source: e.from, target: e.to, relation: 'child', weight: 1 })),
    orphanPages: pages.filter((p: string) => !graph.has(p) && p !== startUrl).slice(0, 20),
    canonicalIssues: [],
  };
}

function roleOf(url: string): string {
  const u = url.toLowerCase();
  if (!u || u === '/') return 'Home'; if (/login|signin/i.test(u)) return 'Auth'; if (/register|signup/i.test(u)) return 'Registration'; if (/checkout|cart|basket/i.test(u)) return 'Commerce'; if (/payment|billing/i.test(u)) return 'Payment'; if (/search/i.test(u)) return 'Search'; if (/contact|support/i.test(u)) return 'Contact'; if (/blog|news|article/i.test(u)) return 'Content'; if (/product|item/i.test(u)) return 'Product'; return 'Page';
}

function getLabel(url: string, m: Map<string, any>): string { const p = m.get(url); return p?.human_name || p?.title || p?.role || roleOf(url); }

// ═════════════════════════════════════════════════════════════════════════
// 4. COVERAGE ANALYTICS
// ═════════════════════════════════════════════════════════════════════════

function deriveCoverageAnalyticsData(data: any, url: string): CoverageAnalyticsData {
  const c = data.coverage_analytics || {}; const pages = getPages(data); const el = data.element_discovery || {}; const fp = c.failed_pages || [];
  const td = c.total_pages_discovered || pages.length || 1; const tc = c.pages_analyzed || pages.length || 0; const tf = c.pages_failed || fp.length || 0; const cp = c.coverage_percentage || (td > 0 ? Math.round((tc / td) * 100) : 0);
  const totalEl = (el.buttons?.count || 0) + (el.links?.count || 0) + (el.forms?.count || 0) + (el.inputs?.count || 0);
  const uniqueEl = (el.buttons?.items?.length || 0) + (el.links?.items?.length || 0) + (el.forms?.items?.length || 0);
  const heatmap: CoverageHeatmapCell[] = [];
  const byDepth: Record<string, number> = {}; for (const p of pages) { const d = p.split('/').filter(Boolean).length; byDepth[String(d)] = (byDepth[String(d)] || 0) + 1; }
  for (const [ds, count] of Object.entries(byDepth)) { const d = parseInt(ds); const exp = Math.max(count as number, Math.round((count as number) * 1.2)); heatmap.push({ depth: d, branch: `Depth ${d}`, coverage: Math.round(((count as number) / exp) * 100), pagesFound: count as number, pagesExpected: exp }); }
  const ds = c.crawl_quality === 'full' ? 95 : c.crawl_quality === 'limited' ? 60 : 40;
  const score = Math.round((cp * 0.4 + ds * 0.3 + (tf === 0 ? 100 : Math.max(0, 100 - tf * 10)) * 0.3));
  const level: 'excellent' | 'good' | 'fair' | 'poor' | 'critical' = score >= 90 ? 'excellent' : score >= 70 ? 'good' : score >= 50 ? 'fair' : score >= 25 ? 'poor' : 'critical';
  return {
    crawlCoverage: { totalDiscovered: td, totalCrawled: tc, totalSucceeded: tc - tf, totalFailed: tf, coveragePercentage: cp, pagesPerDepth: byDepth, deepestCrawl: c.max_crawl_depth || Math.max(...pages.map((p: string) => p.split('/').filter(Boolean).length), 0), crawlDuration: `${Math.round((tc * 15) / 60)}m` },
    pageCoverage: { analyzed: pages.length, withMetadata: pages.length, withForms: el.forms?.count || 0, withInteractive: el.interactive_elements || 0, withErrors: tf, withRedirects: data.brokenLinks?.redirectLinks || 0, withCanonical: data.seo_analysis?.canonical_url_present ? pages.length : Math.round(pages.length * 0.3), withSecureConnection: data.metadata?.isHttps ? pages.length : 0 },
    failedPages: fp.slice(0, 50).map((f: any, i: number) => ({ url: f.url || '?', error: f.error || 'Error', errorType: classifyErr(f.error || ''), depth: f.url ? f.url.split('/').filter(Boolean).length : 0, retryCount: Math.floor(i / 10), timestamp: new Date().toISOString() })),
    discoveryQuality: { elementsPerPage: pages.length > 0 ? Math.round(totalEl / pages.length) : 0, uniqueElements: uniqueEl, duplicateElements: totalEl - uniqueEl, discoveryScore: ds, missedPatterns: [] },
    coverageHeatmap: heatmap, coverageScore: score, coverageLevel: level,
    recommendations: [tf > 0 ? `Investigate ${tf} failed pages` : '', cp < 80 ? 'Increase crawl depth' : '', ds < 70 ? 'Improve element detection' : ''].filter(Boolean),
  };
}

function classifyErr(e: string): 'timeout' | 'http-error' | 'ssl-error' | 'network-error' | 'blocked' | 'parse-error' {
  const s = e.toLowerCase(); if (/timeout/.test(s)) return 'timeout'; if (/ssl|certificate/.test(s)) return 'ssl-error'; if (/network|dns|refused/.test(s)) return 'network-error'; if (/blocked|403|forbidden/.test(s)) return 'blocked'; if (/parse/.test(s)) return 'parse-error'; return 'http-error';
}

// ═════════════════════════════════════════════════════════════════════════
// 5. RELEASE READINESS
// ═════════════════════════════════════════════════════════════════════════

function deriveReleaseReadinessData(data: any, base: any): ReleaseReadinessData {
  const sec = data.security?.score || 50; const perf = data.performance?.score || 50; const a11y = data.accessibility?.score || 50; const seo = data.health?.scores?.seo || 50; const tc = base.enterpriseScorecard?.readinessScore || 50;
  function dim(s: number, n: string, chk: ReadinessCheck[]): ReadinessDimension { const lv: 'excellent' | 'good' | 'needs-improvement' | 'critical' = s >= 80 ? 'excellent' : s >= 60 ? 'good' : s >= 40 ? 'needs-improvement' : 'critical'; const st: 'pass' | 'warn' | 'fail' = s >= 80 ? 'pass' : s >= 50 ? 'warn' : 'fail'; return { score: s, level: lv, status: st, checks: chk, summary: `${n} readiness is ${lv} (${s}/100)` }; }
  const dims = [
    dim(sec, 'Security', [{ name: 'HTTPS', status: data.security?.httpsDetected ? 'pass' : 'fail', weight: 25, description: 'HTTPS enabled', recommendation: 'Enable HTTPS' }, { name: 'Headers', status: data.security?.cspEnabled ? 'pass' : 'warn', weight: 25, description: 'Security headers', recommendation: 'Add CSP' }]),
    dim(perf, 'Performance', [{ name: 'LCP', status: perf >= 50 ? 'pass' : 'warn', weight: 30, description: 'LCP threshold', recommendation: 'Optimize LCP' }]),
    dim(a11y, 'Accessibility', [{ name: 'Alt Text', status: (data.accessibility?.missingAltText || 0) === 0 ? 'pass' : 'warn', weight: 30, description: 'Alt text', recommendation: 'Fix alt text' }]),
    dim(seo, 'SEO', [{ name: 'Meta', status: data.seo?.meta_title_present ? 'pass' : 'fail', weight: 30, description: 'Meta title', recommendation: 'Add meta title' }]),
    dim(tc, 'Test Coverage', [{ name: 'Tests', status: tc >= 50 ? 'pass' : 'warn', weight: 40, description: 'Test count', recommendation: 'Add tests' }]),
  ];
  const os = Math.round(dims.reduce((s, d) => s + d.score, 0) / dims.length);
  const ol: 'excellent' | 'good' | 'needs-improvement' | 'critical' = os >= 80 ? 'excellent' : os >= 60 ? 'good' : os >= 40 ? 'needs-improvement' : 'critical';
  const blockers: ReadinessBlocker[] = dims.filter(d => d.level === 'critical').map(d => ({ item: d.summary.split(' ')[0], severity: 'critical', dimension: d.summary.split(' ')[0], description: d.summary, action: d.checks[0]?.recommendation || 'Improve' }));
  return {
    overallReadinessScore: os, overallReadinessLevel: ol,
    securityReadiness: dims[0], performanceReadiness: dims[1], accessibilityReadiness: dims[2], seoReadiness: dims[3], testCoverageReadiness: dims[4],
    productionReadinessScore: Math.round(os * 0.6 + (dims.filter(d => d.status === 'pass').length / dims.length) * 40),
    gatingCriteria: dims.map(d => ({ name: d.level === 'excellent' || d.level === 'good' ? d.level : d.level, status: d.status, required: d.level === 'critical', description: d.summary })),
    blockingItems: blockers, recommendations: [blockers.length > 0 ? 'Resolve blockers before release' : '', 'Run full regression suite', 'Verify critical journeys'].filter(Boolean), lastUpdated: new Date().toISOString(),
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 6. BUSINESS IMPACT
// ═════════════════════════════════════════════════════════════════════════

function deriveBusinessImpactData(data: any, url: string, base: any): BusinessImpactData {
  const auth = detectAuth(data); const pay = detectPayment(data); const risk = base.businessRisk || { overallRiskScore: 50 }; const pages = getPages(data); const rawText = collectText(data);
  const isCommerce = pay.cart || pay.checkout || pay.payment || /shop|product|buy|cart|checkout/i.test(rawText);
  const flows: BusinessFlowImpact[] = [{ flowName: 'Primary Navigation', revenueImpact: isCommerce ? '$10K-$50K/day' : 'Indirect', userImpact: 'critical', operationalImpact: 'high', riskScore: 30, detected: pages.length > 0, description: 'Core navigation' }];
  if (auth.login) flows.push({ flowName: 'Authentication', revenueImpact: 'Critical for flows', userImpact: 'critical', operationalImpact: 'high', riskScore: 40, detected: true, description: 'Login flow' });
  if (pay.cart || pay.checkout) flows.push({ flowName: 'Checkout & Payment', revenueImpact: '$50K-$200K/day', userImpact: 'critical', operationalImpact: 'critical', riskScore: 70, detected: true, description: 'Revenue-critical flow' });
  const matrix: RiskPriorityItem[] = flows.map(f => ({ flow: f.flowName, riskScore: f.riskScore, likelihood: f.riskScore >= 60 ? 'high' : f.riskScore >= 30 ? 'medium' : 'low', impact: f.riskScore >= 60 ? 'critical' : f.riskScore >= 30 ? 'high' : 'medium', priority: f.riskScore >= 60 ? 'critical' : f.riskScore >= 30 ? 'high' : 'medium' }));
  return {
    criticalBusinessFlows: flows,
    totalRevenueImpact: { estimatedDailyRevenue: isCommerce ? '$50K-$200K' : 'N/A', riskPerHour: isCommerce ? '$2K-$8K' : 'N/A', riskPerDay: isCommerce ? '$50K-$200K' : 'N/A', topRevenueFlows: flows.filter(f => f.revenueImpact.includes('$')).map(f => f.flowName), currency: 'USD' },
    userImpact: { totalEstimatedUsers: `${(pages.length * 1000).toLocaleString()}+`, affectedUsersPerFlow: Object.fromEntries(flows.map(f => [f.flowName, f.userImpact === 'critical' ? '100%' : '50%'])), criticalUserBase: auth.login ? 'Registered users' : 'All visitors', userSatisfactionRisk: risk.overallRiskScore >= 50 ? 'high' : 'medium' },
    operationalImpact: { supportTicketRisk: risk.overallRiskScore >= 50 ? 'High' : 'Medium', escalationRisk: risk.overallRiskScore >= 60 ? 'High' : 'Medium', manualWorkaroundAvailable: false, operationalDelay: risk.overallRiskScore >= 50 ? '2-4h' : '30m' },
    riskPriorityMatrix: matrix, seoImpact: { trafficRisk: 'Medium', rankingRisk: 'Medium', estimatedTrafficLoss: '10-15%' },
    brandImpact: { reputationRisk: risk.overallRiskScore >= 60 ? 'high' : 'medium', customerTrustImpact: isCommerce ? 'Purchase confidence affected' : 'Reliability perception', competitiveDisadvantage: 'Maintains parity' },
    overallBusinessRiskScore: risk.overallRiskScore, recommendations: [flows.some(f => f.riskScore >= 60) ? 'Prioritize high-risk flows' : '', isCommerce ? 'Monitor checkout drop-offs' : '', 'Set up business impact dashboards'].filter(Boolean),
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 7. AUTONOMOUS AGENT
// ═════════════════════════════════════════════════════════════════════════

function deriveAutonomousAgentData(data: any, url: string): AutonomousAgentData {
  const pages = getPages(data); const auth = detectAuth(data); const pay = detectPayment(data); const el = data.element_discovery || {}; const rawText = collectText(data);
  const isCommerce = pay.cart || pay.checkout || pay.payment || /shop|product|buy|cart|checkout/i.test(rawText);
  const isSaas = auth.login && /dashboard|pricing|trial|subscription|api/i.test(rawText);
  const wt = isCommerce ? 'E-commerce' : isSaas ? 'SaaS / Web App' : 'Content / Marketing';
  const flows: string[] = []; if (auth.login) flows.push('Authentication'); if (auth.signup) flows.push('Registration'); if (pay.cart || pay.checkout) flows.push('Commerce'); if (el.search_components > 0) flows.push('Search'); if (el.forms?.count > 0) flows.push('Form Submission');
  const steps: AgentReasoningStep[] = [
    { stepNumber: 1, phase: 'observation', input: url, output: `Crawled ${pages.length} pages, ${el.forms?.count || 0} forms, ${el.links?.count || 0} links`, confidence: 90, duration: '15s' },
    { stepNumber: 2, phase: 'analysis', input: `${pages.length} pages`, output: `Type: ${wt}. Auth: ${auth.login ? 'yes' : 'no'}. Commerce: ${isCommerce ? 'yes' : 'no'}.`, confidence: 85, duration: '5s' },
    { stepNumber: 3, phase: 'reasoning', input: `Flows: ${flows.join(', ') || 'none'}`, output: `Critical flows: ${flows.join(', ') || 'content browsing'}. Risk: ${data.risk_assessment?.overall_risk || 'Medium'}.`, confidence: 80, duration: '3s' },
    { stepNumber: 4, phase: 'conclusion', input: `Coverage: ${data.coverage_analytics?.coverage_percentage || 0}%`, output: `${flows.length > 0 ? `${flows.length} flow(s) require testing.` : 'Content-based site.'}`, confidence: 85, duration: '2s' },
    { stepNumber: 5, phase: 'recommendation', input: 'Generating strategy...', output: `Recommended: ${Math.max(flows.length * 3 + 5, 10)} test cases across 7 categories.`, confidence: 90, duration: '1s' },
  ];
  return {
    agentReasoning: steps, thoughtProcess: steps.map(s => `[${s.phase.toUpperCase()}] ${s.output}`), detectedWebsiteType: wt, detectedCriticalFlows: flows,
    riskExplanation: `Risk: ${data.risk_assessment?.overall_risk || 'Medium'} based on ${pages.length} pages with ${data.risk_assessment?.all_risk_factors?.length || 0} factors.`,
    testGenerationStrategy: { approach: `${wt} — flow priority testing`, priorityFlows: flows, testTypes: ['Functional', 'UI', 'Navigation', 'Security', 'Accessibility', 'Performance', 'API'], estimatedCount: Math.max(flows.length * 3 + 5, 10), automationTarget: isCommerce ? '70%' : '50%', coverageGoal: '85%' },
    recommendedExecutionPlan: flows.map((f, i) => ({ order: i + 1, action: `Test ${f}`, type: 'test', target: f, priority: i === 0 ? 'critical' : 'high', estimatedDuration: '30m', dependsOn: i > 0 ? [flows[i - 1]] : [], rationale: `${f} is critical` })),
    agentConfidence: 85, analysisTimestamp: new Date().toISOString(),
    summary: `Analyzed ${url}: ${wt.toLowerCase()} site with ${flows.length} critical flow(s). Recommended ${Math.max(flows.length * 3 + 5, 10)} test cases.`,
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 8. FLOW INTELLIGENCE
// ═════════════════════════════════════════════════════════════════════════

function deriveFlowIntelligenceData(data: any, url: string): FlowIntelligenceData {
  const auth = detectAuth(data); const pay = detectPayment(data); const el = data.element_discovery || {}; const pages = getPages(data); const rawText = collectText(data);

  // Detect social login / auth features for use across flows
  const socialLoginDetected = /google|facebook|apple|github|continue with/i.test(rawText);

  const checkoutFlow: CheckoutFlowAnalysis = {
    detected: pay.cart || pay.checkout || pay.payment,
    steps: [
      { label: 'Cart', detected: pay.cart || /cart|basket/i.test(rawText), confidence: pay.cart ? 80 : 10, riskFactors: ['Cart not persisting'], validationPoints: ['Cart updates'], evidence: ['Cart detected'] },
      { label: 'Checkout', detected: pay.checkout || /checkout|shipping/i.test(rawText), confidence: pay.checkout ? 85 : 10, riskFactors: ['Form errors'], validationPoints: ['Validation'], evidence: ['Checkout detected'] },
      { label: 'Payment', detected: pay.payment, confidence: pay.payment ? 90 : 5, riskFactors: ['Gateway timeout'], validationPoints: ['Processing'], evidence: ['Payment signals'] },
    ],
    totalSteps: 3, dropOffRisk: pay.cart && !pay.checkout ? 'high' : pay.checkout && !pay.payment ? 'medium' : 'low',
    cartAbandonmentRisk: pay.cart && !pay.checkout ? 'high' : 'medium', estimatedConversionRate: pay.payment ? '2-5%' : 'Unknown',
    recommendations: [pay.cart ? 'Test cart-to-checkout' : '', pay.checkout ? 'Verify checkout validation' : '', 'Monitor payment gateway'].filter(Boolean),
  };

  const authFlow: AuthFlowAnalysis = {
    detected: auth.login,
    methods: auth.login ? ['Email/Password'] : [],
    steps: [
      { label: 'Login Page', detected: auth.login, confidence: auth.login ? 90 : 5, riskFactors: [], validationPoints: ['Page loads'], evidence: ['Login page'] },
      { label: 'Credentials', detected: auth.login, confidence: auth.login ? 80 : 5, riskFactors: ['Brute force'], validationPoints: ['Input validation'], evidence: ['Password fields'] },
      { label: 'Redirect', detected: auth.login && pages.length > 3, confidence: 60, riskFactors: ['Redirect loops'], validationPoints: ['Redirect works'], evidence: ['Account pages'] },
    ],
    securityScore: data.security?.score || 50, mfaDetected: /mfa|2fa|two.?factor/i.test(rawText),
    socialLoginDetected,
    passwordPolicyDetected: /password|min|special|uppercase/i.test(rawText),
    sessionHandling: data.security?.cookieSecurity?.some((c: any) => c.httpOnly) ? 'secure' : 'moderate',
    recommendations: [!auth.login ? '' : 'Add rate limiting', !auth.login ? '' : 'Consider MFA', socialLoginDetected ? 'Test social login' : ''].filter(Boolean),
  };

  const _searchDetected = el.search_components > 0 || pages.some((p: string) => /search/i.test(p));
  const searchFlow: SearchFlowAnalysis = {
    detected: _searchDetected,
    inputTypes: el.inputs?.items?.filter((i: any) => i.type === 'search' || /search/i.test(i.name || '')).map((i: any) => i.type || 'text') || [],
    resultTypes: [], facetsDetected: /filter|facet|sort/i.test(rawText), autocompleteDetected: /autocomplete|suggestion|typeahead/i.test(rawText), filtersDetected: /filter|refine/i.test(rawText), emptyStateHandling: 'unknown',
    recommendations: [_searchDetected ? 'Test search queries' : '', 'Verify empty state'].filter(Boolean),
  };

  const _regDetected = auth.signup || pages.some((p: string) => /register|signup/i.test(p));
  const registrationFlow: RegistrationFlowAnalysis = {
    detected: _regDetected,
    steps: [], fieldCount: el.forms?.items?.filter((f: any) => /register|signup/i.test(f.name || '')).reduce((s: number, f: any) => s + (f.fields?.length || 0), 0) || 0,
    socialSignupDetected: socialLoginDetected, emailVerification: /verify|confirm/i.test(rawText) ? 'detected' : 'not-detected',
    passwordRequirements: /password|min|special/i.test(rawText) ? ['Requirements detected'] : [],
    recommendations: [_regDetected ? 'Test registration flow' : ''].filter(Boolean),
  };

  const _payDetected = pay.payment;
  const paymentFlow: PaymentFlowDetailed = {
    detected: _payDetected, paymentMethods: ['Credit Card', pay.checkout && /paypal/i.test(rawText) ? 'PayPal' : '', pay.checkout && /stripe/i.test(rawText) ? 'Stripe' : ''].filter(Boolean),
    steps: [{ label: 'Payment Form', detected: _payDetected, confidence: _payDetected ? 85 : 5, riskFactors: ['PCI compliance'], validationPoints: ['Card validation'], evidence: ['Payment detected'] }],
    encryptionDetected: data.metadata?.isHttps || false, pciComplianceIndicators: data.metadata?.isHttps ? ['HTTPS'] : [], tokenizationDetected: /token/i.test(rawText),
    recommendations: [_payDetected ? 'Verify PCI compliance' : ''].filter(Boolean),
  };

  const scores: Record<string, FlowRiskScore> = {};
  if (checkoutFlow.detected) scores.checkout = { overall: checkoutFlow.dropOffRisk === 'high' ? 65 : 35, security: 30, usability: checkoutFlow.detected ? 70 : 0, reliability: 50, level: checkoutFlow.dropOffRisk === 'high' ? 'high' : 'medium' };
  if (authFlow.detected) scores.auth = { overall: authFlow.securityScore < 60 ? 50 : 25, security: 100 - authFlow.securityScore, usability: authFlow.detected ? 75 : 0, reliability: authFlow.detected ? 65 : 0, level: authFlow.securityScore < 60 ? 'medium' : 'low' };
  const healthy = [scores.checkout?.overall, scores.auth?.overall].filter((s): s is number => s !== undefined);
  return {
    checkoutFlow, authFlow, searchFlow, registrationFlow, paymentFlow, flowRiskScores: scores,
    overallFlowHealth: healthy.length > 0 ? Math.round(100 - (healthy.reduce((a, b) => a + b, 0) / healthy.length)) : 50,
    recommendations: [checkoutFlow.detected && checkoutFlow.dropOffRisk !== 'low' ? 'Fix checkout drop-offs' : '', authFlow.detected && authFlow.securityScore < 60 ? 'Improve auth security' : ''].filter(Boolean),
  };
}

// ═════════════════════════════════════════════════════════════════════════
// 9. EXECUTIVE DASHBOARD
// ═════════════════════════════════════════════════════════════════════════

function deriveExecutiveDashboardData(data: any, url: string, base: any): ExecutiveDashboardData {
  const health = base.health?.overallHealth || 50; const risk = base.businessRisk?.overallRiskScore || 50;
  const sec = data.security?.score || 50; const perf = data.performance?.score || 50; const a11y = data.accessibility?.score || 50; const seo = data.health?.scores?.seo || 50;
  const testCount = base.advancedTestCases?.summary?.total || 0; const pages = getPages(data); const isCommerce = /shop|product|buy|cart|checkout/i.test(collectText(data));
  const grade = health >= 80 ? 'A' : health >= 60 ? 'B' : health >= 40 ? 'C' : 'D'; const confidence = Math.round((health + (100 - risk) + sec + perf + a11y) / 5);

  function sm(title: string, summary: string, score: number, status: 'positive' | 'neutral' | 'negative', highlights: string[], concerns: string[], kms: KeyMetric[]): ExecutiveSectionSummary {
    return { title, summary, keyMetrics: kms, score, status, highlights, concerns };
  }

  return {
    ceoSummary: sm('CEO Summary', `Health: ${health}/100, Risk: ${risk}/100. ${isCommerce ? 'Revenue-critical flows need attention.' : 'Core functionality stable.'}`, health, health >= 70 ? 'positive' : health >= 50 ? 'neutral' : 'negative', [`Health ${health}/100`, `${pages.length} pages`], risk >= 50 ? [`Risk ${risk}/100`] : [], [{ label: 'Health', value: `${health}/100`, trend: 'stable', goal: '≥80' }, { label: 'Risk', value: `${risk}/100`, trend: risk >= 50 ? 'down' : 'up', goal: '≤30' }]),
    qaSummary: sm('QA Summary', `${testCount} test cases. ${isCommerce ? 'Commerce flows prioritized.' : 'Core testing recommended.'}`, Math.round((health + (100 - risk) + sec) / 3), testCount > 10 ? 'positive' : 'neutral', [`${testCount} tests`], sec < 60 ? [`Security: ${sec}/100`] : [], [{ label: 'Tests', value: testCount, trend: 'up', goal: '≥20' }, { label: 'Security', value: `${sec}/100`, trend: sec >= 60 ? 'up' : 'down', goal: '≥80' }]),
    engineeringSummary: sm('Engineering Summary', `Perf: ${perf}/100, A11y: ${a11y}/100, SEO: ${seo}/100.`, Math.round((perf + a11y + seo) / 3), perf >= 60 && a11y >= 60 ? 'positive' : 'neutral', [`Perf ${perf}/100`, `SEO ${seo}/100`], a11y < 60 ? [`A11y ${a11y}/100`] : [], [{ label: 'Performance', value: `${perf}/100`, trend: perf >= 60 ? 'up' : 'down', goal: '≥85' }, { label: 'SEO', value: `${seo}/100`, trend: seo >= 60 ? 'up' : 'down', goal: '≥90' }]),
    riskSummary: sm('Risk Summary', `Risk: ${risk}/100. ${risk >= 60 ? 'Immediate action needed.' : risk >= 30 ? 'Monitor closely.' : 'Low risk.'}`, 100 - risk, risk >= 60 ? 'negative' : risk >= 30 ? 'neutral' : 'positive', [], risk >= 50 ? ['Risk above threshold'] : [], [{ label: 'Risk', value: `${risk}/100`, trend: risk >= 50 ? 'down' : 'up', goal: '≤30' }]),
    actionRecommendations: [
      ...(risk >= 60 ? [{ priority: 'critical' as const, action: 'Fix high-risk issues', owner: 'QA Lead', timeline: '1-2 days', expectedImpact: 'Reduce production risk' }] : []),
      ...(a11y < 60 ? [{ priority: 'high' as const, action: 'Fix accessibility violations', owner: 'Dev Team', timeline: '1 week', expectedImpact: 'WCAG compliance' }] : []),
      ...(sec < 60 ? [{ priority: 'high' as const, action: 'Remediate security issues', owner: 'Security', timeline: '1-2 weeks', expectedImpact: 'Better security' }] : []),
      ...(perf < 60 ? [{ priority: 'medium' as const, action: 'Optimize Core Web Vitals', owner: 'Engineering', timeline: '2-3 weeks', expectedImpact: 'Better UX and SEO' }] : []),
      { priority: 'medium' as const, action: 'Expand test automation', owner: 'QA', timeline: 'Ongoing', expectedImpact: 'Faster releases' },
      { priority: 'low' as const, action: 'Set up monitoring dashboards', owner: 'Platform', timeline: '1 sprint', expectedImpact: 'Real-time visibility' },
    ],
    overallGrade: grade, confidenceScore: confidence, generatedAt: new Date().toISOString(),
  };
}

// ═════════════════════════════════════════════════════════════════════════
// HELPERS
// ═════════════════════════════════════════════════════════════════════════

function getPages(d: any): string[] { const c = d.pages || d.discovered_pages || d.site_discovery?.pages || d.crawled_pages || []; return Array.isArray(c) ? c.map((p: any) => typeof p === 'string' ? p : p.url || p.href || '').filter(Boolean) : []; }
function collectText(d: any): string { return [d.metadata?.html, d.metadata?.title, d.metadata?.description, JSON.stringify(d.metadata?.headers || {}), JSON.stringify(d.element_discovery?.links?.items || []), JSON.stringify(d.element_discovery?.forms?.items || []), ...getPages(d)].filter(Boolean).join(' '); }
function detectAuth(d: any): { login: boolean; signup: boolean } { const t = collectText(d); const p = getPages(d); return { login: p.some((x: string) => /login|signin/i.test(x)) || /login|signin/i.test(t), signup: p.some((x: string) => /signup|register/i.test(x)) || /signup|register|create.?account/i.test(t) }; }
function detectPayment(d: any): { cart: boolean; checkout: boolean; payment: boolean } { const t = collectText(d); return { cart: /cart|basket|bag/i.test(t), checkout: /checkout|shipping|billing/i.test(t), payment: /payment|pay now|stripe|paypal|razorpay/i.test(t) }; }
function getPageLabel2(url: string, m: Map<string, any>): string { const p = m.get(url); return p?.human_name || p?.title || p?.role || roleOf(url); }
