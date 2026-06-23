/* eslint-disable @typescript-eslint/no-explicit-any */

// =========================================================================
// ENTERPRISE-GRADE WEBSITE ANALYSIS — EXTENDED TYPES
// =========================================================================

// ─────────────────────────────────────────────────────────────────────────
// 1. ACCESSIBILITY AUDIT
// ─────────────────────────────────────────────────────────────────────────

export interface AccessibilityAudit {
  score: number;
  scoreBreakdown: {
    altText: number;
    ariaLabels: number;
    formLabels: number;
    colorContrast: number;
    keyboardNav: number;
    headingStructure: number;
  };
  missingAltText: number;
  totalImages: number;
  altTextCompliance: string;
  missingAriaLabels: AccessibilityIssue[];
  missingFormLabels: AccessibilityIssue[];
  contrastIssues: ContrastIssue[];
  keyboardIssues: string[];
  headingIssues: string[];
  ariaLabelCompliance: string;
  formLabelCompliance: string;
  colorContrastCompliance: string;
  criticalViolations: number;
  seriousViolations: number;
  moderateViolations: number;
  minorViolations: number;
  wcagVersion: string;
  wcagLevel: string;
  timestamp: string;
  recommendations: string[];
  // Enhanced fields
  totalElements: number;
  passRate: number;
  warningCount: number;
  violationSummary: ViolationSummaryItem[];
  landmarkElements: LandmarkElement[];
  focusOrderIssues: string[];
  ariaAttributeIssues: string[];
}

export interface ViolationSummaryItem {
  type: string;
  count: number;
  severity: "critical" | "serious" | "moderate" | "minor";
  wcagCriterion: string;
}

export interface LandmarkElement {
  tag: string;
  role: string | null;
  label: string | null;
  valid: boolean;
}

export interface AccessibilityIssue {
  element: string;
  type: string;
  wcagCriterion: string;
  severity: "critical" | "serious" | "moderate" | "minor";
  suggestion: string;
}

export interface ContrastIssue {
  foreground: string;
  background: string;
  ratio: number;
  requiredRatio: number;
  passFail: "pass" | "fail";
  element: string;
}

// ─────────────────────────────────────────────────────────────────────────
// 2. SECURITY ANALYSIS
// ─────────────────────────────────────────────────────────────────────────

export interface SecurityAnalysis {
  score: number;
  scoreBreakdown: {
    https: number;
    ssl: number;
    hsts: number;
    csp: number;
    xFrameOptions: number;
    securityHeaders: number;
    cookieSecurity: number;
  };
  httpsDetected: boolean;
  httpsRedirect: boolean;
  sslValid: boolean;
  sslIssuer: string | null;
  sslExpiry: string | null;
  sslDaysRemaining: number | null;
  hstsEnabled: boolean;
  hstsMaxAge: number | null;
  cspEnabled: boolean;
  cspStrictness: "none" | "partial" | "strict";
  xFrameOptionsDetected: boolean;
  xFrameOptionsValue: string | null;
  securityHeaders: SecurityHeader[];
  cookieSecurity: CookieSecurity[];
  knownVulnerabilities: string[];
  securityRecommendations: string[];
  // Enhanced fields
  riskLevel: "low" | "medium" | "high" | "critical";
  detectedIssues: SecurityIssue[];
  loginPageDetected: boolean;
  sensitiveFormDetected: boolean;
  csrfIndicators: string[];
  xContentTypeOptionsDetected: boolean;
  xContentTypeOptionsValue: string | null;
  cookieCount: number;
  secureCookieCount: number;
  httpOnlyCookieCount: number;
}

export interface SecurityIssue {
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  recommendation: string;
}

export interface SecurityHeader {
  name: string;
  value: string;
  present: boolean;
  severity: "pass" | "warning" | "fail";
  description: string;
}

export interface CookieSecurity {
  name: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: string | null;
  severity: "pass" | "warning" | "fail";
}

// ─────────────────────────────────────────────────────────────────────────
// 3. PERFORMANCE METRICS
// ─────────────────────────────────────────────────────────────────────────

