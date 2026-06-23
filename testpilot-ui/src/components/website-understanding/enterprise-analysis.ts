/* eslint-disable @typescript-eslint/no-explicit-any */

// =========================================================================
// ENTERPRISE ANALYSIS ENGINE
// Derives all enterprise analysis dimensions from raw crawl data
// =========================================================================

import {
  EnterpriseAnalysis,
  AccessibilityAudit,
  AccessibilityIssue,
  ContrastIssue,
  ViolationSummaryItem,
  LandmarkElement,
  SecurityAnalysis,
  SecurityIssue,
  SecurityHeader,
  CookieSecurity,
  PerformanceMetrics,
  SizeInfo,
  ResourceBreakdownItem,
  OptimizationOpportunity,
  HeavyAsset,
  LargeImage,
  SlowResource,
  TechStackDetection,
  DetectedTechnology,
  TechnologySummary,
  BrokenLinkAnalysis,
  BrokenLinkDetail,
  RedirectLinkDetail,
  LinkTypeBreakdown,
  FormIntelligence,
  AnalyzedForm,
  FormField,
  ValidationAnalysis,
  FormSecurityAnalysis,
  FormType,
  ScreenshotIntelligence,
  ViewportComparison,
  AIRecommendations,
  Recommendation,
  WebsiteHealthDashboard,
  HealthScores,
  StatusSummary,
  HealthAlert,
  MetricHighlight,
  ScoreHistory,
  PDFExportConfig,
  VisualRegressionData,
  BaselineScreenshot,
  CriticalUIRegion,
  ResponsiveBreakpoints,
  BusinessRiskAssessment,
  RiskDimension,
  RiskFactor,
  MitigationItem,
  ExecutiveInsights,
  InsightItem,
  KeyFinding,
  StrategicRecommendation,
  EnterpriseScorecard,
  ScoreBreakdownItem,
  AdvancedTestCaseResult,
  AdvancedTestCase,
  AdvancedTestCaseStep,
  AdvancedTestCaseSummary,
  TestCaseAdvancedCategory,
  AuthenticationAnalysis,
  AuthRiskIndicator,
  PaymentCheckoutAnalysis,
  PaymentMethodDetection,
  FunnelStep,
  SmartJourneyAnalysis,
  SmartJourney,
  AdvancedSitemapAnalysis,
  SitemapCategorySummary,
  SitemapNodeSummary,
  BusinessPurposeAnalysis,
} from './enterprise-types';
import { WebsiteUnderstandingData } from './types';

// =========================================================================
// GLOBAL COUNTER FOR TEST CASE IDS
// =========================================================================

let advancedTcCounter = 1;
function nextAdvTcId(prefix = "ATC"): string {
  return `${prefix}_${String(advancedTcCounter++).padStart(3, "0")}`;
}
function resetAdvCounter() { advancedTcCounter = 1; }

// =========================================================================
// MAIN ENTRY POINT
// =========================================================================

export function deriveEnterpriseAnalysis(
  data: WebsiteUnderstandingData,
  url: string,
): EnterpriseAnalysis {
  const crawlData = data as any;
  resetAdvCounter();

  const base: Omit<EnterpriseAnalysis, 'businessRisk' | 'executiveInsights' | 'enterpriseScorecard' | 'advancedTestCases'> = {
    url,
    analyzedAt: new Date().toISOString(),
    accessibility: deriveAccessibility(crawlData),
    security: deriveSecurity(crawlData, url),
    performance: derivePerformance(crawlData),
    techStack: deriveTechStack(crawlData),
    brokenLinks: deriveBrokenLinks(crawlData),
    forms: deriveForms(crawlData),
    screenshots: deriveScreenshots(crawlData),
    recommendations: deriveRecommendations(crawlData, url),
    health: deriveHealth(crawlData),
    visualRegression: deriveVisualRegression(crawlData),
    orphanPages: deriveOrphanPages(crawlData),
    authentication: deriveAuthentication(crawlData),
    paymentCheckout: derivePaymentCheckout(crawlData),
    smartJourneys: deriveSmartJourneys(crawlData),
    sitemapAnalysis: deriveAdvancedSitemap(crawlData, url),
    businessPurpose: deriveBusinessPurpose(crawlData, url),
    pdfConfig: {
      fileName: `website-analysis-${url.replace(/https?:\/\//, '').replace(/[^a-zA-Z0-9]/g, '-')}`,
      sections: [
        { id: 'executive-summary', title: 'Executive Summary', enabled: true, order: 0 },
        { id: 'seo-analysis', title: 'SEO Analysis', enabled: true, order: 1 },
        { id: 'security-analysis', title: 'Security Analysis', enabled: true, order: 2 },
        { id: 'accessibility-analysis', title: 'Accessibility Analysis', enabled: true, order: 3 },
        { id: 'performance-analysis', title: 'Performance Analysis', enabled: true, order: 4 },
        { id: 'recommendations', title: 'Recommendations', enabled: true, order: 5 },
        { id: 'business-risk', title: 'Business Risk Assessment', enabled: true, order: 6 },
        { id: 'executive-insights', title: 'Executive Insights', enabled: true, order: 7 },
        { id: 'scorecard', title: 'Enterprise Scorecard', enabled: true, order: 8 },
        { id: 'authentication-checkout', title: 'Authentication & Checkout', enabled: true, order: 9 },
        { id: 'journeys-sitemap', title: 'User Journeys & Sitemap', enabled: true, order: 10 },
        { id: 'business-analysis', title: 'Business Analysis', enabled: true, order: 11 },
      ],
      branding: {
        companyName: 'TestPilot AI',
        logo: null,
        primaryColor: '#7c3aed',
        accentColor: '#a855f7',
        includeFooter: true,
        footerText: 'Generated by TestPilot AI — Enterprise Website Analysis Platform',
      },
      includeCharts: true,
      includeRawData: false,
      pageSize: 'A4' as const,
      orientation: 'portrait' as const,
    },
  };

  const a11y = base.accessibility;
  const sec = base.security;
  const perf = base.performance;

  return {
    ...base,
    businessRisk: deriveBusinessRisk(base),
    executiveInsights: deriveExecutiveInsights(base, url),
    enterpriseScorecard: deriveEnterpriseScorecard(base, data, url),
    advancedTestCases: deriveAdvancedTestCases(data, url, a11y, sec, perf),
  };
}

// =========================================================================
// HELPER: count interactive elements with improved smart detection
// =========================================================================

function countSmartElements(data: any): {
  buttons: number;
  inputs: number;
  authCount: number;
  searchCount: number;
  cartCount: number;
  paymentCount: number;
} {
  const elements = data.element_discovery || {};
  const forms = elements.forms?.items || [];
  const buttons = elements.buttons?.items || [];
  const inputs = elements.inputs?.items || [];
  const links = elements.links?.items || [];

  // Enhanced button detection: button, input[type=button], input[type=submit], role=button, a.button, a.btn
  const buttonPattern = /^(button|input\[type=(?:button|submit)\]|role=button|a\.(?:button|btn))$/i;
  const buttonCount = buttons.filter((b: any) => {
    if (b.type && buttonPattern.test(b.type)) return true;
    if (b.tag === 'button' || b.tag === 'BUTTON') return true;
    if (b.role === 'button') return true;
    if (/btn|button/i.test(b.class || '')) return true;
    return false;
  }).length || buttons.length;

  // Enhanced input detection: input, textarea, select
  const textInputs = inputs.filter((i: any) => /^(input|textarea|select)$/i.test(i.type || i.tag || ''))
    .length || inputs.length;

  // Authentication detection: login, signin, signup, register
  const authKeywords = /login|sign.?in|sign.?up|register|create.?account/i;
  const authFormCount = forms.filter((f: any) =>
    authKeywords.test(f.name || '') || authKeywords.test(f.type || '') || authKeywords.test(f.id || '')
  ).length;
  const authButtonCount = buttons.filter((b: any) =>
    authKeywords.test(b.text || '') || authKeywords.test(b.name || '') || authKeywords.test(b.title || '')
  ).length;
  const authLinkCount = links.filter((l: any) =>
    authKeywords.test(l.text || '') || authKeywords.test(l.name || '') || authKeywords.test(l.href || '')
  ).length;
  const authCount = authFormCount + authButtonCount + authLinkCount;

  // Search detection: search box, search forms, search buttons
  const searchKeywords = /search/i;
  const searchFormCount = forms.filter((f: any) =>
    searchKeywords.test(f.name || '') || searchKeywords.test(f.type || '') || searchKeywords.test(f.id || '')
  ).length;
  const searchInputCount = inputs.filter((i: any) =>
    i.type === 'search' || searchKeywords.test(i.name || '') || searchKeywords.test(i.id || '')
  ).length;
  const searchButtonCount = buttons.filter((b: any) =>
    searchKeywords.test(b.text || '') || searchKeywords.test(b.name || '')
  ).length;
  const searchCount = searchFormCount + searchInputCount + searchButtonCount;

  // Cart detection: cart, basket, checkout
  const cartKeywords = /cart|basket|checkout/i;
  const cartFormCount = forms.filter((f: any) =>
    cartKeywords.test(f.name || '') || cartKeywords.test(f.type || '')
  ).length;
  const cartLinkCount = links.filter((l: any) =>
    cartKeywords.test(l.text || '') || cartKeywords.test(l.name || '')
  ).length;
  const cartButtonCount = buttons.filter((b: any) =>
    cartKeywords.test(b.text || '') || cartKeywords.test(b.name || '')
  ).length;
  const cartCount = cartFormCount + cartLinkCount + cartButtonCount;

  // Payment detection: payment, billing, order
  const payKeywords = /payment|billing|order/i;
  const payFormCount = forms.filter((f: any) =>
    payKeywords.test(f.name || '') || payKeywords.test(f.type || '')
  ).length;
  const payInputCount = inputs.filter((i: any) =>
    payKeywords.test(i.name || '') || payKeywords.test(i.placeholder || '')
  ).length;
  const paymentCount = payFormCount + payInputCount;

  return { buttons: buttonCount, inputs: textInputs, authCount, searchCount, cartCount, paymentCount };
}

// ─────────────────────────────────────────────────────────────────────────
// 1. ACCESSIBILITY AUDIT (ENHANCED)
// ─────────────────────────────────────────────────────────────────────────

