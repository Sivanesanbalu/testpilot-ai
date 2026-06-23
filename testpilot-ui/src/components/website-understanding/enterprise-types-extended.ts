/* eslint-disable @typescript-eslint/no-explicit-any */

// =========================================================================
// EXTENDED ENTERPRISE TYPES — NEW MODULES FOR ENTERPRISE AI QA PLATFORM
// =========================================================================

import type {
  EnterpriseTab,
  RiskDimension,
  HealthScores,
  AccessibilityAudit,
  SecurityAnalysis,
  PerformanceMetrics,
  BusinessRiskAssessment,
  ExecutiveInsights,
  EnterpriseScorecard,
  AuthenticationAnalysis,
  PaymentCheckoutAnalysis,
  SmartJourneyAnalysis,
  AdvancedSitemapAnalysis,
  BusinessPurposeAnalysis,
} from './enterprise-types';

// ─────────────────────────────────────────────────────────────────────────
// 1. BusinessUnderstandingPanel — Website Business Context
// ─────────────────────────────────────────────────────────────────────────

export interface BusinessUnderstanding {
  websiteType: string;
  websiteTypeConfidence: number;
  businessObjective: string;
  businessObjectiveConfidence: number;
  revenueModel: string;
  revenueModelConfidence: number;
  targetAudience: string;
  userPersonas: UserPersona[];
  coreBusinessWorkflows: BusinessWorkflow[];
  criticalBusinessAssets: BusinessAsset[];
  businessDependencyGraph: BusinessDependency[];
  businessCategory: string;
  conversionObjective: string;
  evidence: string[];
  analysisTimestamp: string;
}

export interface UserPersona {
  name: string;
  description: string;
  goals: string[];
  painPoints: string[];
  technicalLevel: "low" | "medium" | "high";
  frequency: "daily" | "weekly" | "monthly" | "occasional";
  devicePreference: "desktop" | "mobile" | "both";
}

export interface BusinessWorkflow {
  name: string;
  description: string;
  steps: string[];
  criticality: "critical" | "high" | "medium" | "low";
  frequency: "always" | "frequently" | "occasionally" | "rarely";
  estimatedUsers: string;
  failureImpact: string;
  dependsOn: string[];
}

export interface BusinessAsset {
  name: string;
  type: "content" | "functionality" | "data" | "infrastructure" | "brand";
  value: "critical" | "high" | "medium" | "low";
  description: string;
  riskExposure: "high" | "medium" | "low";
}

export interface BusinessDependency {
  source: string;
  target: string;
  type: "hard" | "soft" | "informational";
  description: string;
}

// ─────────────────────────────────────────────────────────────────────────
// 2. UserJourneyPanel — Detailed Journey Analysis
// ─────────────────────────────────────────────────────────────────────────

export interface UserJourneyData {
  journeys: AnalyzedJourney[];
  totalJourneys: number;
  criticalJourneyCount: number;
  journeyCoverage: number;
  averageSteps: number;
  longestJourney: string;
  conversionPaths: ConversionPath[];
  riskByJourney: JourneyRisk[];
  recommendations: string[];
}

export interface AnalyzedJourney {
  name: string;
  importance: "critical" | "high" | "medium" | "low";
  steps: JourneyStepDetail[];
  totalSteps: number;
  riskScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  coverage: "full" | "partial" | "none";
  businessImpact: string;
  confidence: number;
  evidence: string[];
  detectedPages: string[];
}

export interface JourneyStepDetail {
  label: string;
  url: string;
  stepType: "landing" | "navigation" | "interaction" | "form" | "transaction" | "exit";
  required: boolean;
  validationPoints: string[];
  riskFactors: string[];
  estimatedTime: string;
}

export interface ConversionPath {
  name: string;
  steps: string[];
  conversionRate: number;
  dropOffPoints: string[];
  potentialRevenue: string;
}

export interface JourneyRisk {
  journeyName: string;
  riskScore: number;
  riskFactors: string[];
  impact: "low" | "medium" | "high" | "critical";
}

// ─────────────────────────────────────────────────────────────────────────
// 3. VisualSitemapPanel — Interactive Sitemap Tree
// ─────────────────────────────────────────────────────────────────────────

export interface VisualSitemapData {
  rootNode: SitemapTreeNode;
  totalPages: number;
  maxDepth: number;
  routeGroups: RouteGroup[];
  navigationComplexity: NavigationComplexity;
  pageRelationshipGraph: PageRelation[];
  orphanPages: string[];
  canonicalIssues: string[];
}