export interface PerformanceMetrics {
  score: number;
  scoreBreakdown: {
    loadTime: number;
    fcp: number;
    lcp: number;
    jsSize: number;
    cssSize: number;
    tbt: number;
    cls: number;
  };
  pageLoadTime: string;
  fcp: string;
  fcpRating: "good" | "needs-improvement" | "poor";
  lcp: string;
  lcpRating: "good" | "needs-improvement" | "poor";
  tbt: string;
  tbtRating: "good" | "needs-improvement" | "poor";
  cls: string;
  clsRating: "good" | "needs-improvement" | "poor";
  speedIndex: string;
  ttfb: string;
  totalJsSize: SizeInfo;
  totalCssSize: SizeInfo;
  totalImageSize: SizeInfo;
  totalFontSize: SizeInfo;
  totalRequests: number;
  jsRequests: number;
  cssRequests: number;
  imageRequests: number;
  resourceBreakdown: ResourceBreakdownItem[];
  opportunities: OptimizationOpportunity[];
  diagnostics: string[];
  // Enhanced fields
  heavyAssets: HeavyAsset[];
  largeImages: LargeImage[];
  slowResources: SlowResource[];
  optimizationSuggestions: string[];
  fcpValue: number;
  lcpValue: number;
  tbtValue: number;
  clsValue: number;
  siValue: number;
  ttfbValue: number;
  loadTimeValue: number;
}

export interface HeavyAsset {
  url: string;
  type: string;
  size: SizeInfo;
  transferSize: SizeInfo;
  category: "script" | "stylesheet" | "font" | "image" | "other";
}

export interface LargeImage {
  url: string;
  width: number;
  height: number;
  size: SizeInfo;
  recommendation: string;
}

export interface SlowResource {
  url: string;
  duration: string;
  type: string;
  impact: "high" | "medium" | "low";
}

export interface SizeInfo {
  raw: number;
  formatted: string;
  label: string;
}

export interface ResourceBreakdownItem {
  type: string;
  count: number;
  size: SizeInfo;
  percentage: number;
}

export interface OptimizationOpportunity {
  title: string;
  description: string;
  potentialSavings: string;
  impact: "high" | "medium" | "low";
}

// ─────────────────────────────────────────────────────────────────────────
// 4. TECHNOLOGY STACK DETECTION
// ─────────────────────────────────────────────────────────────────────────

export interface TechStackDetection {
  frameworks: DetectedTechnology[];
  libraries: DetectedTechnology[];
  cms: DetectedTechnology[];
  servers: DetectedTechnology[];
  analytics: DetectedTechnology[];
  payments: DetectedTechnology[];
  hosting: DetectedTechnology[];
  all: DetectedTechnology[];
  summary: string;
}

export interface DetectedTechnology {
  name: string;
  category: TechCategory;
  confidence: number;
  version: string | null;
  detected: boolean;
  evidence: string[];
  icon: string;
}

export type TechCategory =
  | "framework"
  | "library"
  | "cms"
  | "server"
  | "analytics"
  | "payment"
  | "hosting"
  | "css-framework"
  | "build-tool"
  | "database"
  | "cdn";

export interface TechnologySummary {
  frontendFrameworks: DetectedTechnology[];
  backendTechnologies: DetectedTechnology[];
  cmsPlatforms: DetectedTechnology[];
  analyticsTools: DetectedTechnology[];
}

// ─────────────────────────────────────────────────────────────────────────
// 5. BROKEN LINK ANALYSIS
// ─────────────────────────────────────────────────────────────────────────

export interface BrokenLinkAnalysis {
  totalLinks: number;
  validLinks: number;
  brokenLinks: number;
  redirectLinks: number;
  timeoutLinks: number;
  skippedLinks: number;
  brokenPercentage: number;
  redirectPercentage: number;
  healthScore: number;
  brokenLinkDetails: BrokenLinkDetail[];
  redirectLinkDetails: RedirectLinkDetail[];
  linkTypeBreakdown: LinkTypeBreakdown;
  recommendations: string[];
}