function deriveAccessibility(data: any): AccessibilityAudit {
  const elements = data.element_discovery || {};
  const seo = data.seo_analysis || {};
  const lighthouse = data.lighthouse_metrics || {};
  const metadata = data.metadata || {};

  const totalImages = elements.images?.count || seo.total_images_missing_alt || 0;
  const missingAltText = elements.images?.without_alt || seo.images_missing_alt || 0;
  const altTextScore = totalImages > 0 ? Math.round(((totalImages - missingAltText) / totalImages) * 100) : 100;

  const totalInputs = elements.inputs?.count || 0;
  const inputsMissingLabels = elements.inputs?.items?.filter(
    (i: any) => !i.label && !i.ariaLabel && !i['aria-label'],
  ).length || 0;
  const formLabelScore = totalInputs > 0 ? Math.round(((totalInputs - inputsMissingLabels) / totalInputs) * 100) : 100;

  const ariaLabelScore = 100;
  const missingAriaLabels: AccessibilityIssue[] = [];
  const missingFormLabels: AccessibilityIssue[] = [];

  const allInteractive = [
    ...(elements.buttons?.items || []),
    ...(elements.inputs?.items || []),
    ...(elements.dropdowns?.items || []),
  ];
  for (const el of allInteractive) {
    if (!el.ariaLabel && !el['aria-label'] && !el.ariaLabelledby && !el['aria-labelledby']) {
      missingAriaLabels.push({
        element: el.tag || el.type || 'unknown',
        type: 'missing-aria-label',
        wcagCriterion: '4.1.2',
        severity: el.type === 'button' ? 'serious' : 'moderate',
        suggestion: `Add aria-label or aria-labelledby to ${el.name || el.type || 'element'}`,
      });
    }
  }

  for (const input of elements.inputs?.items || []) {
    if (!input.label && !input.ariaLabel && !input['aria-label']) {
      missingFormLabels.push({
        element: input.name || input.type || 'input',
        type: 'missing-form-label',
        wcagCriterion: '1.3.1',
        severity: 'serious',
        suggestion: `Associate a <label> element with the "${input.name || input.type || 'input'}" input`,
      });
    }
  }

  // Check for duplicate IDs and focus order issues
  const ariaAttributeIssues: string[] = [];
  const focusOrderIssues: string[] = [];

  // Check tabindex values for logical focus order
  const allTabIndexValues = allInteractive
    .map((el: any) => parseInt(el.tabindex || el.tabIndex))
    .filter((v: number) => !isNaN(v) && v > 0);
  if (allTabIndexValues.length > 0) {
    focusOrderIssues.push(`${allTabIndexValues.length} elements use positive tabindex values — consider relying on DOM order instead`);
  }

  // Check ARIA attribute validity
  for (const el of allInteractive) {
    if (el.ariaLabel && el['aria-label'] && el.ariaLabel !== el['aria-label']) {
      ariaAttributeIssues.push(`Element "${el.name || el.tag || 'unknown'}" has contradictory aria-label and aria-labelledby`);
    }
  }

  // Detect landmark elements
  const landmarkElements: LandmarkElement[] = [
    { tag: 'header', role: metadata.hasHeader ? 'banner' : null, label: null, valid: !!metadata.hasHeader },
    { tag: 'nav', role: metadata.hasNav ? 'navigation' : null, label: null, valid: !!metadata.hasNav },
    { tag: 'main', role: metadata.hasMain ? 'main' : null, label: null, valid: !!metadata.hasMain },
    { tag: 'footer', role: metadata.hasFooter ? 'contentinfo' : null, label: null, valid: !!metadata.hasFooter },
    { tag: 'aside', role: metadata.hasAside ? 'complementary' : null, label: null, valid: !!metadata.hasAside },
    { tag: 'form', role: elements.forms?.count > 0 ? 'form' : null, label: null, valid: elements.forms?.count > 0 },
  ];

  // Detect heading issues with hierarchy
  const headingIssues: string[] = [];
  const h1Count = seo.h1_count || 0;
  if (h1Count === 0) headingIssues.push('Page is missing an H1 heading — every page should have exactly one H1');
  if (h1Count > 1) headingIssues.push(`Page has ${h1Count} H1 headings — expected exactly 1 for proper semantic structure`);
  if (seo.heading_hierarchy_issue) headingIssues.push('Heading hierarchy is skipped (e.g., H1 to H3 without H2) — use sequential heading levels');

  // Keyboard navigation support assessment
  const keyboardIssues: string[] = [];
  if (elements.buttons?.count > 0 && !metadata.keyboardNavDetected) {
    keyboardIssues.push('Ensure all buttons and interactive elements are keyboard accessible');
  }
  if (elements.dropdowns?.count > 0) {
    keyboardIssues.push('Verify dropdown menus are operable via keyboard (Enter, Space, Arrow keys)');
  }
  if (elements.inputs?.items?.some((i: any) => i.type === 'range' || i.role === 'slider')) {
    keyboardIssues.push('Verify range/slider inputs are keyboard operable with Arrow keys');
  }

  const contrastIssues: ContrastIssue[] = [];
  const detectedContrasts = metadata.color_contrasts || [];
  for (const c of detectedContrasts) {
    contrastIssues.push({
      foreground: c.foreground || '#000000',
      background: c.background || '#ffffff',
      ratio: c.ratio || 4.5,
      requiredRatio: c.requiredRatio || 4.5,
      passFail: (c.ratio || 0) >= (c.requiredRatio || 4.5) ? 'pass' : 'fail',
      element: c.element || 'unknown',
    });
  }

  // Check form accessibility
  const forms = elements.forms?.items || [];
  for (const form of forms) {
    const formFields = form.fields || [];
    const fieldsWithoutLabels = formFields.filter((f: any) => !f.label && !f.ariaLabel);
    if (fieldsWithoutLabels.length > 0) {
      focusOrderIssues.push(`Form "${form.name || form.id || 'unknown'}" has ${fieldsWithoutLabels.length} field(s) without labels`);
    }
  }

  const keyboardNavScore = keyboardIssues.length === 0 ? 100 : 60;
  const headingStructureScore = headingIssues.length === 0 ? 100 : 50;
  const colorContrastScore = contrastIssues.length > 0
    ? Math.round((contrastIssues.filter(c => c.passFail === 'pass').length / contrastIssues.length) * 100)
    : 90;

  const scoreBreakdown = {
    altText: altTextScore,
    ariaLabels: ariaLabelScore,
    formLabels: formLabelScore,
    colorContrast: colorContrastScore,
    keyboardNav: keyboardNavScore,
    headingStructure: headingStructureScore,
  };

  const score = Math.round(
    (altTextScore * 0.2 + ariaLabelScore * 0.15 + formLabelScore * 0.2 +
      colorContrastScore * 0.2 + keyboardNavScore * 0.1 + headingStructureScore * 0.15)
  );

  const violationSummary: ViolationSummaryItem[] = [
    { type: 'Missing Alt Text', count: missingAltText, severity: 'serious' as const, wcagCriterion: '1.1.1' },
    { type: 'Missing ARIA Labels', count: missingAriaLabels.length, severity: 'moderate' as const, wcagCriterion: '4.1.2' },
    { type: 'Missing Form Labels', count: missingFormLabels.length, severity: 'serious' as const, wcagCriterion: '1.3.1' },
    { type: 'Color Contrast Failures', count: contrastIssues.filter(c => c.passFail === 'fail').length, severity: 'serious' as const, wcagCriterion: '1.4.3' },
  ].filter(v => v.count > 0);

  const totalElements =
    (elements.buttons?.count || 0) +
    (elements.inputs?.count || 0) +
    (elements.dropdowns?.count || 0) +
    (elements.tables?.count || 0) +
    (elements.forms?.count || 0);

  const moderateViolationCount =
    missingAriaLabels.filter(i => i.severity === 'moderate').length +
    missingFormLabels.filter(i => i.severity === 'moderate').length +
    focusOrderIssues.length;

  const passRate = totalElements > 0
    ? Math.round(((totalElements - missingAriaLabels.length - missingFormLabels.length - missingAltText) / totalElements) * 100)
    : 100;

  return {
    score,
    scoreBreakdown,
    missingAltText,
    totalImages,
    altTextCompliance: altTextScore >= 90 ? 'good' : altTextScore >= 50 ? 'needs-improvement' : 'poor',
    missingAriaLabels,
    missingFormLabels,
    contrastIssues,
    keyboardIssues,
    headingIssues,
    ariaLabelCompliance: ariaLabelScore >= 90 ? 'good' : 'needs-improvement',
    formLabelCompliance: formLabelScore >= 90 ? 'good' : 'needs-improvement',
    colorContrastCompliance: colorContrastScore >= 90 ? 'good' : 'needs-improvement',
    criticalViolations: missingAriaLabels.filter(i => i.severity === 'critical').length + missingFormLabels.filter(i => i.severity === 'critical').length,
    seriousViolations: missingAriaLabels.filter(i => i.severity === 'serious').length + missingFormLabels.filter(i => i.severity === 'serious').length,
    moderateViolations: moderateViolationCount,
    minorViolations: ariaAttributeIssues.length,
    wcagVersion: '2.2',
    wcagLevel: 'AA',
    timestamp: new Date().toISOString(),
    recommendations: [
      ...(missingAltText > 0 ? [`Add alt text to ${missingAltText} images missing descriptions`] : []),
      ...(missingAriaLabels.length > 0 ? [`Add ARIA labels to ${missingAriaLabels.length} interactive elements`] : []),
      ...(missingFormLabels.length > 0 ? [`Associate labels with ${missingFormLabels.length} form inputs`] : []),
      ...(contrastIssues.filter(c => c.passFail === 'fail').length > 0
        ? [`Fix color contrast ratios on ${contrastIssues.filter(c => c.passFail === 'fail').length} elements`] : []),
      ...(keyboardIssues.length > 0 ? ['Implement full keyboard navigation support with visible focus indicators'] : []),
      ...(headingIssues.length > 0 ? ['Fix heading hierarchy to follow sequential order (h1 → h2 → h3)'] : []),
      ...(ariaAttributeIssues.length > 0 ? ['Fix invalid ARIA attribute combinations'] : []),
    ],
    totalElements,
    passRate,
    warningCount: moderateViolationCount,
    violationSummary,
    landmarkElements,
    focusOrderIssues,
    ariaAttributeIssues,
  };
}

// ─────────────────────────────────────────────────────────────────────────
// 2. SECURITY ANALYSIS (ENHANCED)
// ─────────────────────────────────────────────────────────────────────────

function deriveSecurity(data: any, url: string): SecurityAnalysis {
  const metadata = data.metadata || {};
  const headers = metadata.security_headers || metadata.headers || {};
  const cookies = metadata.cookies || [];

  const isHttps = url.startsWith('https://') || metadata.isHttps === true;

  const securityHeaders: SecurityHeader[] = [
    {
      name: 'Strict-Transport-Security',
      value: headers['strict-transport-security'] || headers['Strict-Transport-Security'] || '',
      present: !!(headers['strict-transport-security'] || headers['Strict-Transport-Security']),
      severity: headers['strict-transport-security'] ? 'pass' : 'fail',
      description: 'Enforces HTTPS connections',
    },
    {
      name: 'Content-Security-Policy',
      value: headers['content-security-policy'] || headers['Content-Security-Policy'] || '',
      present: !!(headers['content-security-policy'] || headers['Content-Security-Policy']),
      severity: headers['content-security-policy'] ? 'pass' : 'fail',
      description: 'Controls resource loading and prevents XSS',
    },
    {
      name: 'X-Frame-Options',
      value: headers['x-frame-options'] || headers['X-Frame-Options'] || '',
      present: !!(headers['x-frame-options'] || headers['X-Frame-Options']),
      severity: headers['x-frame-options'] === 'DENY' ? 'pass' : headers['x-frame-options'] ? 'warning' : 'fail',
      description: 'Prevents clickjacking attacks',
    },
    {
      name: 'X-Content-Type-Options',
      value: headers['x-content-type-options'] || headers['X-Content-Type-Options'] || '',
      present: !!(headers['x-content-type-options'] || headers['X-Content-Type-Options']),
      severity: headers['x-content-type-options'] === 'nosniff' ? 'pass' : 'fail',
      description: 'Prevents MIME type sniffing',
    },
    {
      name: 'Referrer-Policy',
      value: headers['referrer-policy'] || headers['Referrer-Policy'] || '',
      present: !!(headers['referrer-policy'] || headers['Referrer-Policy']),
      severity: headers['referrer-policy'] ? 'pass' : 'warning',
      description: 'Controls referrer information sent with requests',
    },
    {
      name: 'Permissions-Policy',
      value: headers['permissions-policy'] || headers['Permissions-Policy'] || '',
      present: !!(headers['permissions-policy'] || headers['Permissions-Policy']),
      severity: headers['permissions-policy'] ? 'pass' : 'warning',
      description: 'Controls browser features and APIs',
    },
  ];

  const cookieSecurity: CookieSecurity[] = (cookies || []).map((c: any) => ({
    name: c.name || 'unknown',
    httpOnly: !!c.httpOnly,
    secure: !!c.secure,
    sameSite: c.sameSite || null,
    severity: !c.secure ? 'fail' : !c.httpOnly ? 'warning' : 'pass',
  }));

  const hstsEnabled = headers['strict-transport-security'] || headers['Strict-Transport-Security'];
  const hstsMatch = hstsEnabled ? hstsEnabled.match(/max-age=(\d+)/i) : null;

  const cspEnabled = headers['content-security-policy'] || headers['Content-Security-Policy'];
  const cspValue = cspEnabled || '';
  const cspStrictness: 'none' | 'partial' | 'strict' = !cspEnabled ? 'none' : cspValue.includes("'unsafe-inline'") || cspValue.includes("'unsafe-eval'") ? 'partial' : 'strict';

  const xFrameOptions = headers['x-frame-options'] || headers['X-Frame-Options'] || null;
  const xContentTypeOptions = headers['x-content-type-options'] || headers['X-Content-Type-Options'] || null;

  const httpsScore = isHttps ? 100 : 0;
  const sslScore = metadata.sslValid ? 100 : isHttps ? 50 : 0;
  const hstsScore = hstsEnabled ? 100 : 50;
  const cspScore = cspStrictness === 'strict' ? 100 : cspStrictness === 'partial' ? 50 : 0;
  const xfoScore = xFrameOptions === 'DENY' ? 100 : xFrameOptions ? 50 : 0;
  const headerScore = Math.round(
    (securityHeaders.filter(h => h.severity === 'pass').length / securityHeaders.length) * 100
  );
  const cookieScore = cookieSecurity.length > 0
    ? Math.round((cookieSecurity.filter(c => c.severity === 'pass').length / cookieSecurity.length) * 100)
    : 100;

  const score = Math.round(httpsScore * 0.2 + sslScore * 0.15 + hstsScore * 0.1 + cspScore * 0.15 + xfoScore * 0.1 + headerScore * 0.15 + cookieScore * 0.15);

  // Enhanced detected issues
  const detectedIssues: SecurityIssue[] = [];
  if (!isHttps) detectedIssues.push({ title: 'HTTPS Not Enabled', severity: 'critical', description: 'Site is served over HTTP — all data transmitted in plaintext', recommendation: 'Enable HTTPS with a valid SSL/TLS certificate' });
  if (!hstsEnabled) detectedIssues.push({ title: 'HSTS Header Missing', severity: 'high', description: 'No Strict-Transport-Security header — downgrade attacks possible', recommendation: 'Add HSTS header with max-age ≥ 31536000 and includeSubDomains' });
  if (!cspEnabled) detectedIssues.push({ title: 'CSP Header Missing', severity: 'high', description: 'No Content-Security-Policy header — XSS attacks possible', recommendation: 'Implement CSP to restrict resource loading' });
  if (cspStrictness === 'partial') detectedIssues.push({ title: 'CSP Contains Unsafe Directives', severity: 'medium', description: 'CSP uses unsafe-inline or unsafe-eval which reduces XSS protection', recommendation: 'Replace unsafe-inline/unsafe-eval with nonces or hashes' });
  if (!xFrameOptions) detectedIssues.push({ title: 'X-Frame-Options Missing', severity: 'medium', description: 'Page can be embedded in iframes — clickjacking risk', recommendation: 'Add X-Frame-Options: DENY header' });
  if (!xContentTypeOptions) detectedIssues.push({ title: 'X-Content-Type-Options Missing', severity: 'medium', description: 'MIME type sniffing possible — XSS vector', recommendation: 'Add X-Content-Type-Options: nosniff header' });
  if (cookieSecurity.filter(c => !c.secure).length > 0) detectedIssues.push({ title: 'Insecure Cookies', severity: 'high', description: `${cookieSecurity.filter(c => !c.secure).length} cookies missing Secure flag`, recommendation: 'Set Secure flag on all cookies' });
  if (cookieSecurity.filter(c => !c.httpOnly).length > 0) detectedIssues.push({ title: 'Non-HttpOnly Cookies', severity: 'medium', description: `${cookieSecurity.filter(c => !c.httpOnly).length} cookies missing HttpOnly flag`, recommendation: 'Set HttpOnly flag on cookies not needed by JavaScript' });

  // Detect login pages and sensitive forms
  const elements = data.element_discovery || {};
  const forms = elements.forms?.items || [];
  const loginPageDetected = forms.some((f: any) => /login|signin/i.test(f.name || f.type || ''));
  const sensitiveFormDetected = forms.some((f: any) => /login|register|payment|checkout/i.test(f.name || f.type || ''));

  // CSRF indicators
  const csrfIndicators: string[] = [];
  if (forms.some((f: any) => f.method === 'POST')) {
    const hasCsrfToken = forms.some((f: any) =>
      f.fields?.some((fi: any) => /csrf|token|_token|authenticity_token/.test(fi.name || ''))
    );
    if (!hasCsrfToken) {
      csrfIndicators.push('POST forms missing CSRF tokens — vulnerable to cross-site request forgery');
    } else {
      csrfIndicators.push('CSRF tokens detected in POST forms — good practice');
    }
  }

  const riskLevel: "low" | "medium" | "high" | "critical" =
    score >= 80 ? 'low' : score >= 60 ? 'medium' : score >= 40 ? 'high' : 'critical';

  return {
    score,
    scoreBreakdown: {
      https: httpsScore,
      ssl: sslScore,
      hsts: hstsScore,
      csp: cspScore,
      xFrameOptions: xfoScore,
      securityHeaders: headerScore,
      cookieSecurity: cookieScore,
    },
    httpsDetected: isHttps,
    httpsRedirect: metadata.httpsRedirect || isHttps,
    sslValid: metadata.sslValid || false,
    sslIssuer: metadata.sslIssuer || null,
    sslExpiry: metadata.sslExpiry || null,
    sslDaysRemaining: metadata.sslDaysRemaining ?? null,
    hstsEnabled: !!hstsEnabled,
    hstsMaxAge: hstsMatch ? parseInt(hstsMatch[1]) : null,
    cspEnabled: !!cspEnabled,
    cspStrictness,
    xFrameOptionsDetected: !!xFrameOptions,
    xFrameOptionsValue: xFrameOptions,
    securityHeaders,
    cookieSecurity,
    knownVulnerabilities: [
      ...(!isHttps ? ['Site is served over HTTP — all data is transmitted in plaintext'] : []),
      ...(cookieSecurity.filter(c => !c.secure).length > 0 ? [`${cookieSecurity.filter(c => !c.secure).length} cookies without Secure flag`] : []),
      ...(cspStrictness === 'partial' ? ['CSP uses unsafe-inline/unsafe-eval — XSS mitigation weakened'] : []),
    ],
    securityRecommendations: [
      ...(!isHttps ? ['Enable HTTPS with a valid SSL/TLS certificate'] : []),
      ...(!hstsEnabled ? ['Enable HTTP Strict Transport Security (HSTS) with max-age ≥ 1 year'] : []),
      ...(!cspEnabled ? ['Implement Content Security Policy (CSP) headers to prevent XSS'] : []),
      ...(cspStrictness === 'partial' ? ['Tighten CSP — remove unsafe-inline and unsafe-eval where possible'] : []),
      ...(!xFrameOptions ? ['Add X-Frame-Options: DENY header to prevent clickjacking'] : []),
      ...(cookieSecurity.filter(c => !c.secure).length > 0 ? [`Set Secure flag on ${cookieSecurity.filter(c => !c.secure).length} cookies`] : []),
      ...(cookieSecurity.filter(c => !c.httpOnly).length > 0 ? [`Set HttpOnly flag on ${cookieSecurity.filter(c => !c.httpOnly).length} cookies`] : []),
    ],
    riskLevel,
    detectedIssues,
    loginPageDetected,
    sensitiveFormDetected,
    csrfIndicators,
    xContentTypeOptionsDetected: !!xContentTypeOptions,
    xContentTypeOptionsValue: xContentTypeOptions,
    cookieCount: cookies.length,
    secureCookieCount: cookies.filter((c: any) => c.secure).length,
    httpOnlyCookieCount: cookies.filter((c: any) => c.httpOnly).length,
  };
}