export interface SitemapTreeNode {
  id: string;
  label: string;
  url: string;
  depth: number;
  status: "success" | "error" | "redirect" | "orphan" | "unknown";
  role: string;
  children: SitemapTreeNode[];
  metadata: {
    title: string;
    contentType: string;
    hasForms: boolean;
    hasAuth: boolean;
    hasSearch: boolean;
    hasPayment: boolean;
  };
}

export interface RouteGroup {
  name: string;
  pattern: string;
  pages: SitemapTreeNode[];
  count: number;
}

export interface NavigationComplexity {
  averageDepth: number;
  maxDepth: number;
  totalBranches: number;
  complexityScore: number;
  complexityLevel: "low" | "medium" | "high" | "very-high";
  recommendations: string[];
}

export interface PageRelation {
  source: string;
  target: string;
  relation: "parent" | "child" | "sibling" | "cross-link";
  weight: number;
}

// ─────────────────────────────────────────────────────────────────────────
// 4. CoverageAnalyticsPanel — Deep Coverage Analysis
// ─────────────────────────────────────────────────────────────────────────

export interface CoverageAnalyticsData {
  crawlCoverage: CrawlCoverage;
  pageCoverage: PageCoverageStats;
  failedPages: FailedPageDetail[];
  discoveryQuality: DiscoveryQuality;
  coverageHeatmap: CoverageHeatmapCell[];
  coverageScore: number;
  coverageLevel: "excellent" | "good" | "fair" | "poor" | "critical";
  recommendations: string[];
}

export interface CrawlCoverage {
  totalDiscovered: number;
  totalCrawled: number;
  totalSucceeded: number;
  totalFailed: number;
  coveragePercentage: number;
  pagesPerDepth: Record<string, number>;
  deepestCrawl: number;
  crawlDuration: string;
}

export interface PageCoverageStats {
  analyzed: number;
  withMetadata: number;
  withForms: number;
  withInteractive: number;
  withErrors: number;
  withRedirects: number;
  withCanonical: number;
  withSecureConnection: number;
}

export interface FailedPageDetail {
  url: string;
  error: string;
  errorType: "timeout" | "http-error" | "ssl-error" | "network-error" | "blocked" | "parse-error";
  depth: number;
  retryCount: number;
  timestamp: string;
}

export interface DiscoveryQuality {
  elementsPerPage: number;
  uniqueElements: number;
  duplicateElements: number;
  discoveryScore: number;
  missedPatterns: string[];
}

export interface CoverageHeatmapCell {
  depth: number;
  branch: string;
  coverage: number;
  pagesFound: number;
  pagesExpected: number;
}

// ─────────────────────────────────────────────────────────────────────────
// 5. ReleaseReadinessPanel — Multi-Dimensional Readiness
// ─────────────────────────────────────────────────────────────────────────

export interface ReleaseReadinessData {
  overallReadinessScore: number;
  overallReadinessLevel: "critical" | "needs-improvement" | "good" | "excellent";
  securityReadiness: ReadinessDimension;
  performanceReadiness: ReadinessDimension;
  accessibilityReadiness: ReadinessDimension;
  seoReadiness: ReadinessDimension;
  testCoverageReadiness: ReadinessDimension;
  productionReadinessScore: number;
  gatingCriteria: ReadinessGate[];
  blockingItems: ReadinessBlocker[];
  recommendations: string[];
  lastUpdated: string;
}

export interface ReadinessDimension {
  score: number;
  level: "critical" | "needs-improvement" | "good" | "excellent";
  status: "pass" | "warn" | "fail";
  checks: ReadinessCheck[];
  summary: string;
}

export interface ReadinessCheck {
  name: string;
  status: "pass" | "warn" | "fail";
  weight: number;
  description: string;
  recommendation: string;
}

export interface ReadinessGate {
  name: string;
  status: "pass" | "warn" | "fail";
  required: boolean;
  description: string;
}

export interface ReadinessBlocker {
  item: string;
  severity: "critical" | "high" | "medium";
  dimension: string;
  description: string;
  action: string;
}

// ─────────────────────────────────────────────────────────────────────────
// 6. BusinessImpactPanel — Impact Analysis
// ─────────────────────────────────────────────────────────────────────────