export interface BrokenLinkDetail {
  url: string;
  sourcePage: string;
  statusCode: number;
  linkText: string;
  elementType: "a" | "img" | "script" | "link" | "other";
}

export interface RedirectLinkDetail {
  url: string;
  sourcePage: string;
  redirectUrl: string;
  statusCode: number;
  redirectChain: string[];
}

export interface LinkTypeBreakdown {
  internal: number;
  external: number;
  anchor: number;
  mailto: number;
  tel: number;
  javascript: number;
}

// ─────────────────────────────────────────────────────────────────────────
// 6. FORM INTELLIGENCE
// ─────────────────────────────────────────────────────────────────────────

export interface FormIntelligence {
  totalForms: number;
  forms: AnalyzedForm[];
  formTypeDistribution: Record<string, number>;
  fieldTypeDistribution: Record<string, number>;
  validationAnalysis: ValidationAnalysis;
  securityAnalysis: FormSecurityAnalysis;
  usabilityScore: number;
  recommendations: string[];
  formRecommendations: FormRecommendation[];
}

export interface AnalyzedForm {
  name: string;
  action: string | null;
  method: "GET" | "POST" | null;
  formType: FormType;
  fieldCount: number;
  fields: FormField[];
  hasSubmit: boolean;
  hasValidation: boolean;
  hasCsrf: boolean;
  isSecure: boolean;
  usabilityScore: number;
}

export type FormType = "login" | "registration" | "contact" | "checkout" | "search" | "newsletter" | "lead-capture" | "feedback" | "unknown";

export interface FormRecommendation {
  formName: string;
  recommendation: string;
  priority: "critical" | "high" | "medium" | "low";
  testFocus: string;
}

export interface FormField {
  name: string;
  type: string;
  required: boolean;
  hasLabel: boolean;
  placeholder: string | null;
  maxLength: number | null;
  validationRules: string[];
}

export interface ValidationAnalysis {
  hasClientValidation: boolean;
  hasServerValidation: boolean;
  validationPatterns: string[];
  missingValidation: string[];
}

export interface FormSecurityAnalysis {
  httpsForm: boolean;
  csrfProtection: boolean;
  hasCaptcha: boolean;
  sensitiveFieldCount: number;
  passwordFieldPresent: boolean;
  creditCardFieldPresent: boolean;
  autocompleteDisabled: boolean;
}

// ─────────────────────────────────────────────────────────────────────────
// 7. SCREENSHOT INTELLIGENCE
// ─────────────────────────────────────────────────────────────────────────

export interface ScreenshotIntelligence {
  desktop: DeviceScreenshot | null;
  tablet: DeviceScreenshot | null;
  mobile: DeviceScreenshot | null;
  viewportComparison: ViewportComparison;
}

export interface DeviceScreenshot {
  url: string;
  device: "desktop" | "tablet" | "mobile";
  width: number;
  height: number;
  capturedAt: string;
  visualCompleteness: number;
}

export interface ViewportComparison {
  desktopScore: number;
  tabletScore: number;
  mobileScore: number;
  responsiveScore: number;
  issues: string[];
}

// ─────────────────────────────────────────────────────────────────────────
// 8. AI RECOMMENDATIONS ENGINE
// ─────────────────────────────────────────────────────────────────────────

export interface AIRecommendations {
  highPriority: Recommendation[];
  mediumPriority: Recommendation[];
  lowPriority: Recommendation[];
  all: Recommendation[];
  summary: string;
  totalIssues: number;
  estimatedEffort: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: RecommendationCategory;
  priority: "high" | "medium" | "low";
  impact: "critical" | "significant" | "moderate" | "minor";
  effort: "minutes" | "hours" | "days" | "weeks";
  estimatedTime: string;
  currentState: string;
  targetState: string;
  metrics: string[];
  tags: string[];
  automated: boolean;
}