// ─────────────────────────────────────────────────────────────────────────
// 3. PERFORMANCE METRICS (ENHANCED)
// ─────────────────────────────────────────────────────────────────────────

function derivePerformance(data: any): PerformanceMetrics {
  const lighthouse = data.lighthouse_metrics || {};
  const metrics = lighthouse.metrics || {};
  const metadata = data.metadata || {};
  const resources = metadata.resources || {};

  const formatDuration = (val: string | null | undefined): string => {
    if (!val) return 'N/A';
    const n = parseFloat(val);
    if (isNaN(n)) return val;
    if (n < 1000) return `${Math.round(n)}ms`;
    return `${(n / 1000).toFixed(2)}s`;
  };

  const parseMs = (val: string | null | undefined): number | null => {
    if (!val) return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  const fcpVal = parseMs(metrics.first_contentful_paint);
  const lcpVal = parseMs(metrics.largest_contentful_paint);
  const tbtVal = parseMs(metrics.total_blocking_time);
  const clsVal = parseMs(metrics.cumulative_layout_shift);
  const siVal = parseMs(metrics.speed_index);
  const ttfbVal = parseMs(metrics.time_to_first_byte);
  const loadTimeVal = parseMs(metrics.load_time || metrics.page_load_time);

  const fcpRating: 'good' | 'needs-improvement' | 'poor' =
    fcpVal && fcpVal <= 1800 ? 'good' : fcpVal && fcpVal <= 3000 ? 'needs-improvement' : 'poor';
  const lcpRating: 'good' | 'needs-improvement' | 'poor' =
    lcpVal && lcpVal <= 2500 ? 'good' : lcpVal && lcpVal <= 4000 ? 'needs-improvement' : 'poor';
  const tbtRating: 'good' | 'needs-improvement' | 'poor' =
    tbtVal && tbtVal <= 200 ? 'good' : tbtVal && tbtVal <= 600 ? 'needs-improvement' : 'poor';
  const clsRating: 'good' | 'needs-improvement' | 'poor' =
    clsVal && clsVal <= 0.1 ? 'good' : clsVal && clsVal <= 0.25 ? 'needs-improvement' : 'poor';

  const formatSize = (bytes: number): string => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const jsSize = resources.jsSize || resources.javascript_size || 0;
  const cssSize = resources.cssSize || resources.css_size || 0;
  const imageSize = resources.imageSize || resources.image_size || 0;
  const fontSize = resources.fontSize || resources.font_size || 0;

  const resourceTypes: ResourceBreakdownItem[] = [
    { type: 'JavaScript', count: resources.jsCount || resources.js_count || 0, size: makeSize(jsSize), percentage: jsSize ? Math.round((jsSize / (jsSize + cssSize + imageSize + fontSize || 1)) * 100) : 0 },
    { type: 'CSS', count: resources.cssCount || resources.css_count || 0, size: makeSize(cssSize), percentage: cssSize ? Math.round((cssSize / (jsSize + cssSize + imageSize + fontSize || 1)) * 100) : 0 },
    { type: 'Images', count: resources.imageCount || resources.image_count || 0, size: makeSize(imageSize), percentage: imageSize ? Math.round((imageSize / (jsSize + cssSize + imageSize + fontSize || 1)) * 100) : 0 },
    { type: 'Fonts', count: resources.fontCount || resources.font_count || 0, size: makeSize(fontSize), percentage: fontSize ? Math.round((fontSize / (jsSize + cssSize + imageSize + fontSize || 1)) * 100) : 0 },
  ];

  const loadTime = metrics.load_time || metrics.page_load_time || null;
  const opportunities: OptimizationOpportunity[] = [];

  // Enhanced heavy asset detection
  const heavyAssets: HeavyAsset[] = [];
  if (jsSize > 300 * 1024) {
    heavyAssets.push({ url: 'inline-scripts', type: 'JavaScript', size: makeSize(jsSize), transferSize: makeSize(jsSize), category: 'script' });
    opportunities.push({
      title: 'Reduce JavaScript bundle size',
      description: `Total JS: ${formatSize(jsSize)} — consider code splitting, tree shaking, and dynamic imports`,
      potentialSavings: `${formatSize(Math.round(jsSize * 0.3))}`,
      impact: 'high',
    });
  }
  if (cssSize > 100 * 1024) {
    heavyAssets.push({ url: 'page-stylesheets', type: 'CSS', size: makeSize(cssSize), transferSize: makeSize(cssSize), category: 'stylesheet' });
    opportunities.push({
      title: 'Reduce CSS bundle size',
      description: `Total CSS: ${formatSize(cssSize)} — remove unused CSS and minify`,
      potentialSavings: `${formatSize(Math.round(cssSize * 0.3))}`,
      impact: 'medium',
    });
  }
  if (imageSize > 1000 * 1024) {
    heavyAssets.push({ url: 'page-images', type: 'Image', size: makeSize(imageSize), transferSize: makeSize(imageSize), category: 'image' });
    opportunities.push({
      title: 'Optimize images',
      description: `Total image size: ${formatSize(imageSize)} — use modern formats (WebP, AVIF) and lazy loading`,
      potentialSavings: `${formatSize(Math.round(imageSize * 0.4))}`,
      impact: 'high',
    });
  }
  if (fontSize > 500 * 1024) {
    heavyAssets.push({ url: 'web-fonts', type: 'Font', size: makeSize(fontSize), transferSize: makeSize(fontSize), category: 'font' });
    opportunities.push({
      title: 'Optimize web fonts',
      description: `Total font size: ${formatSize(fontSize)} — subset fonts and use WOFF2 format`,
      potentialSavings: `${formatSize(Math.round(fontSize * 0.5))}`,
      impact: 'medium',
    });
  }
  if (lcpVal && lcpVal > 2500) {
    opportunities.push({
      title: 'Optimize Largest Contentful Paint',
      description: `LCP is ${lcpVal}ms — preload the largest content element, optimize images, and minimize render-blocking resources`,
      potentialSavings: `${(Math.max(lcpVal - 2500, 0) / 1000).toFixed(1)}s`,
      impact: 'high',
    });
  }

  // Enhanced large image detection
  const largeImages: LargeImage[] = [];
  const imageItems = data.element_discovery?.images?.items || [];
  for (const img of imageItems) {
    const w = parseInt(img.width) || 0;
    const h = parseInt(img.height) || 0;
    if (w > 2000 || h > 2000 || img.fileSize > 500 * 1024) {
      largeImages.push({
        url: img.src || img.url || 'unknown',
        width: w,
        height: h,
        size: makeSize(img.fileSize || 0),
        recommendation: w > 2000 ? `Resize from ${w}px to max 1920px width (currently ${Math.round((img.fileSize || 0) / 1024)} KB)` : 'Optimize dimensions and compress',
      });
    }
  }

  // Enhanced slow resource detection
  const slowResources: SlowResource[] = [];
  if (loadTimeVal && loadTimeVal > 3000) {
    slowResources.push({ url: 'page-load', duration: `${(loadTimeVal / 1000).toFixed(1)}s`, type: 'page', impact: 'high' });
  }
  if (lcpVal && lcpVal > 4000) {
    slowResources.push({ url: 'largest-contentful-paint', duration: `${(lcpVal / 1000).toFixed(1)}s`, type: 'LCP', impact: 'high' });
  }
  if (fcpVal && fcpVal > 3000) {
    slowResources.push({ url: 'first-contentful-paint', duration: `${(fcpVal / 1000).toFixed(1)}s`, type: 'FCP', impact: 'medium' });
  }
  if (ttfbVal && ttfbVal > 800) {
    slowResources.push({ url: 'time-to-first-byte', duration: `${(ttfbVal / 1000).toFixed(1)}s`, type: 'TTFB', impact: 'high' });
  }

  // Enhanced optimization suggestions
  const optimizationSuggestions: string[] = [];
  if (jsSize > 300 * 1024) optimizationSuggestions.push('Split JavaScript into smaller chunks with dynamic imports — target < 300 KB');
  if (imageSize > 500 * 1024) optimizationSuggestions.push('Convert images to WebP/AVIF format with responsive srcset — target < 200 KB per image');
  if (lcpVal && lcpVal > 2500) optimizationSuggestions.push('Preload LCP image and minimize render-blocking resources to improve LCP');
  if (tbtVal && tbtVal > 200) optimizationSuggestions.push('Defer non-critical JavaScript and break up long tasks to reduce TBT');
  if (clsVal && clsVal > 0.1) optimizationSuggestions.push('Add explicit width/height attributes to all images and embeds to prevent CLS');
  if (ttfbVal && ttfbVal > 600) optimizationSuggestions.push('Improve server response time — consider CDN, caching, and server optimization');
  if (!resources.cdnDetected) optimizationSuggestions.push('Use a CDN for faster global asset delivery and edge caching');
  if (optimizationSuggestions.length < 6) optimizationSuggestions.push('Set resource hints (preconnect, prefetch) for third-party origins');

  return {
    score: lighthouse.performance ?? 0,
    scoreBreakdown: {
      loadTime: loadTimeVal ? Math.round(100 - (loadTimeVal / 10000) * 100) : 0,
      fcp: fcpVal ? Math.round(100 - (fcpVal / 3000) * 100) : 0,
      lcp: lcpVal ? Math.round(100 - (lcpVal / 4000) * 100) : 0,
      jsSize: jsSize ? Math.round(100 - (jsSize / (500 * 1024)) * 100) : 100,
      cssSize: cssSize ? Math.round(100 - (cssSize / (200 * 1024)) * 100) : 100,
      tbt: tbtVal ? Math.round(100 - (tbtVal / 600) * 100) : 100,
      cls: clsVal ? Math.round(100 - clsVal * 400) : 100,
    },
    pageLoadTime: loadTime ? formatDuration(loadTime) : 'N/A',
    fcp: fcpVal ? formatDuration(metrics.first_contentful_paint) : 'N/A',
    fcpRating,
    lcp: lcpVal ? formatDuration(metrics.largest_contentful_paint) : 'N/A',
    lcpRating,
    tbt: tbtVal ? formatDuration(metrics.total_blocking_time) : 'N/A',
    tbtRating,
    cls: clsVal ? `${clsVal.toFixed(3)}` : 'N/A',
    clsRating,
    speedIndex: siVal ? formatDuration(metrics.speed_index) : 'N/A',
    ttfb: ttfbVal ? formatDuration(metrics.time_to_first_byte) : 'N/A',
    totalJsSize: makeSize(jsSize),
    totalCssSize: makeSize(cssSize),
    totalImageSize: makeSize(imageSize),
    totalFontSize: makeSize(fontSize),
    totalRequests: resources.totalRequests || resources.total_requests || 0,
    jsRequests: resources.jsCount || resources.js_count || 0,
    cssRequests: resources.cssCount || resources.css_count || 0,
    imageRequests: resources.imageCount || resources.image_count || 0,
    resourceBreakdown: resourceTypes,
    opportunities,
    diagnostics: [
      ...(lcpVal && lcpVal > 2500 ? [`LCP (${lcpVal}ms) exceeds recommended 2.5s threshold — optimize largest content element`] : []),
      ...(tbtVal && tbtVal > 200 ? [`TBT (${tbtVal}ms) exceeds recommended 200ms threshold — reduce long JavaScript tasks`] : []),
      ...(clsVal && clsVal > 0.1 ? [`CLS (${clsVal}) exceeds recommended 0.1 threshold — add dimensions to dynamic content`] : []),
      ...(fcpVal && fcpVal > 1800 ? [`FCP (${fcpVal}ms) exceeds recommended 1.8s threshold`] : []),
      ...(ttfbVal && ttfbVal > 600 ? [`TTFB (${ttfbVal}ms) exceeds recommended 600ms threshold — optimize server response`] : []),
    ],
    heavyAssets,
    largeImages,
    slowResources,
    optimizationSuggestions,
    fcpValue: fcpVal || 0,
    lcpValue: lcpVal || 0,
    tbtValue: tbtVal || 0,
    clsValue: clsVal || 0,
    siValue: siVal || 0,
    ttfbValue: ttfbVal || 0,
    loadTimeValue: loadTimeVal || 0,
  };
}

function makeSize(bytes: number): SizeInfo {
  const kb = bytes / 1024;
  if (kb < 1024) return { raw: bytes, formatted: `${kb.toFixed(1)} KB`, label: `${kb.toFixed(1)} KB` };
  return { raw: bytes, formatted: `${(kb / 1024).toFixed(1)} MB`, label: `${(kb / 1024).toFixed(1)} MB` };
}

// ─────────────────────────────────────────────────────────────────────────
// 4. TECHNOLOGY STACK DETECTION
// ─────────────────────────────────────────────────────────────────────────

function deriveTechStack(data: any): TechStackDetection {
  const metadata = data.metadata || {};
  const htmlContent = (metadata.html || '').toLowerCase();
  const scripts = metadata.scripts || [];
  const headers = metadata.headers || {};
  const cookies = metadata.cookies || [];
  const pageContent = data.element_discovery || {};

  const frameworks: DetectedTechnology[] = [];
  const libraries: DetectedTechnology[] = [];
  const cms: DetectedTechnology[] = [];
  const servers: DetectedTechnology[] = [];
  const analytics: DetectedTechnology[] = [];
  const payments: DetectedTechnology[] = [];
  const hosting: DetectedTechnology[] = [];

  // React detection
  const hasReact = htmlContent.includes('__reactfiber') || htmlContent.includes('__reactprops') ||
    htmlContent.includes('reactroot') || htmlContent.includes('react-dom') ||
    scripts.some((s: string) => s.includes('react'));
  frameworks.push({
    name: 'React', category: 'framework', confidence: hasReact ? 95 : 0, version: null,
    detected: hasReact, evidence: hasReact ? ['React root element detected', '__reactFiber found'] : [], icon: '⚛️',
  });

  // Next.js
  const hasNext = htmlContent.includes('__next') || htmlContent.includes('next-') ||
    htmlContent.includes('__NEXT_DATA__') || metadata.nextjs;
  frameworks.push({
    name: 'Next.js', category: 'framework', confidence: hasNext ? 90 : 0, version: null,
    detected: hasNext, evidence: hasNext ? ['Next.js data script found'] : [], icon: '▲',
  });

  // Vue
  const hasVue = htmlContent.includes('__vue__') || htmlContent.includes('v-') ||
    htmlContent.includes('vue-') || htmlContent.includes('vueroot') ||
    scripts.some((s: string) => s.includes('vue'));
  frameworks.push({
    name: 'Vue.js', category: 'framework', confidence: hasVue ? 90 : 0, version: null,
    detected: hasVue, evidence: hasVue ? ['Vue.js specific attributes found'] : [], icon: '💚',
  });

  // Angular
  const hasAngular = htmlContent.includes('ng-') || htmlContent.includes('ngversion') ||
    htmlContent.includes('angular') || htmlContent.includes('[ng') ||
    scripts.some((s: string) => s.includes('angular'));
  frameworks.push({
    name: 'Angular', category: 'framework', confidence: hasAngular ? 85 : 0, version: null,
    detected: hasAngular, evidence: hasAngular ? ['Angular directives found'] : [], icon: '🔴',
  });

  // WordPress
  const hasWP = htmlContent.includes('wp-content') || htmlContent.includes('wp-json') ||
    htmlContent.includes('wordpress') || htmlContent.includes('/wp-') ||
    headers['x-powered-by']?.toLowerCase().includes('wordpress');
  cms.push({
    name: 'WordPress', category: 'cms', confidence: hasWP ? 90 : 0, version: null,
    detected: hasWP, evidence: hasWP ? ['WP content path detected'] : [], icon: '🔵',
  });

  // Shopify
  const hasShopify = htmlContent.includes('shopify') || htmlContent.includes('myshopify') ||
    htmlContent.includes('/cdn/shop') || metadata.platform === 'shopify';
  cms.push({
    name: 'Shopify', category: 'cms', confidence: hasShopify ? 95 : 0, version: null,
    detected: hasShopify, evidence: hasShopify ? ['Shopify CDN references found'] : [], icon: '🛒',
  });

  // Node.js
  const hasNode = headers['x-powered-by']?.toLowerCase().includes('express') ||
    headers['x-powered-by']?.toLowerCase().includes('node') ||
    headers.server?.toLowerCase().includes('node');
  servers.push({
    name: 'Node.js', category: 'server', confidence: hasNode ? 80 : 0, version: null,
    detected: hasNode, evidence: hasNode ? ['X-Powered-By: Express/Node'] : [], icon: '🟢',
  });

  // PHP
  const hasPHP = headers['x-powered-by']?.toLowerCase().includes('php') ||
    headers.server?.toLowerCase().includes('php') ||
    htmlContent.includes('.php');
  servers.push({
    name: 'PHP', category: 'server', confidence: hasPHP ? 85 : 0, version: null,
    detected: hasPHP, evidence: hasPHP ? ['X-Powered-By: PHP'] : [], icon: '🐘',
  });

  const hasNuxt = htmlContent.includes('__nuxt') || scripts.some((s: string) => s.includes('nuxt'));
  frameworks.push({
    name: 'Nuxt', category: 'framework', confidence: hasNuxt ? 0.9 : 0, version: null,
    detected: hasNuxt, evidence: hasNuxt ? ['Nuxt runtime marker detected'] : [], icon: '🟩',
  });

  const hasSvelte = htmlContent.includes('svelte') || scripts.some((s: string) => s.includes('svelte'));
  frameworks.push({
    name: 'Svelte', category: 'framework', confidence: hasSvelte ? 0.85 : 0, version: null,
    detected: hasSvelte, evidence: hasSvelte ? ['Svelte bundle marker detected'] : [], icon: '🧡',
  });

  const backendSignals = [
    { name: 'Django', regex: /django|csrftoken/i, icon: '🐍' },
    { name: 'Flask', regex: /flask|werkzeug/i, icon: '🌶️' },
    { name: 'Laravel', regex: /laravel|xsrf-token|laravel_session/i, icon: '🔺' },
    { name: 'Spring Boot', regex: /spring|jsessionid/i, icon: '🍃' },
    { name: 'ASP.NET', regex: /asp\.net|x-aspnet|aspx|aspnet/i, icon: '🟦' },
  ];
  const headerCookieText = `${JSON.stringify(headers)} ${cookies.map((c: any) => `${c.name || ''}=${c.value || ''}`).join(' ')}`;
  backendSignals.forEach((tech) => {
    const detected = tech.regex.test(headerCookieText) || tech.regex.test(htmlContent);
    servers.push({
      name: tech.name, category: 'server', confidence: detected ? 0.82 : 0, version: null,
      detected, evidence: detected ? ['Header, cookie, URL, or HTML framework signal detected'] : [], icon: tech.icon,
    });
  });

  const cmsSignals = [
    { name: 'Magento', regex: /magento|mage\/|x-magento/i, icon: '🟧' },
    { name: 'Drupal', regex: /drupal|sites\/default|x-drupal/i, icon: '💧' },
  ];
  cmsSignals.forEach((tech) => {
    const detected = tech.regex.test(htmlContent) || tech.regex.test(JSON.stringify(headers));
    cms.push({
      name: tech.name, category: 'cms', confidence: detected ? 0.9 : 0, version: null,
      detected, evidence: detected ? [`${tech.name} platform signal detected`] : [], icon: tech.icon,
    });
  });

  // Analytics tools
  const hasGA = htmlContent.includes('google-analytics') || htmlContent.includes('gtag') ||
    htmlContent.includes('ga(') || scripts.some((s: string) => s.includes('google-analytics'));
  analytics.push({
    name: 'Google Analytics', category: 'analytics', confidence: hasGA ? 95 : 0, version: null,
    detected: hasGA, evidence: hasGA ? ['Google Analytics script detected'] : [], icon: '📊',
  });

  const hasGTM = htmlContent.includes('googletagmanager') || htmlContent.includes('gtm.');
  analytics.push({
    name: 'Google Tag Manager', category: 'analytics', confidence: hasGTM ? 95 : 0, version: null,
    detected: hasGTM, evidence: hasGTM ? ['GTM container detected'] : [], icon: '🏷️',
  });

  const hasFB = htmlContent.includes('facebook.com/tr') || htmlContent.includes('fbq(');
  analytics.push({
    name: 'Facebook Pixel', category: 'analytics', confidence: hasFB ? 95 : 0, version: null,
    detected: hasFB, evidence: hasFB ? ['Facebook Pixel detected'] : [], icon: '👍',
  });

  const hasHotjar = htmlContent.includes('hotjar');
  analytics.push({
    name: 'Hotjar', category: 'analytics', confidence: hasHotjar ? 90 : 0, version: null,
    detected: hasHotjar, evidence: hasHotjar ? ['Hotjar script detected'] : [], icon: '🔥',
  });

  const hasMixpanel = htmlContent.includes('mixpanel') || scripts.some((s: string) => s.includes('mixpanel'));
  analytics.push({
    name: 'Mixpanel', category: 'analytics', confidence: hasMixpanel ? 0.92 : 0, version: null,
    detected: hasMixpanel, evidence: hasMixpanel ? ['Mixpanel tracking script detected'] : [], icon: '📈',
  });

  const paymentSignals = [
    { name: 'Stripe', regex: /stripe|js\.stripe\.com/i, icon: '💳' },
    { name: 'PayPal', regex: /paypal|paypalobjects/i, icon: '🅿️' },
    { name: 'Razorpay', regex: /razorpay/i, icon: '₹' },
  ];
  paymentSignals.forEach((tech) => {
    const detected = tech.regex.test(htmlContent) || scripts.some((s: string) => tech.regex.test(s));
    payments.push({
      name: tech.name, category: 'payment', confidence: detected ? 0.94 : 0, version: null,
      detected, evidence: detected ? [`${tech.name} payment script or checkout marker detected`] : [], icon: tech.icon,
    });
  });

  // CSS Framework detection
  const hasTailwind = htmlContent.includes('tailwind') || htmlContent.includes('dark:') ||
    htmlContent.includes('sm:') || htmlContent.includes('md:') || htmlContent.includes('lg:');
  libraries.push({
    name: 'Tailwind CSS', category: 'css-framework', confidence: hasTailwind ? 80 : 0, version: null,
    detected: hasTailwind, evidence: hasTailwind ? ['Tailwind utility classes detected'] : [], icon: '🌊',
  });

  const hasBootstrap = htmlContent.includes('bootstrap') || htmlContent.includes('col-') ||
    htmlContent.includes('container-fluid') || htmlContent.includes('navbar');
  libraries.push({
    name: 'Bootstrap', category: 'css-framework', confidence: hasBootstrap ? 85 : 0, version: null,
    detected: hasBootstrap, evidence: hasBootstrap ? ['Bootstrap classes detected'] : [], icon: '🅱️',
  });

  const normalize = (items: DetectedTechnology[]) => items.map((tech) => ({
    ...tech,
    confidence: tech.confidence > 1 ? tech.confidence / 100 : tech.confidence,
  }));

  const normalized = {
    frameworks: normalize(frameworks),
    libraries: normalize(libraries),
    cms: normalize(cms),
    servers: normalize(servers),
    analytics: normalize(analytics),
    payments: normalize(payments),
    hosting: normalize(hosting),
  };

  const all = [
    ...normalized.frameworks,
    ...normalized.libraries,
    ...normalized.cms,
    ...normalized.servers,
    ...normalized.analytics,
    ...normalized.payments,
    ...normalized.hosting,
  ].filter(t => t.detected);

  const summary = all.length > 0
    ? `${all.length} technology${all.length > 1 ? 'ies' : 'y'} detected: ${all.map(t => t.name).join(', ')}`
    : 'No specific technologies detected from crawl data';

  return { ...normalized, all, summary };
}

// ─────────────────────────────────────────────────────────────────────────
// 5. BROKEN LINK ANALYSIS
// ─────────────────────────────────────────────────────────────────────────

function deriveBrokenLinks(data: any): BrokenLinkAnalysis {
  const elements = data.element_discovery || {};
  const links = elements.links || {};
  const linkItems: any[] = links.items || [];
  const siteDisc = data.site_discovery || {};
  const pages: any[] = siteDisc.pages || [];

  const totalLinks = linkItems.length;
  const linkCategories = links.categories || {};

  const brokenLinkDetails: BrokenLinkDetail[] = [];
  const redirectLinkDetails: RedirectLinkDetail[] = [];
  let validCount = 0;
  let brokenCount = 0;
  let redirectCount = 0;
  const timeoutCount = 0;
  let skippedCount = 0;

  for (const link of linkItems) {
    const status = link.status_code || link.status;
    const url = link.href || link.url || '';

    if (!url || url.startsWith('javascript:') || url.startsWith('#')) {
      skippedCount++;
      continue;
    }

    if (status >= 200 && status < 300) {
      validCount++;
    } else if (status >= 300 && status < 400) {
      redirectCount++;
      redirectLinkDetails.push({
        url,
        sourcePage: link.sourcePage || link.source || 'unknown',
        redirectUrl: link.redirectUrl || url,
        statusCode: status,
        redirectChain: link.redirectChain || [url],
      });
    } else if (status >= 400 || status === 0) {
      brokenCount++;
      brokenLinkDetails.push({
        url,
        sourcePage: link.sourcePage || link.source || 'unknown',
        statusCode: status || 0,
        linkText: link.text || link.name || '',
        elementType: link.elementType || 'a',
      });
    } else if (status === null || status === undefined) {
      skippedCount++;
    }
  }

  const internalCount = linkCategories.Internal || linkCategories.internal || 0;
  const externalCount = linkCategories.External || linkCategories.external || 0;

  const linkTypeBreakdown: LinkTypeBreakdown = {
    internal: internalCount || pages.length,
    external: externalCount || Math.max(0, totalLinks - pages.length),
    anchor: Object.entries(linkCategories).filter(([k]) => /anchor|#/i.test(k)).reduce((s, [, v]) => s + (v as number), 0),
    mailto: Object.entries(linkCategories).filter(([k]) => /mailto/i.test(k)).reduce((s, [, v]) => s + (v as number), 0),
    tel: Object.entries(linkCategories).filter(([k]) => /tel/i.test(k)).reduce((s, [, v]) => s + (v as number), 0),
    javascript: Object.entries(linkCategories).filter(([k]) => /javascript/i.test(k)).reduce((s, [, v]) => s + (v as number), 0),
  };

  const brokenPercentage = totalLinks > 0 ? Math.round((brokenCount / totalLinks) * 100) : 0;
  const redirectPercentage = totalLinks > 0 ? Math.round((redirectCount / totalLinks) * 100) : 0;
  const healthScore = Math.max(0, Math.round(100 - brokenPercentage * 2 - redirectPercentage * 0.5));

  return {
    totalLinks,
    validLinks: validCount,
    brokenLinks: brokenCount,
    redirectLinks: redirectCount,
    timeoutLinks: timeoutCount,
    skippedLinks: skippedCount,
    brokenPercentage,
    redirectPercentage,
    healthScore,
    brokenLinkDetails,
    redirectLinkDetails,
    linkTypeBreakdown,
    recommendations: [
      ...(brokenCount > 0 ? [`Fix ${brokenCount} broken link${brokenCount > 1 ? 's' : ''}`] : ['No broken links detected']),
      ...(redirectCount > 0 ? [`Update ${redirectCount} redirect${redirectCount > 1 ? 's' : ''} to direct links`] : []),
      ...(brokenCount === 0 && redirectCount === 0 ? ['All links are healthy'] : []),
      ...(brokenCount > 5 ? ['Set up automated link checking in CI/CD pipeline to catch broken links early'] : []),
    ],
  };
}

// ─────────────────────────────────────────────────────────────────────────
// 6. FORM INTELLIGENCE
// ─────────────────────────────────────────────────────────────────────────

function deriveForms(data: any): FormIntelligence {
  const elements = data.element_discovery || {};
  const formItems: any[] = elements.forms?.items || [];
  const formTypes = elements.forms?.types || {};
  const inputItems: any[] = elements.inputs?.items || [];
  const metadata = data.metadata || {};

  const getFormType = (name: string, action: string | null): FormType => {
    const lower = (name + ' ' + (action || '')).toLowerCase();
    if (/login|sign.?in/i.test(lower)) return 'login';
    if (/register|sign.?up|create.?account/i.test(lower)) return 'registration';
    if (/contact|support|get.?in.?touch/i.test(lower)) return 'contact';
    if (/checkout|coupon|cart/i.test(lower)) return 'checkout';
    if (/search/i.test(lower)) return 'search';
    if (/newsletter|subscribe/i.test(lower)) return 'newsletter';
    if (/lead|demo|quote|trial|download|ebook|whitepaper|consultation/i.test(lower)) return 'lead-capture';
    if (/feedback|review|rating/i.test(lower)) return 'feedback';
    return 'unknown';
  };

  const forms: AnalyzedForm[] = formItems.map((f: any) => {
    const formType = f.type ? getFormType(f.type, f.action) : getFormType(f.name || '', f.action);
    const fields: FormField[] = (f.fields || inputItems.filter((i: any) => i.form === f.name)).map((field: any) => ({
      name: field.name || field.id || 'unknown',
      type: field.type || 'text',
      required: field.required || false,
      hasLabel: !!(field.label || field.ariaLabel || field['aria-label']),
      placeholder: field.placeholder || null,
      maxLength: field.maxLength || null,
      validationRules: field.pattern ? [`pattern: ${field.pattern}`] : [],
    }));

    return {
      name: f.name || f.id || `Form ${formType}`,
      action: f.action || null,
      method: f.method?.toUpperCase() as 'GET' | 'POST' | null || null,
      formType,
      fieldCount: fields.length,
      fields,
      hasSubmit: !!f.submitButton || fields.some((fi: any) => fi.type === 'submit'),
      hasValidation: fields.some((fi: any) => fi.required || fi.validationRules.length > 0),
      hasCsrf: f.hasCsrf || fields.some((fi: any) => fi.name?.toLowerCase().includes('csrf') || fi.name?.toLowerCase().includes('token')),
      isSecure: metadata.isHttps || !!f.isSecure,
      usabilityScore: Math.round(
        (f.fields?.filter((fi: any) => fi.label || fi.ariaLabel).length / (f.fields?.length || 1)) * 100
      ),
    };
  });

  const formTypeDistribution: Record<string, number> = {};
  for (const f of forms) {
    formTypeDistribution[f.formType] = (formTypeDistribution[f.formType] || 0) + 1;
  }

  const fieldTypeDistribution: Record<string, number> = {};
  for (const f of forms) {
    for (const field of f.fields) {
      fieldTypeDistribution[field.type] = (fieldTypeDistribution[field.type] || 0) + 1;
    }
  }

  for (const [type, count] of Object.entries(formTypes)) {
    const lowerType = type.toLowerCase();
    const mapped = getFormType(type, '');
    formTypeDistribution[mapped] = Math.max(formTypeDistribution[mapped] || 0, count as number);
  }

  const validationAnalysis: ValidationAnalysis = {
    hasClientValidation: false,
    hasServerValidation: false,
    validationPatterns: [],
    missingValidation: [],
  };

  const formSecurity: FormSecurityAnalysis = {
    httpsForm: metadata.isHttps || false,
    csrfProtection: forms.some(f => f.hasCsrf),
    hasCaptcha: forms.some(f => f.fields.some(fi => fi.type === 'captcha' || fi.name?.toLowerCase().includes('captcha'))),
    sensitiveFieldCount: forms.reduce((s, f) => s + f.fields.filter(fi => fi.type === 'password').length, 0),
    passwordFieldPresent: forms.some(f => f.fields.some(fi => fi.type === 'password')),
    creditCardFieldPresent: forms.some(f => f.fields.some(fi =>
      /card|cvv|ccnum|credit/i.test(fi.name)
    )),
    autocompleteDisabled: forms.some(f => f.fields.some(fi => fi.name?.toLowerCase().includes('cc-') || fi.name?.toLowerCase().includes('cvv'))),
  };

  const usabilityScore = forms.length > 0
    ? Math.round(forms.reduce((s, f) => s + f.usabilityScore, 0) / forms.length)
    : 100;

  return {
    totalForms: forms.length,
    forms,
    formTypeDistribution,
    fieldTypeDistribution,
    validationAnalysis,
    securityAnalysis: formSecurity,
    usabilityScore,
    recommendations: [
      ...(forms.some(f => f.fields.some(fi => !fi.hasLabel))
        ? ['Add labels to all form fields for better accessibility'] : []),
      ...(!formSecurity.csrfProtection && forms.some(f => f.method === 'POST')
        ? ['Add CSRF protection to all POST forms'] : []),
      ...(forms.length === 0 ? ['No forms detected on crawled pages'] : []),
    ],
    formRecommendations: forms.flatMap((form) => [
      ...(!form.hasSubmit ? [{
        formName: form.name,
        recommendation: 'Add or expose a clear submit control for reliable user and automation execution.',
        priority: 'high' as const,
        testFocus: 'Submit behavior and disabled/enabled states',
      }] : []),
      ...(form.fields.some((field) => !field.hasLabel) ? [{
        formName: form.name,
        recommendation: 'Associate visible labels or aria-labels with every input field.',
        priority: 'high' as const,
        testFocus: 'Accessibility labels and screen reader names',
      }] : []),
      ...(form.fields.some((field) => field.required && field.validationRules.length === 0) ? [{
        formName: form.name,
        recommendation: 'Add explicit validation rules and error messages for required fields.',
        priority: 'medium' as const,
        testFocus: 'Required-field validation and inline error rendering',
      }] : []),
      ...(form.fields.some((field) => /password|card|cvv|token|otp/i.test(`${field.name} ${field.type}`)) && !form.isSecure ? [{
        formName: form.name,
        recommendation: 'Serve sensitive forms only over HTTPS and suppress sensitive autocomplete where required.',
        priority: 'critical' as const,
        testFocus: 'Sensitive data handling and transport security',
      }] : []),
    ]),
  };
}

// ─────────────────────────────────────────────────────────────────────────
// 7. SCREENSHOT INTELLIGENCE
// ─────────────────────────────────────────────────────────────────────────

function deriveScreenshots(data: any): ScreenshotIntelligence {
  const screenshots = data.screenshots || [];

  const desktop = screenshots.find((s: any) =>
    s.device === 'desktop' || !s.device
  ) || screenshots[0] || null;

  const tablet = screenshots.find((s: any) => s.device === 'tablet') || null;
  const mobile = screenshots.find((s: any) => s.device === 'mobile') || null;

  const viewportComparison: ViewportComparison = {
    desktopScore: desktop ? (desktop.visualCompleteness || 95) : 0,
    tabletScore: tablet ? (tablet.visualCompleteness || 85) : 0,
    mobileScore: mobile ? (mobile.visualCompleteness || 75) : 0,
    responsiveScore: desktop && tablet && mobile
      ? Math.round(((desktop.visualCompleteness || 95) + (tablet.visualCompleteness || 85) + (mobile.visualCompleteness || 75)) / 3)
      : desktop ? 80 : 0,
    issues: [],
  };

  if (viewportComparison.mobileScore < 70) {
    viewportComparison.issues.push('Mobile viewport rendering needs improvement');
  }
  if (viewportComparison.responsiveScore < 50) {
    viewportComparison.issues.push('Responsive design issues detected across viewports');
  }

  return {
    desktop: desktop ? {
      url: desktop.url || '',
      device: 'desktop',
      width: 1440,
      height: 900,
      capturedAt: desktop.capturedAt || new Date().toISOString(),
      visualCompleteness: desktop.visualCompleteness || 95,
    } : null,
    tablet: tablet ? {
      url: tablet.url || '',
      device: 'tablet',
      width: 768,
      height: 1024,
      capturedAt: tablet.capturedAt || new Date().toISOString(),
      visualCompleteness: tablet.visualCompleteness || 85,
    } : null,
    mobile: mobile ? {
      url: mobile.url || '',
      device: 'mobile',
      width: 375,
      height: 812,
      capturedAt: mobile.capturedAt || new Date().toISOString(),
      visualCompleteness: mobile.visualCompleteness || 75,
    } : null,
    viewportComparison,
  };
}

// ─────────────────────────────────────────────────────────────────────────
// 8. AI RECOMMENDATIONS ENGINE
// ─────────────────────────────────────────────────────────────────────────

function deriveRecommendations(data: any, url: string): AIRecommendations {
  const accessibility = deriveAccessibility(data);
  const security = deriveSecurity(data, url);
  const seo = data.seo_analysis || {};
  const lighthouse = data.lighthouse_metrics || {};

  const recommendations: Recommendation[] = [];
  let recId = 0;
  const nextRecId = () => `REC-${String(++recId).padStart(3, '0')}`;

  // Accessibility recommendations
  if (accessibility.missingAltText > 0) {
    recommendations.push({
      id: nextRecId(), title: `Add alt text to ${accessibility.missingAltText} images`,
      description: `${accessibility.missingAltText} of ${accessibility.totalImages} images are missing descriptive alt text, which is required for WCAG 2.2 AA compliance.`,
      category: 'accessibility', priority: 'high', impact: 'significant', effort: 'hours',
      estimatedTime: '2-4 hours', currentState: `${accessibility.missingAltText} images without alt text`,
      targetState: '100% of images have descriptive alt text',
      metrics: ['WCAG 1.1.1', 'Screen reader compatibility'], tags: ['accessibility', 'wcag', 'images'], automated: true,
    });
  }
  if (accessibility.missingAriaLabels.length > 0) {
    recommendations.push({
      id: nextRecId(), title: `Add accessible names to ${accessibility.missingAriaLabels.length} interactive elements`,
      description: 'Interactive controls without accessible names are difficult for assistive technology users to understand and operate.',
      category: 'accessibility', priority: 'high', impact: 'significant', effort: 'hours',
      estimatedTime: '2-6 hours', currentState: `${accessibility.missingAriaLabels.length} controls need accessible names`,
      targetState: 'All actionable controls expose clear labels',
      metrics: ['WCAG 4.1.2', 'Accessible name coverage'], tags: ['accessibility', 'aria', 'controls'], automated: true,
    });
  }
  if (security.detectedIssues.length > 0) {
    const severe = security.detectedIssues.filter((i) => i.severity === 'critical' || i.severity === 'high');
    recommendations.push({
      id: nextRecId(), title: severe.length > 0 ? 'Resolve high-risk security findings' : 'Harden security headers and cookies',
      description: `${security.detectedIssues.length} security issue${security.detectedIssues.length === 1 ? '' : 's'} detected during the crawl.`,
      category: 'security', priority: severe.length > 0 ? 'high' : 'medium', impact: severe.length > 0 ? 'critical' : 'significant', effort: 'days',
      estimatedTime: severe.length > 0 ? '1-3 days' : '4-8 hours',
      currentState: `Security score is ${security.score}/100`,
      targetState: 'Security score above 90 with HTTPS, CSP, HSTS, frame protection, and secure cookies',
      metrics: ['Security score', 'Header coverage', 'Cookie security'], tags: ['security', 'headers', 'cookies'], automated: false,
    });
  }
  if ((lighthouse.performance ?? lighthouse.performance_score ?? 1) < 0.8) {
    recommendations.push({
      id: nextRecId(), title: 'Improve Core Web Vitals and page speed',
      description: 'Performance metrics indicate optimization opportunities for loading speed, interactivity, or visual stability.',
      category: 'performance', priority: 'medium', impact: 'significant', effort: 'days',
      estimatedTime: '2-5 days', currentState: 'Performance score below enterprise target',
      targetState: 'Performance score above 85 with optimized assets and critical rendering path',
      metrics: ['FCP', 'LCP', 'CLS', 'TBT', 'TTFB'], tags: ['performance', 'core-web-vitals'], automated: false,
    });
  }
  if ((seo.score ?? seo.seo_score ?? 100) < 85 || (seo.meta_description_missing ?? false)) {
    recommendations.push({
      id: nextRecId(), title: 'Strengthen SEO metadata and crawl quality',
      description: 'SEO signals should be reviewed for metadata completeness, heading structure, image alt text, and discoverability.',
      category: 'seo', priority: 'medium', impact: 'moderate', effort: 'hours',
      estimatedTime: '4-8 hours', currentState: 'SEO score below target or metadata gaps detected',
      targetState: 'SEO score above 90 with complete metadata and semantic headings',
      metrics: ['SEO score', 'Metadata coverage', 'Heading hierarchy'], tags: ['seo', 'metadata'], automated: true,
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      id: nextRecId(), title: 'Maintain current website quality baseline',
      description: 'No major enterprise issues were detected from the available crawl data. Keep automated audits in the release workflow.',
      category: 'compliance', priority: 'low', impact: 'minor', effort: 'minutes',
      estimatedTime: '30 minutes', currentState: 'Quality signals are healthy',
      targetState: 'Continuous QA checks remain active',
      metrics: ['Health score', 'Regression coverage'], tags: ['governance', 'monitoring'], automated: true,
    });
  }

  const highPriority = recommendations.filter((r) => r.priority === 'high');
  const mediumPriority = recommendations.filter((r) => r.priority === 'medium');
  const lowPriority = recommendations.filter((r) => r.priority === 'low');

  return {
    highPriority,
    mediumPriority,
    lowPriority,
    all: recommendations,
    summary: `${recommendations.length} recommendation${recommendations.length === 1 ? '' : 's'} generated across accessibility, security, performance, SEO, and governance.`,
    totalIssues: recommendations.length,
    estimatedEffort: highPriority.length > 0 ? 'Several days' : mediumPriority.length > 0 ? '1-2 days' : 'Under 1 day',
  };
}

// ─────────────────────────────────────────────────────────────────────────
// 9. WEBSITE HEALTH DASHBOARD
// ─────────────────────────────────────────────────────────────────────────

function deriveHealth(data: any): WebsiteHealthDashboard {
  const accessibility = deriveAccessibility(data);
  const security = deriveSecurity(data, data.url || data.final_url || '');
  const performance = derivePerformance(data);
  const seo = data.seo_analysis || {};

  const seoScore = scoreFrom(seo.score ?? seo.seo_score ?? seo.lighthouse_seo, 100);
  const scores: HealthScores = {
    seo: seoScore,
    security: security.score,
    accessibility: accessibility.score,
    performance: performance.score,
    usability: scoreFrom(data.usability_score ?? data.qa_summary?.coverage_percentage ?? 82, 100),
    bestPractices: scoreFrom(data.lighthouse_metrics?.best_practices ?? data.lighthouse_metrics?.bestPractices ?? 0.82, 1),
  };

  const overallHealth = Math.round(
    scores.security * 0.22 +
    scores.performance * 0.2 +
    scores.seo * 0.18 +
    scores.accessibility * 0.2 +
    scores.usability * 0.1 +
    scores.bestPractices * 0.1
  );

  const alerts: HealthAlert[] = [];
  let alertId = 1;
  const pushAlert = (severity: HealthAlert['severity'], title: string, description: string, category: HealthAlert['category'], affectedMetric: string, icon: string) => {
    alerts.push({ id: `HA-${String(alertId++).padStart(3, '0')}`, severity, title, description, category, affectedMetric, icon });
  };

  if (scores.security < 70) pushAlert(scores.security < 45 ? 'critical' : 'warning', 'Security posture needs attention', 'Security headers, HTTPS, cookies, or sensitive forms require remediation.', 'security', 'Security Score', 'shield');
  if (scores.performance < 70) pushAlert(scores.performance < 45 ? 'critical' : 'warning', 'Performance below target', 'Core Web Vitals or resource loading metrics are below enterprise thresholds.', 'performance', 'Performance Score', 'zap');
  if (scores.accessibility < 75) pushAlert(scores.accessibility < 50 ? 'critical' : 'warning', 'Accessibility gaps detected', 'Missing labels, alt text, landmarks, or keyboard support may affect users.', 'accessibility', 'Accessibility Score', 'accessibility');
  if (scores.seo < 75) pushAlert('warning', 'SEO readiness can improve', 'Metadata, headings, images, or crawl signals need review.', 'seo', 'SEO Score', 'search');

  const totalChecks = 12;
  const failedChecks = alerts.filter((a) => a.severity !== 'info').length;
  const passedChecks = Math.max(0, totalChecks - failedChecks);
  const status = overallHealth >= 80 && failedChecks <= 1 ? 'healthy' : overallHealth >= 55 ? 'warning' : 'critical';

  return {
    overallHealth,
    scores,
    scoresOverTime: null,
    statusSummary: {
      status,
      passedChecks,
      failedChecks,
      totalChecks,
      passRate: Math.round((passedChecks / totalChecks) * 100),
    },
    criticalAlerts: alerts.filter((a) => a.severity === 'critical'),
    warnings: alerts.filter((a) => a.severity === 'warning'),
    metricHighlights: [
      { label: 'Pages Crawled', value: getPages(data).length || data.qa_summary?.total_pages_discovered || 1, change: 'stable', changeValue: 'baseline', icon: 'globe' },
      { label: 'Security Issues', value: security.detectedIssues.length, change: security.detectedIssues.length === 0 ? 'improved' : 'declined', changeValue: `${security.detectedIssues.length}`, icon: 'shield' },
      { label: 'A11y Warnings', value: accessibility.warningCount, change: accessibility.warningCount === 0 ? 'improved' : 'declined', changeValue: `${accessibility.warningCount}`, icon: 'accessibility' },
      { label: 'Slow Resources', value: performance.slowResources.length, change: performance.slowResources.length === 0 ? 'improved' : 'declined', changeValue: `${performance.slowResources.length}`, icon: 'zap' },
    ],
    healthTrend: 'stable',
    lastUpdated: new Date().toISOString(),
  };
}

// ─────────────────────────────────────────────────────────────────────────
// 10. VISUAL REGRESSION, RISKS, INSIGHTS, SCORECARD, TEST CASES
// ─────────────────────────────────────────────────────────────────────────

function deriveVisualRegression(data: any): VisualRegressionData {
  const pages = getPages(data);
  const screenshots = data.screenshots || [];
  const baselineScreenshots: BaselineScreenshot[] = screenshots.map((s: any, idx: number) => ({
    url: s.url || pages[idx] || data.url || '',
    page: s.page || `Page ${idx + 1}`,
    device: s.device || 'desktop',
    capturedAt: s.capturedAt || new Date().toISOString(),
  }));

  const smart = countSmartElements(data);
  const criticalRegions: CriticalUIRegion[] = [
    { label: 'Primary navigation', selector: 'nav, [role="navigation"]', type: 'navigation', priority: 'high' },
    { label: 'Hero or above-the-fold content', selector: 'main, header, [data-hero]', type: 'content', priority: 'medium' },
    ...(smart.authCount > 0 ? [{ label: 'Authentication flow', selector: 'form, a[href*="login"], button', type: 'form' as const, priority: 'critical' as const }] : []),
    ...(smart.cartCount > 0 ? [{ label: 'Cart and checkout controls', selector: '[href*="cart"], [href*="checkout"], button', type: 'payment' as const, priority: 'critical' as const }] : []),
  ];

  return {
    baselineScreenshots,
    criticalRegions,
    responsiveBreakpoints: {
      desktop: { width: 1440, height: 900, label: 'Desktop' },
      tablet: { width: 768, height: 1024, label: 'Tablet' },
      mobile: { width: 390, height: 844, label: 'Mobile' },
      mobileSmall: { width: 320, height: 568, label: 'Small Mobile' },
    },
    totalBaseline: baselineScreenshots.length,
    totalCriticalRegions: criticalRegions.length,
    recommendations: ['Capture baselines for desktop, tablet, and mobile before major releases', 'Prioritize visual checks on authentication, search, checkout, and primary navigation'],
  };
}

function deriveOrphanPages(data: any): string[] {
  return data.orphan_pages || data.site_discovery?.orphan_pages || [];
}

function deriveAuthentication(data: any): AuthenticationAnalysis {
  const pages = getPages(data);
  const elements = data.element_discovery || {};
  const links = elements.links?.items || [];
  const forms = elements.forms?.items || [];
  const inputs = elements.inputs?.items || [];
  const rawText = collectRawText(data);

  const loginMatches = findMatches([...pages, ...links.map((l: any) => l.href || l.text || ''), ...forms.map((f: any) => `${f.name || ''} ${f.action || ''}`)], /login|sign.?in|account\/login|auth/i);
  const signupMatches = findMatches([...pages, ...links.map((l: any) => l.href || l.text || ''), ...forms.map((f: any) => `${f.name || ''} ${f.action || ''}`)], /signup|sign.?up|register|create.?account/i);
  const forgotMatches = findMatches([...pages, rawText], /forgot.?password|reset.?password|password.?reset/i);
  const protectedRoutes = uniqueStrings(pages.filter((page) => /account|dashboard|profile|orders|admin|settings|my-/i.test(page))).slice(0, 12);
  const endpoints = uniqueStrings([
    ...loginMatches,
    ...signupMatches,
    ...forgotMatches,
    ...forms.map((f: any) => f.action).filter(Boolean),
  ]).slice(0, 12);

  const providerMap: Record<string, RegExp> = {
    Google: /continue with google|google\.com\/accounts|accounts\.google|google-login/i,
    Facebook: /facebook login|facebook\.com\/dialog|fb-login|continue with facebook/i,
    Apple: /sign in with apple|appleid\.apple/i,
    GitHub: /github login|github\.com\/login\/oauth/i,
    Microsoft: /microsoft login|login\.microsoftonline|azuread/i,
  };
  const socialProviders = Object.entries(providerMap)
    .filter(([, pattern]) => pattern.test(rawText))
    .map(([name]) => name);

  const sessionPatterns = [
    ...(/jwt|bearer|id_token|access_token/i.test(rawText) ? ['Token-based session indicators'] : []),
    ...(/sessionid|connect\.sid|laravel_session|phpSESSID|JSESSIONID/i.test(rawText) ? ['Cookie/session-id based sessions'] : []),
    ...(protectedRoutes.length > 0 ? ['Protected account routes detected'] : []),
    ...(socialProviders.length > 0 ? ['Federated/social authentication available'] : []),
  ];

  const sensitiveInputs = inputs.filter((input: any) => /password|otp|token|secret/i.test(`${input.type || ''} ${input.name || ''}`));
  const riskIndicators: AuthRiskIndicator[] = [
    ...(loginMatches.length > 0 && sensitiveInputs.length === 0 ? [{
      label: 'Login flow lacks detected password or token fields',
      severity: 'medium' as const,
      evidence: 'Login route detected, but no password/token field found in crawl data.',
      recommendation: 'Verify login form semantics and field discovery coverage.',
    }] : []),
    ...(loginMatches.length > 0 && !/csrf|xsrf|authenticity_token/i.test(rawText) ? [{
      label: 'No CSRF indicator on authentication flow',
      severity: 'high' as const,
      evidence: 'Authentication flow detected without visible CSRF token indicators.',
      recommendation: 'Add CSRF protection to state-changing authentication forms.',
    }] : []),
    ...(protectedRoutes.length === 0 && loginMatches.length > 0 ? [{
      label: 'Protected routes not discoverable',
      severity: 'low' as const,
      evidence: 'Login exists, but account/dashboard routes were not found.',
      recommendation: 'Add authenticated route tests through seeded user sessions.',
    }] : []),
  ];

  const confidence = clamp((loginMatches.length + signupMatches.length + forgotMatches.length + socialProviders.length + protectedRoutes.length) * 18, 0, 100);
  const riskScore = clamp(riskIndicators.reduce((sum, item) => sum + severityWeight(item.severity), 0), 0, 100);

  return {
    loginDetected: loginMatches.length > 0,
    signupDetected: signupMatches.length > 0,
    forgotPasswordDetected: forgotMatches.length > 0,
    socialProviders,
    protectedRoutes,
    sessionPatterns: uniqueStrings(sessionPatterns),
    endpoints,
    riskIndicators,
    riskScore,
    confidence,
  };
}

function derivePaymentCheckout(data: any): PaymentCheckoutAnalysis {
  const pages = getPages(data);
  const rawText = collectRawText(data);
  const elements = data.element_discovery || {};
  const links = elements.links?.items || [];
  const forms = elements.forms?.items || [];
  const allSignals = [rawText, ...pages, ...links.map((l: any) => `${l.href || ''} ${l.text || ''}`), ...forms.map((f: any) => `${f.name || ''} ${f.action || ''}`)];
  const text = allSignals.join(' ').toLowerCase();

  const cartDetected = /cart|basket|bag/.test(text);
  const checkoutDetected = /checkout|shipping|billing/.test(text);
  const paymentDetected = /payment|pay now|order review|place order/.test(text);

  const methods: Array<[PaymentMethodDetection['method'], RegExp]> = [
    ['UPI', /upi|phonepe|gpay|google pay|paytm|bhim/i],
    ['Credit Card', /credit card|card number|visa|mastercard|amex/i],
    ['Debit Card', /debit card/i],
    ['Wallet', /wallet|paytm|phonepe|amazon pay/i],
    ['COD', /cash on delivery|cod/i],
    ['PayPal', /paypal/i],
    ['Stripe', /stripe|js\.stripe\.com/i],
  ];
  const paymentMethods = methods.map(([method, pattern]) => {
    const matches = allSignals.filter((signal) => pattern.test(signal));
    return {
      method,
      detected: matches.length > 0,
      confidence: clamp(matches.length * 35, 0, 95),
      evidence: matches.slice(0, 3),
    };
  });

  const productCount = pages.filter((page) => /product|item|p\//i.test(page)).length;
  const categoryCount = pages.filter((page) => /category|collections|shop|products/i.test(page)).length;
  const successCount = pages.filter((page) => /success|thank.?you|confirmation|order-complete/i.test(page)).length;
  const funnel: FunnelStep[] = [
    { label: 'Homepage', detected: true, count: 1, confidence: 100 },
    { label: 'Product', detected: productCount > 0 || categoryCount > 0, count: productCount || categoryCount, confidence: productCount > 0 ? 90 : categoryCount > 0 ? 70 : 0 },
    { label: 'Cart', detected: cartDetected, count: countPattern(allSignals, /cart|basket|bag/i), confidence: cartDetected ? 85 : 0 },
    { label: 'Checkout', detected: checkoutDetected, count: countPattern(allSignals, /checkout|shipping|billing/i), confidence: checkoutDetected ? 85 : 0 },
    { label: 'Payment', detected: paymentDetected || paymentMethods.some((m) => m.detected), count: countPattern(allSignals, /payment|pay now|place order|stripe|paypal/i), confidence: paymentDetected ? 85 : paymentMethods.some((m) => m.detected) ? 70 : 0 },
    { label: 'Success', detected: successCount > 0, count: successCount, confidence: successCount > 0 ? 80 : 0 },
  ];

  const missingCritical = funnel.filter((step) => ['Cart', 'Checkout', 'Payment'].includes(step.label) && !step.detected).length;
  const conversionRisk = missingCritical >= 3 ? 'critical' : missingCritical === 2 ? 'high' : missingCritical === 1 ? 'medium' : 'low';

  return {
    cartDetected,
    checkoutDetected,
    paymentDetected: paymentDetected || paymentMethods.some((m) => m.detected),
    paymentMethods,
    funnel,
    conversionRisk,
    recommendations: [
      ...(!cartDetected ? ['Add cart discovery tests or verify cart routes are crawlable.'] : []),
      ...(!checkoutDetected ? ['Validate checkout entry points from product and cart pages.'] : []),
      ...(!paymentDetected && paymentMethods.every((m) => !m.detected) ? ['Confirm payment method availability and instrument payment flow tests.'] : []),
      ...(conversionRisk === 'low' ? ['Conversion funnel appears discoverable; add end-to-end checkout regression coverage.'] : []),
    ],
  };
}

function deriveSmartJourneys(data: any): SmartJourneyAnalysis {
  const smart = countSmartElements(data);
  const auth = deriveAuthentication(data);
  const payment = derivePaymentCheckout(data);
  const forms = deriveForms(data);
  const journeys: SmartJourney[] = [];

  if (smart.searchCount > 0 || payment.funnel.some((step) => step.label === 'Product' && step.detected)) {
    journeys.push({
      name: 'Product discovery to checkout',
      steps: ['Homepage', 'Search', 'Product Details', 'Cart', 'Checkout', 'Payment'],
      importance: payment.paymentDetected ? 'critical' : 'high',
      businessImpact: 'Directly affects product discovery, conversion rate, and revenue capture.',
      confidence: payment.funnel.filter((step) => step.detected).length * 16,
      evidence: payment.funnel.filter((step) => step.detected).map((step) => step.label),
    });
  }

  if (auth.loginDetected) {
    journeys.push({
      name: 'Login to account dashboard',
      steps: ['Homepage', 'Login', 'Account Dashboard'],
      importance: 'high',
      businessImpact: 'Affects returning users, account retention, order history, and authenticated features.',
      confidence: clamp(55 + auth.protectedRoutes.length * 8, 0, 95),
      evidence: auth.endpoints.slice(0, 5),
    });
  }

  const contactForms = forms.forms.filter((form) => form.formType === 'contact' || form.formType === 'lead-capture');
  if (contactForms.length > 0) {
    journeys.push({
      name: 'Lead/contact submission',
      steps: ['Homepage', contactForms[0].formType === 'lead-capture' ? 'Lead Capture Form' : 'Contact Form', 'Submit'],
      importance: 'high',
      businessImpact: 'Affects lead generation, support requests, sales pipeline, and customer acquisition.',
      confidence: clamp(70 + contactForms.length * 5, 0, 95),
      evidence: contactForms.map((form) => form.name).slice(0, 5),
    });
  }

  if (journeys.length === 0) {
    journeys.push({
      name: 'Content discovery',
      steps: ['Homepage', 'Navigation', 'Content Page'],
      importance: 'medium',
      businessImpact: 'Affects user orientation, discoverability, and content engagement.',
      confidence: 60,
      evidence: getPages(data).slice(0, 5),
    });
  }

  const deduped = journeys.filter((journey) => new Set(journey.steps).size > 1);
  return {
    journeys: deduped,
    totalJourneys: deduped.length,
    criticalJourneyCount: deduped.filter((journey) => journey.importance === 'critical' || journey.importance === 'high').length,
  };
}

function deriveAdvancedSitemap(data: any, url: string): AdvancedSitemapAnalysis {
  const rawPages = getPages(data);
  const fallback = rawPages.length > 0 ? rawPages : [url];
  const uniquePages = uniqueStrings(fallback.map(normalizeUrlForSitemap));
  const categoryNames: SitemapCategorySummary['category'][] = ['Homepage', 'Product Pages', 'Category Pages', 'Authentication Pages', 'Checkout Pages', 'Content Pages', 'Other Pages'];
  const categories = categoryNames.map((category) => ({
    category,
    pages: uniquePages.filter((page) => categorizePage(page) === category),
    count: uniquePages.filter((page) => categorizePage(page) === category).length,
  }));

  const hierarchy = buildSitemapHierarchy(uniquePages);

  return {
    totalPages: rawPages.length || fallback.length,
    uniquePages: uniquePages.length,
    duplicatePagesRemoved: Math.max(0, (rawPages.length || fallback.length) - uniquePages.length),
    categories,
    hierarchy,
  };
}

function deriveBusinessPurpose(data: any, url: string): BusinessPurposeAnalysis {
  const smart = countSmartElements(data);
  const payment = derivePaymentCheckout(data);
  const auth = deriveAuthentication(data);
  const pages = getPages(data);
  const rawText = collectRawText(data);
  const existingType = data.website_type || data.website_understanding?.type || inferWebsiteType(url, smart);

  const isCommerce = payment.cartDetected || payment.checkoutDetected || payment.paymentDetected || /shop|product|pricing|buy|checkout/i.test(rawText);
  const isSaas = auth.loginDetected && /dashboard|pricing|trial|subscription|workspace|api/i.test(rawText);
  const isContent = /blog|news|article|resources|guide|docs/i.test(rawText) || pages.some((page) => /blog|news|article|resources|docs/i.test(page));
  const isLeadGen = smart.authCount === 0 && /contact|demo|quote|consultation|lead/i.test(rawText);

  const websiteType = isCommerce ? 'E-commerce / Transactional' : isSaas ? 'SaaS / Web Application' : isContent ? 'Content / Media' : existingType;
  const primaryGoal = isCommerce ? 'Sell products and complete checkout' : isSaas ? 'Acquire, activate, and retain authenticated users' : isLeadGen ? 'Capture qualified leads' : isContent ? 'Educate and drive content engagement' : 'Inform users and drive conversion actions';
  const revenueModel = isCommerce ? 'Direct product sales' : isSaas ? 'Subscription or account-based revenue' : isLeadGen ? 'Sales-led lead generation' : isContent ? 'Content, ads, affiliate, or demand generation' : 'Business development / brand conversion';
  const targetAudience = isCommerce ? 'Shoppers and returning customers' : isSaas ? 'Prospects, trial users, and account holders' : isContent ? 'Readers, researchers, and organic search visitors' : 'Prospective customers and stakeholders';
  const businessCategory = isCommerce ? 'Commerce' : isSaas ? 'Software / Platform' : isContent ? 'Publishing / Education' : isLeadGen ? 'B2B / Services' : 'Corporate / Marketing';
  const conversionObjective = isCommerce ? 'Product purchase or order completion' : isSaas ? 'Signup, login, trial activation, or dashboard usage' : isLeadGen ? 'Contact form or lead capture submission' : isContent ? 'Content engagement and newsletter/signup conversion' : 'Primary CTA completion';
  const evidence = [
    ...(isCommerce ? ['Cart, checkout, product, or payment indicators detected'] : []),
    ...(isSaas ? ['Authentication and dashboard/productivity indicators detected'] : []),
    ...(isLeadGen ? ['Lead/contact conversion language detected'] : []),
    ...(isContent ? ['Content/resource page patterns detected'] : []),
    `Analyzed ${pages.length || 1} page signal${pages.length === 1 ? '' : 's'}`,
  ];

  return {
    websiteType,
    primaryGoal,
    revenueModel,
    targetAudience,
    businessCategory,
    conversionObjective,
    confidenceScore: clamp(45 + evidence.length * 12 + (payment.paymentDetected ? 12 : 0) + (auth.loginDetected ? 10 : 0), 0, 96),
    evidence,
  };
}

function deriveBusinessRisk(base: any): BusinessRiskAssessment {
  const health = base.health as WebsiteHealthDashboard;
  const riskFor = (name: string, qualityScore: number, factors: string[]): RiskDimension => {
    const score = clamp(100 - qualityScore);
    return {
      score,
      level: riskLevelFrom(score),
      description: `${name} risk is ${riskLevelFrom(score)} based on a ${qualityScore}/100 quality score.`,
      factors,
    };
  };

  const revenueRisk = riskFor('Revenue', Math.round((health.scores.performance + health.scores.usability + health.scores.seo) / 3), ['Conversion friction', 'Discoverability', 'Page speed']);
  const securityRisk = riskFor('Security', health.scores.security, base.security.detectedIssues.map((i: SecurityIssue) => i.title).slice(0, 4));
  const seoRisk = riskFor('SEO', health.scores.seo, ['Metadata quality', 'Heading structure', 'Image alt text']);
  const accessibilityRisk = riskFor('Accessibility', health.scores.accessibility, base.accessibility.recommendations.slice(0, 4));
  const performanceRisk = riskFor('Performance', health.scores.performance, base.performance.optimizationSuggestions.slice(0, 4));

  const dimensions = [
    ['Revenue Risk', revenueRisk],
    ['Security Risk', securityRisk],
    ['SEO Risk', seoRisk],
    ['Accessibility Risk', accessibilityRisk],
    ['Performance Risk', performanceRisk],
  ] as const;
  const overallRiskScore = Math.round(dimensions.reduce((sum, [, dim]) => sum + dim.score, 0) / dimensions.length);
  const riskBreakdown: RiskFactor[] = dimensions.map(([name, dim]) => ({
    name,
    score: dim.score,
    category: name.replace(' Risk', ''),
    description: dim.description,
    impact: dim.level === 'critical' ? 'critical' : dim.level === 'high' ? 'high' : dim.level === 'medium' ? 'medium' : 'low',
    likelihood: dim.score >= 70 ? 'high' : dim.score >= 35 ? 'medium' : 'low',
  }));

  return {
    overallRiskScore,
    overallRiskLevel: riskLevelFrom(overallRiskScore),
    revenueRisk,
    securityRisk,
    seoRisk,
    accessibilityRisk,
    performanceRisk,
    riskBreakdown,
    mitigationRecommendations: riskBreakdown
      .filter((r) => r.score >= 25)
      .map((r) => ({ risk: r.name, action: `Reduce ${r.name.toLowerCase()} by addressing the highest-impact findings first.`, priority: r.score >= 60 ? 'high' : r.score >= 35 ? 'medium' : 'low', effort: r.score >= 60 ? '2-5 days' : '1-2 days', impact: 'Improves enterprise readiness and release confidence' })),
    highRiskCount: riskBreakdown.filter((r) => r.score >= 60).length,
    mediumRiskCount: riskBreakdown.filter((r) => r.score >= 35 && r.score < 60).length,
    lowRiskCount: riskBreakdown.filter((r) => r.score < 35).length,
    topRisks: riskBreakdown.sort((a, b) => b.score - a.score).slice(0, 3).map((r) => r.name),
  };
}

function deriveExecutiveInsights(base: any, url: string): ExecutiveInsights {
  const risk = deriveBusinessRisk(base);
  const health = base.health as WebsiteHealthDashboard;

  return {
    executiveSummary: `${url} has an overall health score of ${health.overallHealth}/100 with ${risk.overallRiskLevel} business risk. The strongest areas are ${topScoreNames(health.scores, true).join(', ')}, while ${topScoreNames(health.scores, false).join(', ')} should receive QA focus.`,
    topRisks: risk.riskBreakdown.slice().sort((a, b) => b.score - a.score).slice(0, 3).map((r) => ({
      title: r.name,
      description: r.description,
      priority: r.impact === 'critical' ? 'critical' : r.impact === 'high' ? 'high' : 'medium',
      category: r.category,
      impact: `${r.score}/100 risk exposure`,
    })),
    topOpportunities: [
      { title: 'Automate critical journeys', description: 'Cover login, search, checkout, forms, and navigation with regression tests.', priority: 'high', category: 'QA Strategy', impact: 'Higher release confidence' },
      { title: 'Shift audits into CI', description: 'Run accessibility, security header, and performance checks on every release candidate.', priority: 'medium', category: 'Automation', impact: 'Earlier defect detection' },
      { title: 'Track enterprise score over time', description: 'Trend health and risk scores after each deployment.', priority: 'medium', category: 'Governance', impact: 'Better executive visibility' },
    ],
    recommendedTestStrategy: 'Prioritize critical flows first, then layer accessibility, security, visual regression, and performance tests into CI/CD.',
    recommendedAutomationCoverage: `Target at least ${health.overallHealth < 70 ? 80 : 65}% automated coverage for high-value flows and audit checks.`,
    keyFindings: [
      { area: 'Health', finding: `Overall health is ${health.overallHealth}/100`, severity: health.overallHealth >= 80 ? 'positive' : health.overallHealth >= 60 ? 'warning' : 'critical' },
      { area: 'Security', finding: `${base.security.detectedIssues.length} security findings detected`, severity: base.security.detectedIssues.length === 0 ? 'positive' : 'warning' },
      { area: 'Accessibility', finding: `${base.accessibility.criticalViolations + base.accessibility.seriousViolations} critical/serious accessibility violations`, severity: base.accessibility.criticalViolations > 0 ? 'critical' : 'info' },
    ],
    strategicRecommendations: [
      { title: 'Create an enterprise QA gate', description: 'Block releases when security, accessibility, or performance scores fall below agreed thresholds.', expectedImpact: 'Reduced production risk', timeline: '1 sprint', effort: 'Medium' },
      { title: 'Expand automation coverage', description: 'Generate and maintain tests across functional, UI, navigation, security, accessibility, performance, and API layers.', expectedImpact: 'Faster regression cycles', timeline: '2-3 sprints', effort: 'High' },
    ],
    insightsGenerated: true,
  };
}

function deriveEnterpriseScorecard(base: any, data: WebsiteUnderstandingData, url: string): EnterpriseScorecard {
  const risk = deriveBusinessRisk(base);
  const health = base.health as WebsiteHealthDashboard;
  const pagesCrawled = getPages(data).length || (data as any).qa_summary?.total_pages_discovered || 1;
  const smart = countSmartElements(data);
  const criticalFlows = ((data as any).critical_flows || []).length || [smart.authCount, smart.searchCount, smart.cartCount, smart.paymentCount].filter(Boolean).length;
  const testCaseEstimate = Math.max(7, criticalFlows * 4 + pagesCrawled + base.accessibility.missingFormLabels.length + base.security.detectedIssues.length);
  const readinessScore = Math.round(health.overallHealth * 0.72 + (100 - risk.overallRiskScore) * 0.28);

  return {
    websiteType: (data as any).website_type || (data as any).website_understanding?.type || inferWebsiteType(url, smart),
    overallHealth: health.overallHealth,
    security: health.scores.security,
    performance: health.scores.performance,
    seo: health.scores.seo,
    accessibility: health.scores.accessibility,
    riskScore: risk.overallRiskScore,
    riskLevel: risk.overallRiskLevel,
    pagesCrawled,
    criticalFlows,
    generatedTestCases: testCaseEstimate,
    scoreBreakdown: [
      { category: 'Security', score: health.scores.security, weight: 22, status: statusFromScore(health.scores.security), details: `${base.security.detectedIssues.length} findings` },
      { category: 'Performance', score: health.scores.performance, weight: 20, status: statusFromScore(health.scores.performance), details: `${base.performance.slowResources.length} slow resources` },
      { category: 'SEO', score: health.scores.seo, weight: 18, status: statusFromScore(health.scores.seo), details: 'Search readiness' },
      { category: 'Accessibility', score: health.scores.accessibility, weight: 20, status: statusFromScore(health.scores.accessibility), details: `${base.accessibility.warningCount} warnings` },
      { category: 'Risk', score: 100 - risk.overallRiskScore, weight: 20, status: statusFromScore(100 - risk.overallRiskScore), details: `${risk.overallRiskLevel} risk` },
    ],
    readinessStatus: readinessFromScore(readinessScore),
    readinessScore,
    lastUpdated: new Date().toISOString(),
  };
}

function deriveAdvancedTestCases(
  data: WebsiteUnderstandingData,
  url: string,
  accessibility: AccessibilityAudit,
  security: SecurityAnalysis,
  performance: PerformanceMetrics,
): AdvancedTestCaseResult {
  const smart = countSmartElements(data);
  const pages = getPages(data);
  const testCases: AdvancedTestCase[] = [];
  const add = (category: TestCaseAdvancedCategory, title: string, priority: AdvancedTestCase['priority'], severity: AdvancedTestCase['severity'], steps: string[], expectedResult: string, tags: string[], automated = true, preconditions = [`${url} is reachable`]) => {
    testCases.push({
      id: nextAdvTcId(),
      title,
      priority,
      severity,
      category,
      preconditions,
      steps: steps.map((action, idx) => ({ stepNumber: idx + 1, action })),
      expectedResult,
      tags,
      automated,
    });
  };

  add('Functional', 'Validate primary page loads successfully', 'High', 'High', ['Open the analyzed URL', 'Wait for the main content to render', 'Verify no blocking error state is shown'], 'The page loads and primary content is visible.', ['smoke', 'functional']);
  add('UI', 'Verify responsive layout across enterprise breakpoints', 'Medium', 'Medium', ['Open desktop viewport', 'Open tablet viewport', 'Open mobile viewport', 'Compare header, navigation, content, and CTA layout'], 'No overlapping, clipped, or unusable UI is present.', ['ui', 'responsive']);
  add('Navigation', 'Validate top navigation and internal links', 'High', 'Medium', ['Collect visible navigation links', 'Click each high-priority link', 'Verify destination loads without client or server error'], 'Navigation links route to valid pages.', ['navigation', 'links']);
  add('Security', 'Validate security headers and HTTPS posture', security.score < 70 ? 'Critical' : 'High', security.score < 70 ? 'Critical' : 'High', ['Open the site over HTTPS', 'Inspect response headers', 'Verify CSP, HSTS, X-Frame-Options, and X-Content-Type-Options where applicable'], 'Security headers meet the configured enterprise baseline.', ['security', 'headers'], false);
  add('Accessibility', 'Validate labels, alt text, landmarks, and keyboard access', accessibility.score < 75 ? 'High' : 'Medium', accessibility.score < 75 ? 'High' : 'Medium', ['Run automated accessibility scan', 'Tab through interactive controls', 'Inspect images and form fields for accessible names'], 'No critical WCAG 2.2 AA violations remain.', ['accessibility', 'wcag']);
  add('Performance', 'Validate Core Web Vitals against thresholds', performance.score < 70 ? 'High' : 'Medium', performance.score < 70 ? 'High' : 'Medium', ['Run Lighthouse performance audit', 'Capture FCP, LCP, CLS, TBT, TTFB, and Speed Index', 'Compare metrics against enterprise thresholds'], 'Core Web Vitals satisfy the release threshold.', ['performance', 'lighthouse'], false);
  add('API', 'Validate backend/API availability for page-critical requests', 'Medium', 'High', ['Monitor network requests during page load', 'Identify API calls required for primary content', 'Verify successful status codes and valid response shapes'], 'Critical API calls complete successfully and render expected UI state.', ['api', 'network'], false);

  if (smart.authCount > 0) {
    add('Security', 'Validate authentication flow and sensitive form handling', 'Critical', 'Critical', ['Open login or sign-in entry point', 'Submit empty credentials', 'Submit invalid credentials', 'Inspect password fields and autocomplete behavior'], 'Authentication handles errors safely and does not expose sensitive data.', ['auth', 'security']);
  }
  if (smart.searchCount > 0) {
    add('Functional', 'Validate search experience', 'High', 'Medium', ['Enter a common keyword in search', 'Submit the search form', 'Verify results, empty state, and query persistence'], 'Search returns relevant results or a useful empty state.', ['search', 'functional']);
  }
  if (smart.cartCount > 0 || smart.paymentCount > 0) {
    add('Functional', 'Validate cart, checkout, and payment readiness', 'Critical', 'Critical', ['Add an item or begin checkout', 'Proceed through cart and billing steps', 'Verify validation, totals, and payment handoff'], 'Checkout-critical path is functional, secure, and recoverable.', ['commerce', 'checkout', 'payment']);
  }
  if (pages.length > 1) {
    add('Navigation', 'Validate sitemap-discovered page coverage', 'Medium', 'Medium', pages.slice(0, 5).map((page) => `Open ${page} and verify successful render`), 'Crawled pages load without severe functional or visual defects.', ['sitemap', 'coverage']);
  }

  const countBy = <T extends string>(values: T[]) => values.reduce<Record<string, number>>((acc, v) => {
    acc[v] = (acc[v] || 0) + 1;
    return acc;
  }, {});

  return {
    testCases,
    summary: {
      total: testCases.length,
      byPriority: countBy(testCases.map((tc) => tc.priority)),
      byCategory: countBy(testCases.map((tc) => tc.category)),
      bySeverity: countBy(testCases.map((tc) => tc.severity)),
    },
    generatedAt: new Date().toISOString(),
    sourceUrl: url,
  };
}

// ─────────────────────────────────────────────────────────────────────────
// LOCAL HELPERS
// ─────────────────────────────────────────────────────────────────────────

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(Number.isFinite(value) ? value : 0)));
}