export interface BusinessImpactData {
  criticalBusinessFlows: BusinessFlowImpact[];
  totalRevenueImpact: RevenueImpact;
  userImpact: UserImpactSummary;
  operationalImpact: OperationalImpact;
  riskPriorityMatrix: RiskPriorityItem[];
  seoImpact: SEOImpactSummary;
  brandImpact: BrandImpactSummary;
  overallBusinessRiskScore: number;
  recommendations: string[];
}

export interface BusinessFlowImpact {
  flowName: string;
  revenueImpact: string;
  userImpact: "critical" | "high" | "medium" | "low";
  operationalImpact: "critical" | "high" | "medium" | "low";
  riskScore: number;
  detected: boolean;
  description: string;
}

export interface RevenueImpact {
  estimatedDailyRevenue: string;
  riskPerHour: string;
  riskPerDay: string;
  topRevenueFlows: string[];
  currency: string;
}

export interface UserImpactSummary {
  totalEstimatedUsers: string;
  affectedUsersPerFlow: Record<string, string>;
  criticalUserBase: string;
  userSatisfactionRisk: "low" | "medium" | "high";
}

export interface OperationalImpact {
  supportTicketRisk: string;
  escalationRisk: string;
  manualWorkaroundAvailable: boolean;
  operationalDelay: string;
}

export interface RiskPriorityItem {
  flow: string;
  riskScore: number;
  likelihood: "low" | "medium" | "high";
  impact: "low" | "medium" | "high" | "critical";
  priority: "low" | "medium" | "high" | "critical";
}

export interface SEOImpactSummary {
  trafficRisk: string;
  rankingRisk: string;
  estimatedTrafficLoss: string;
}

export interface BrandImpactSummary {
  reputationRisk: "low" | "medium" | "high";
  customerTrustImpact: string;
  competitiveDisadvantage: string;
}

// ─────────────────────────────────────────────────────────────────────────
// 7. AutonomousAgentPanel — AI Agent Reasoning Display
// ─────────────────────────────────────────────────────────────────────────

export interface AutonomousAgentData {
  agentReasoning: AgentReasoningStep[];
  thoughtProcess: string[];
  detectedWebsiteType: string;
  detectedCriticalFlows: string[];
  riskExplanation: string;
  testGenerationStrategy: TestGenerationStrategy;
  recommendedExecutionPlan: ExecutionPlanItem[];
  agentConfidence: number;
  analysisTimestamp: string;
  summary: string;
}

export interface AgentReasoningStep {
  stepNumber: number;
  phase: "observation" | "analysis" | "reasoning" | "conclusion" | "recommendation";
  input: string;
  output: string;
  confidence: number;
  duration: string;
}

export interface TestGenerationStrategy {
  approach: string;
  priorityFlows: string[];
  testTypes: string[];
  estimatedCount: number;
  automationTarget: string;
  coverageGoal: string;
}

export interface ExecutionPlanItem {
  order: number;
  action: string;
  type: "test" | "audit" | "analysis" | "validation";
  target: string;
  priority: "critical" | "high" | "medium" | "low";
  estimatedDuration: string;
  dependsOn: string[];
  rationale: string;
}

// ─────────────────────────────────────────────────────────────────────────
// 8. FlowIntelligencePanel — Deep Flow Analysis
// ─────────────────────────────────────────────────────────────────────────

export interface FlowIntelligenceData {
  checkoutFlow: CheckoutFlowAnalysis;
  authFlow: AuthFlowAnalysis;
  searchFlow: SearchFlowAnalysis;
  registrationFlow: RegistrationFlowAnalysis;
  paymentFlow: PaymentFlowDetailed;
  flowRiskScores: Record<string, FlowRiskScore>;
  overallFlowHealth: number;
  recommendations: string[];
}

export interface CheckoutFlowAnalysis {
  detected: boolean;
  steps: FlowStepAnalysis[];
  totalSteps: number;
  dropOffRisk: "low" | "medium" | "high" | "critical";
  cartAbandonmentRisk: "low" | "medium" | "high";
  estimatedConversionRate: string;
  recommendations: string[];
}

export interface AuthFlowAnalysis {
  detected: boolean;
  methods: string[];
  steps: FlowStepAnalysis[];
  securityScore: number;
  mfaDetected: boolean;
  socialLoginDetected: boolean;
  passwordPolicyDetected: boolean;
  sessionHandling: "secure" | "moderate" | "insecure";
  recommendations: string[];
}