export type RecommendationCategory =
  | "accessibility"
  | "security"
  | "performance"
  | "seo"
  | "ux"
  | "code-quality"
  | "infrastructure"
  | "authentication"
  | "payment"
  | "business"
  | "compliance";

// ─────────────────────────────────────────────────────────────────────────
// 9. WEBSITE HEALTH DASHBOARD
// ─────────────────────────────────────────────────────────────────────────

export interface WebsiteHealthDashboard {
  overallHealth: number;
  scores: HealthScores;
  scoresOverTime: ScoreHistory[] | null;
  statusSummary: StatusSummary;
  criticalAlerts: HealthAlert[];
  warnings: HealthAlert[];
  metricHighlights: MetricHighlight[];
  healthTrend: "improving" | "declining" | "stable" | "unknown";
  lastUpdated: string;
}

export interface HealthScores {
  seo: number;
  security: number;
  accessibility: number;
  performance: number;
  usability: number;
  bestPractices: number;
}

export interface ScoreHistory {
  date: string;
  seo: number;
  security: number;
  accessibility: number;
  performance: number;
}

export interface StatusSummary {
  status: "healthy" | "warning" | "critical";
  passedChecks: number;
  failedChecks: number;
  totalChecks: number;
  passRate: number;
}

export interface HealthAlert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  category: RecommendationCategory;
  affectedMetric: string;
  icon: string;
}

export interface MetricHighlight {
  label: string;
  value: string | number;
  change: "improved" | "declined" | "stable";
  changeValue: string;
  icon: string;
}

// ─────────────────────────────────────────────────────────────────────────
// 10. PDF EXPORT CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────

export interface PDFExportConfig {
  fileName: string;
  sections: PDFSection[];
  branding: PDFBranding;
  includeCharts: boolean;
  includeRawData: boolean;
  pageSize: "A4" | "Letter";
  orientation: "portrait" | "landscape";
}

export interface PDFSection {
  id: string;
  title: string;
  enabled: boolean;
  order: number;
}

export interface PDFBranding {
  companyName: string;
  logo: string | null;
  primaryColor: string;
  accentColor: string;
  includeFooter: boolean;
  footerText: string;
}

// ─────────────────────────────────────────────────────────────────────────
// 11. VISUAL REGRESSION PREPARATION
// ─────────────────────────────────────────────────────────────────────────

export interface VisualRegressionData {
  baselineScreenshots: BaselineScreenshot[];
  criticalRegions: CriticalUIRegion[];
  responsiveBreakpoints: ResponsiveBreakpoints;
  totalBaseline: number;
  totalCriticalRegions: number;
  recommendations: string[];
}

export interface BaselineScreenshot {
  url: string;
  page: string;
  device: string;
  capturedAt: string;
}

export interface CriticalUIRegion {
  label: string;
  selector: string;
  type: "cta" | "form" | "navigation" | "header" | "footer" | "payment" | "logo" | "content";
  priority: "critical" | "high" | "medium" | "low";
}

export interface ResponsiveBreakpoints {
  desktop: { width: number; height: number; label: string };
  tablet: { width: number; height: number; label: string };
  mobile: { width: number; height: number; label: string };
  mobileSmall: { width: number; height: number; label: string };
}

// ─────────────────────────────────────────────────────────────────────────
// 12. ENTERPRISE DASHBOARD STATE
// ─────────────────────────────────────────────────────────────────────────

export type EnterpriseTab =
  | "overview" | "accessibility" | "security" | "performance" | "tech-stack"
  | "broken-links" | "forms" | "screenshots" | "recommendations" | "health"
  | "visual-regression" | "charts" | "export" | "business-risk"
  | "executive-insights" | "scorecard" | "advanced-test-cases"
  | "auth-checkout" | "journeys-sitemap" | "business-analysis";

export interface EnterpriseDashboardState {
  activeTab: EnterpriseTab;
  expandedSections: Record<string, boolean>;
  isLoading: boolean;
  showRawData: boolean;
}

// ─────────────────────────────────────────────────────────────────────────
// 13. COMPLETE ENTERPRISE ANALYSIS RESULT
// ─────────────────────────────────────────────────────────────────────────