function scoreFrom(value: any, scale: 1 | 100): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 100;
  return clamp(scale === 1 ? n * 100 : n);
}

function getPages(data: any): string[] {
  const candidates = data.pages || data.discovered_pages || data.site_discovery?.pages || data.crawled_pages || [];
  if (!Array.isArray(candidates)) return [];
  return candidates.map((p: any) => typeof p === 'string' ? p : p.url || p.href || p.path).filter(Boolean);
}

function collectRawText(data: any): string {
  const metadata = data.metadata || {};
  const elements = data.element_discovery || {};
  return [
    metadata.html,
    metadata.title,
    metadata.description,
    JSON.stringify(metadata.headers || {}),
    JSON.stringify(metadata.cookies || []),
    JSON.stringify(metadata.scripts || []),
    JSON.stringify(elements.links?.items || []),
    JSON.stringify(elements.forms?.items || []),
    JSON.stringify(elements.inputs?.items || []),
    getPages(data).join(' '),
  ].filter(Boolean).join(' ');
}

function uniqueStrings(values: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  values.forEach((value) => {
    const clean = String(value || '').trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    result.push(clean);
  });
  return result;
}

function findMatches(values: string[], pattern: RegExp): string[] {
  return uniqueStrings(values.filter((value) => pattern.test(value))).slice(0, 12);
}

