// ─── Issue Types ───────────────────────────────────────
export type IssueSeverity = "critical" | "high" | "medium" | "low";
export type IssueStatus = "open" | "in_progress" | "testing" | "resolved" | "closed";

export interface Issue {
  id: string;
  title: string;
  description: string;
  severity: IssueSeverity;
  status: IssueStatus;
  affectedUrl: string;
  projectName: string;
  createdAt: string;
  updatedAt: string;
  rootCause?: string;
  possibleImpact?: string;
  recommendedFix?: string;
  developerSuggestions?: string[];
  reproductionSteps?: string[];
  screenshots?: string[];
  logs?: string[];
  networkRequests?: string[];
}

export interface IssueMetrics {
  total: number;
  open: number;
  critical: number;
  resolved: number;
  reopened: number;
  trend: { date: string; count: number }[];
  avgResolutionTime: number;
  criticalBugRate: number;
}

// ─── Test Case Types ────────────────────────────────────
export type TestCategory = "functional" | "security" | "accessibility" | "performance" | "api" | "mobile" | "cross_browser" | "regression";
export type TestStatus = "passed" | "failed" | "blocked" | "not_run";
export type AutomationFramework = "playwright" | "cypress" | "selenium";

export interface TestCase {
  id: string;
  title: string;
  description: string;
  preconditions: string[];
  steps: string[];
  expectedResult: string;
  actualResult?: string;
  status: TestStatus;
  category: TestCategory;
  automated: boolean;
  automationFramework?: AutomationFramework;
  projectName: string;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface TestCaseMetrics {
  total: number;
  automated: number;
  manual: number;
  passed: number;
  failed: number;
  byCategory: Record<TestCategory, number>;
}

// ─── AI Insights Types ──────────────────────────────────
export interface AIInsightMetrics {
  riskScore: number;
  healthScore: number;
  securityScore: number;
  performanceScore: number;
  releaseReadiness: number;
}

export interface AIRecommendation {
  id: string;
  type: "risk" | "bug" | "performance" | "security" | "accessibility" | "regression";
  message: string;
  severity: "high" | "medium" | "low";
  projectName: string;
  createdAt: string;
}

export interface PredictiveAlert {
  area: string;
  risk: "high" | "medium" | "low";
  description: string;
  probability: number;
}

export interface TrendPoint {
  date: string;
  value: number;
}

export interface ProjectRisk {
  projectName: string;
  riskScore: number;
  topIssues: string[];
}

// ─── Release Types ──────────────────────────────────────
export type ReleaseDecision = "go" | "go_with_risk" | "no_go";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ReleaseChecklistItem {
  id: string;
  label: string;
  category: "functional" | "security" | "performance" | "accessibility" | "regression" | "api";
  status: "passed" | "failed" | "pending";
}

export interface Release {
  id: string;
  version: string;
  projectName: string;
  readinessScore: number;
  openCriticalBugs: number;
  securityStatus: "passed" | "failed" | "pending";
  performanceStatus: "passed" | "failed" | "pending";
  accessibilityStatus: "passed" | "failed" | "pending";
  checklist: ReleaseChecklistItem[];
  aiDecision: ReleaseDecision;
  qaStatus: ApprovalStatus;
  developerStatus: ApprovalStatus;
  passedTests: number;
  failedTests: number;
  criticalIssues: number;
  knownRisks: string[];
  securityRisk: "low" | "medium" | "high";
  performanceRisk: "low" | "medium" | "high";
  businessRisk: "low" | "medium" | "high";
  createdAt: string;
}