export interface EnterpriseAnalysis {
  url: string;
  analyzedAt: string;
  accessibility: AccessibilityAudit;
  security: SecurityAnalysis;
  performance: PerformanceMetrics;
  techStack: TechStackDetection;
  brokenLinks: BrokenLinkAnalysis;
  forms: FormIntelligence;
  screenshots: ScreenshotIntelligence;
  recommendations: AIRecommendations;
  health: WebsiteHealthDashboard;
  visualRegression: VisualRegressionData;
  orphanPages: string[];
  pdfConfig: PDFExportConfig;
  authentication: AuthenticationAnalysis;
  paymentCheckout: PaymentCheckoutAnalysis;
  smartJourneys: SmartJourneyAnalysis;
  sitemapAnalysis: AdvancedSitemapAnalysis;
  businessPurpose: BusinessPurposeAnalysis;
  // New enhanced fields
  businessRisk: BusinessRiskAssessment;
  executiveInsights: ExecutiveInsights;
  enterpriseScorecard: EnterpriseScorecard;
  advancedTestCases: AdvancedTestCaseResult;
}

// =========================================================================
// SECTION 14: AUTHENTICATION, CHECKOUT, JOURNEYS, SITEMAP, BUSINESS
// =========================================================================

export interface AuthenticationAnalysis {
  loginDetected: boolean;
  signupDetected: boolean;
  forgotPasswordDetected: boolean;
  socialProviders: string[];
  protectedRoutes: string[];
  sessionPatterns: string[];
  endpoints: string[];
  riskIndicators: AuthRiskIndicator[];
  riskScore: number;
  confidence: number;
}

export interface AuthRiskIndicator {
  label: string;
  severity: "critical" | "high" | "medium" | "low";
  evidence: string;
  recommendation: string;
}

export interface PaymentCheckoutAnalysis {
  cartDetected: boolean;
  checkoutDetected: boolean;
  paymentDetected: boolean;
  paymentMethods: PaymentMethodDetection[];
  funnel: FunnelStep[];
  conversionRisk: "low" | "medium" | "high" | "critical";
  recommendations: string[];
}

export interface PaymentMethodDetection {
  method: "UPI" | "Credit Card" | "Debit Card" | "Wallet" | "COD" | "PayPal" | "Stripe";
  detected: boolean;
  confidence: number;
  evidence: string[];
}

export interface FunnelStep {
  label: "Homepage" | "Product" | "Cart" | "Checkout" | "Payment" | "Success";
  detected: boolean;
  count: number;
  confidence: number;
}

export interface SmartJourneyAnalysis {
  journeys: SmartJourney[];
  totalJourneys: number;
  criticalJourneyCount: number;
}

export interface SmartJourney {
  name: string;
  steps: string[];
  importance: "critical" | "high" | "medium" | "low";
  businessImpact: string;
  confidence: number;
  evidence: string[];
}

export interface AdvancedSitemapAnalysis {
  totalPages: number;
  uniquePages: number;
  duplicatePagesRemoved: number;
  categories: SitemapCategorySummary[];
  hierarchy: SitemapNodeSummary[];
}

export interface SitemapCategorySummary {
  category: "Homepage" | "Product Pages" | "Category Pages" | "Authentication Pages" | "Checkout Pages" | "Content Pages" | "Other Pages";
  count: number;
  pages: string[];
}

export interface SitemapNodeSummary {
  url: string;
  label: string;
  category: SitemapCategorySummary["category"];
  depth: number;
  children: SitemapNodeSummary[];
}

export interface BusinessPurposeAnalysis {
  websiteType: string;
  primaryGoal: string;
  revenueModel: string;
  targetAudience: string;
  businessCategory: string;
  conversionObjective: string;
  confidenceScore: number;
  evidence: string[];
}

// =========================================================================
// NEW SECTION 15: BUSINESS RISK ASSESSMENT
// =========================================================================