function countPattern(values: string[], pattern: RegExp): number {
  return values.reduce((count, value) => count + (pattern.test(value) ? 1 : 0), 0);
}

function normalizeUrlForSitemap(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = '';
    parsed.search = '';
    const clean = parsed.toString().replace(/\/$/, '');
    return clean || parsed.origin;
  } catch {
    return url.split('#')[0].split('?')[0].replace(/\/$/, '');
  }
}

function categorizePage(url: string): SitemapCategorySummary['category'] {
  const lower = url.toLowerCase();
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/\/$/, '');
    if (!path || path === '/') return 'Homepage';
  } catch {
    if (lower === '/' || !lower.includes('/')) return 'Homepage';
  }
  if (/login|sign.?in|signup|register|forgot|reset-password|account/i.test(lower)) return 'Authentication Pages';
  if (/cart|basket|checkout|payment|billing|shipping|order|success|thank-you/i.test(lower)) return 'Checkout Pages';
  if (/product|item|sku|\/p\//i.test(lower)) return 'Product Pages';
  if (/category|collection|catalog|shop|products|department/i.test(lower)) return 'Category Pages';
  if (/blog|article|news|docs|resource|guide|about|contact|faq|support/i.test(lower)) return 'Content Pages';
  return 'Other Pages';
}