export interface SearchFlowAnalysis {
  detected: boolean;
  inputTypes: string[];
  resultTypes: string[];
  facetsDetected: boolean;
  autocompleteDetected: boolean;
  filtersDetected: boolean;
  emptyStateHandling: "good" | "poor" | "unknown";
  recommendations: string[];
}

export interface RegistrationFlowAnalysis {
  detected: boolean;
  steps: FlowStepAnalysis[];
  fieldCount: number;
  socialSignupDetected: boolean;
  emailVerification: "detected" | "not-detected" | "unknown";
  passwordRequirements: string[];
  recommendations: string[];
}

export interface PaymentFlowDetailed {
  detected: boolean;
  paymentMethods: string[];
  steps: FlowStepAnalysis[];
  encryptionDetected: boolean;
  pciComplianceIndicators: string[];
  tokenizationDetected: boolean;
  recommendations: string[];
}

export interface FlowStepAnalysis {
  label: string;
  detected: boolean;
  confidence: number;
  riskFactors: string[];
  validationPoints: string[];
  evidence: string[];
}

export interface FlowRiskScore {
  overall: number;
  security: number;
  usability: number;
  reliability: number;
  level: "low" | "medium" | "high" | "critical";
}

// ─────────────────────────────────────────────────────────────────────────
// 9. Enterprise Scorecard & Executive Dashboard (Extended)
// ─────────────────────────────────────────────────────────────────────────

export interface ExecutiveDashboardData {
  ceoSummary: ExecutiveSectionSummary;
  qaSummary: ExecutiveSectionSummary;
  engineeringSummary: ExecutiveSectionSummary;
  riskSummary: ExecutiveSectionSummary;
  actionRecommendations: ActionRecommendation[];
  overallGrade: string;
  confidenceScore: number;
  generatedAt: string;
}

export interface ExecutiveSectionSummary {
  title: string;
  summary: string;
  keyMetrics: KeyMetric[];
  score: number;
  status: "positive" | "neutral" | "negative";
  highlights: string[];
  concerns: string[];
}

export interface KeyMetric {
  label: string;
  value: string | number;
  trend: "up" | "down" | "stable";
  goal: string;
}

export interface ActionRecommendation {
  priority: "critical" | "high" | "medium" | "low";
  action: string;
  owner: string;
  timeline: string;
  expectedImpact: string;
}

// =========================================================================
// COMPLETE ENTERPRISE ANALYSIS (Extended)
// =========================================================================

export interface EnterpriseAnalysisExtended {
  // All base fields...
  url: string;
  analyzedAt: string;
  accessibility: AccessibilityAudit;
  security: SecurityAnalysis;
  performance: PerformanceMetrics;
  techStack: any;
  brokenLinks: any;
  forms: any;
  screenshots: any;
  recommendations: any;
  health: { overallHealth: number; scores: HealthScores; [key: string]: any };
  visualRegression: any;
  orphanPages: string[];
  pdfConfig: any;
  authentication: AuthenticationAnalysis;
  paymentCheckout: PaymentCheckoutAnalysis;
  smartJourneys: SmartJourneyAnalysis;
  sitemapAnalysis: AdvancedSitemapAnalysis;
  businessPurpose: BusinessPurposeAnalysis;
  businessRisk: BusinessRiskAssessment;
  executiveInsights: ExecutiveInsights;
  enterpriseScorecard: EnterpriseScorecard;
  advancedTestCases: any;

  // NEW FIELDS
  businessUnderstanding: BusinessUnderstanding;
  userJourney: UserJourneyData;
  visualSitemap: VisualSitemapData;
  coverageAnalytics: CoverageAnalyticsData;
  releaseReadiness: ReleaseReadinessData;
  businessImpact: BusinessImpactData;
  autonomousAgent: AutonomousAgentData;
  flowIntelligence: FlowIntelligenceData;
  executiveDashboard: ExecutiveDashboardData;

  // Auto-generated tabs flag
  tabsExtended: boolean;
}

export type ExtendedEnterpriseTab =
  | EnterpriseTab
  | "business-understanding"
  | "user-journeys"
  | "visual-sitemap"
  | "coverage-analytics"
  | "release-readiness"
  | "business-impact"
  | "autonomous-agent"
  | "flow-intelligence"
  | "executive-dashboard";