export interface BusinessRiskAssessment {
  overallRiskScore: number;
  overallRiskLevel: "low" | "medium" | "high" | "critical";
  revenueRisk: RiskDimension;
  securityRisk: RiskDimension;
  seoRisk: RiskDimension;
  accessibilityRisk: RiskDimension;
  performanceRisk: RiskDimension;
  riskBreakdown: RiskFactor[];
  mitigationRecommendations: MitigationItem[];
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  topRisks: string[];
}

export interface RiskDimension {
  score: number;
  level: "low" | "medium" | "high" | "critical";
  description: string;
  factors: string[];
}

export interface RiskFactor {
  name: string;
  score: number;
  category: string;
  description: string;
  impact: "low" | "medium" | "high" | "critical";
  likelihood: "low" | "medium" | "high";
}

export interface MitigationItem {
  risk: string;
  action: string;
  priority: "high" | "medium" | "low";
  effort: string;
  impact: string;
}

// =========================================================================
// NEW SECTION 15: AI EXECUTIVE INSIGHTS
// =========================================================================

export interface ExecutiveInsights {
  executiveSummary: string;
  topRisks: InsightItem[];
  topOpportunities: InsightItem[];
  recommendedTestStrategy: string;
  recommendedAutomationCoverage: string;
  keyFindings: KeyFinding[];
  strategicRecommendations: StrategicRecommendation[];
  insightsGenerated: boolean;
}

export interface InsightItem {
  title: string;
  description: string;
  priority: "critical" | "high" | "medium" | "low";
  category: string;
  impact: string;
}

export interface KeyFinding {
  area: string;
  finding: string;
  severity: "positive" | "info" | "warning" | "critical";
}

export interface StrategicRecommendation {
  title: string;
  description: string;
  expectedImpact: string;
  timeline: string;
  effort: string;
}

// =========================================================================
// NEW SECTION 16: ENTERPRISE SCORECARD
// =========================================================================

export interface EnterpriseScorecard {
  websiteType: string;
  overallHealth: number;
  security: number;
  performance: number;
  seo: number;
  accessibility: number;
  riskScore: number;
  riskLevel: string;
  pagesCrawled: number;
  criticalFlows: number;
  generatedTestCases: number;
  scoreBreakdown: ScoreBreakdownItem[];
  readinessStatus: "Excellent" | "Good" | "Needs Improvement" | "Critical";
  readinessScore: number;
  lastUpdated: string;
}

export interface ScoreBreakdownItem {
  category: string;
  score: number;
  weight: number;
  status: string;
  details: string;
}

// =========================================================================
// NEW SECTION 17: ADVANCED TEST CASE GENERATION
// =========================================================================

export type TestCaseAdvancedCategory = "Functional" | "UI" | "Navigation" | "Security" | "Accessibility" | "Performance" | "API";

export interface AdvancedTestCaseResult {
  testCases: AdvancedTestCase[];
  summary: AdvancedTestCaseSummary;
  generatedAt: string;
  sourceUrl: string;
}

export interface AdvancedTestCase {
  id: string;
  title: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  severity: "Critical" | "High" | "Medium" | "Low";
  category: TestCaseAdvancedCategory;
  preconditions: string[];
  steps: AdvancedTestCaseStep[];
  expectedResult: string;
  tags: string[];
  automated: boolean;
}

export interface AdvancedTestCaseStep {
  stepNumber: number;
  action: string;
  selector?: string;
  data?: string;
  expected?: string;
}

export interface AdvancedTestCaseSummary {
  total: number;
  byPriority: Record<string, number>;
  byCategory: Record<string, number>;
  bySeverity: Record<string, number>;
}

// =========================================================================
// NEW SECTION 18: EXPORT FORMATS
// =========================================================================

export type ExportFormat = "pdf" | "csv" | "xlsx" | "json";

export interface ExportOptions {
  format: ExportFormat;
  sections: string[];
  includeCharts: boolean;
  includeRawData: boolean;
  branding: {
    companyName: string;
    primaryColor: string;
    accentColor: string;
  };
}