function buildSitemapHierarchy(pages: string[]): SitemapNodeSummary[] {
  const roots: SitemapNodeSummary[] = [];
  const byKey = new Map<string, SitemapNodeSummary>();

  pages.forEach((page) => {
    let pathParts: string[] = [];
    try {
      const parsed = new URL(page);
      pathParts = parsed.pathname.split('/').filter(Boolean);
    } catch {
      pathParts = page.split('/').filter(Boolean);
    }
    const depth = pathParts.length;
    const node: SitemapNodeSummary = {
      url: page,
      label: depth === 0 ? 'Homepage' : pathParts[pathParts.length - 1].replace(/[-_]/g, ' '),
      category: categorizePage(page),
      depth,
      children: [],
    };
    byKey.set(page, node);
  });

  const sorted = Array.from(byKey.values()).sort((a, b) => a.depth - b.depth || a.url.localeCompare(b.url));
  sorted.forEach((node) => {
    if (node.depth === 0) {
      roots.push(node);
      return;
    }
    const parent = sorted
      .filter((candidate) => candidate.depth === node.depth - 1 && node.url.startsWith(candidate.url) && candidate.url !== node.url)
      .sort((a, b) => b.url.length - a.url.length)[0];
    if (parent) parent.children.push(node);
    else roots.push(node);
  });

  return roots.slice(0, 80);
}

function severityWeight(severity: 'critical' | 'high' | 'medium' | 'low'): number {
  if (severity === 'critical') return 35;
  if (severity === 'high') return 25;
  if (severity === 'medium') return 14;
  return 6;
}

function riskLevelFrom(score: number): BusinessRiskAssessment['overallRiskLevel'] {
  if (score >= 75) return 'critical';
  if (score >= 55) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}

function statusFromScore(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Good';
  if (score >= 55) return 'Warning';
  return 'Critical';
}

function readinessFromScore(score: number): EnterpriseScorecard['readinessStatus'] {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Good';
  if (score >= 55) return 'Needs Improvement';
  return 'Critical';
}

function inferWebsiteType(url: string, smart: ReturnType<typeof countSmartElements>): string {
  if (smart.cartCount > 0 || smart.paymentCount > 0) return 'E-commerce';
  if (smart.authCount > 0) return 'Web Application';
  if (/blog|news|article/i.test(url)) return 'Content / Media';
  return 'Marketing / Business';
}

function topScoreNames(scores: HealthScores, highest: boolean): string[] {
  return Object.entries(scores)
    .sort((a, b) => highest ? b[1] - a[1] : a[1] - b[1])
    .slice(0, 2)
    .map(([name]) => name.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()));
}
