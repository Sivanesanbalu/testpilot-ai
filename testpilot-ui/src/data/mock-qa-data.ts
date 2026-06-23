import type {
  Issue, IssueMetrics, TestCase, TestCaseMetrics,
  AIInsightMetrics, AIRecommendation, PredictiveAlert,
  ProjectRisk, TrendPoint, Release, ReleaseChecklistItem,
} from "@/types/qa-platform";

// ─── Mock Issues ────────────────────────────────────────
export const MOCK_ISSUES: Issue[] = [
  {
    id: "BUG-001", title: "Login page returns 500 on invalid credentials",
    description: "When entering invalid credentials on the login page, the server returns a 500 Internal Server Error instead of a proper 401 Unauthorized response.",
    severity: "critical", status: "open", affectedUrl: "https://app.example.com/login",
    projectName: "E-Commerce Platform", createdAt: "2026-06-10T08:30:00Z", updatedAt: "2026-06-14T06:00:00Z",
    rootCause: "Unhandled exception in authentication service when user lookup fails",
    possibleImpact: "Poor UX, potential account lockout issues, no error feedback to users",
    recommendedFix: "Wrap user lookup in try-catch, return 401 for invalid credentials, log the error server-side",
    developerSuggestions: ["Add proper error boundary", "Implement graceful error handling middleware"],
    reproductionSteps: ["Navigate to /login", "Enter invalid email/password", "Click Sign In", "Observe 500 error"],
    networkRequests: ["POST /api/auth/login -> 500"],
  },
  {
    id: "BUG-002", title: "Checkout page price calculation off by 32%",
    description: "Total price on checkout page shows 32% higher than actual sum of items due to incorrect tax multiplier.",
    severity: "critical", status: "in_progress", affectedUrl: "https://app.example.com/checkout",
    projectName: "E-Commerce Platform", createdAt: "2026-06-08T10:00:00Z", updatedAt: "2026-06-13T14:00:00Z",
    rootCause: "Tax calculation uses 1.32 multiplier instead of correct 0.18 tax rate logic",
    possibleImpact: "Customers overcharged, potential chargebacks, legal implications",
    recommendedFix: "Replace hardcoded tax multiplier with dynamic tax rate from backend configuration",
  },
  {
    id: "BUG-003", title: "Dashboard charts not rendering in Safari",
    description: "Charts on main dashboard showing blank white space in Safari 16.x. Works fine in Chrome/Firefox.",
    severity: "high", status: "open", affectedUrl: "https://app.example.com/dashboard",
    projectName: "Analytics Dashboard", createdAt: "2026-06-09T09:00:00Z", updatedAt: "2026-06-12T11:00:00Z",
    rootCause: "Safari does not support CanvasRenderingContext2D.filter on certain chart library version",
    possibleImpact: "Safari users cannot see analytics data - ~15% of user base",
    recommendedFix: "Upgrade chart library to v4.2+ or implement polyfill for Safari canvas filters",
  },
  {
    id: "BUG-004", title: "Password reset email not sending",
    description: "Users reporting they don't receive password reset emails. SMTP server shows no errors.",
    severity: "high", status: "testing", affectedUrl: "https://app.example.com/forgot-password",
    projectName: "E-Commerce Platform", createdAt: "2026-06-07T15:00:00Z", updatedAt: "2026-06-11T10:00:00Z",
    rootCause: "Email service rate limiting - requests >5/sec are silently dropped by SendGrid",
    possibleImpact: "Users locked out of accounts, support tickets increasing",
    recommendedFix: "Implement queue-based email sending with retry logic and rate limiting",
  },
  {
    id: "BUG-005", title: "Mobile menu overlaps content on iOS",
    description: "Hamburger menu drawer overlaps main content instead of pushing it on iOS Safari.",
    severity: "medium", status: "open", affectedUrl: "https://app.example.com/",
    projectName: "Analytics Dashboard", createdAt: "2026-06-06T12:00:00Z", updatedAt: "2026-06-10T08:00:00Z",
    rootCause: "CSS position:fixed with wrong z-index stacking context on mobile viewport",
    recommendedFix: "Use position:absolute with proper transform translation instead of fixed positioning",
  },
  {
    id: "BUG-006", title: "Search results slow (>8s) for large datasets",
    description: "Search queries on datasets >100k records take 8-12 seconds to return results.",
    severity: "medium", status: "resolved", affectedUrl: "https://app.example.com/search",
    projectName: "Analytics Dashboard", createdAt: "2026-06-01T08:00:00Z", updatedAt: "2026-06-09T16:00:00Z",
    rootCause: "Missing database index on searchable columns, full table scan on every query",
    recommendedFix: "Add composite indexes on (name, status, created_at) and implement Redis caching",
  },
  {
    id: "BUG-007", title: "API rate limiter not applied to admin endpoints",
    description: "Admin endpoints bypass rate limiting, potential for abuse.",
    severity: "critical", status: "open", affectedUrl: "https://api.example.com/admin/*",
    projectName: "E-Commerce Platform", createdAt: "2026-06-05T11:00:00Z", updatedAt: "2026-06-08T09:00:00Z",
    rootCause: "Rate limiter middleware configured before admin route group, admin paths excluded from middleware",
    recommendedFix: "Move rate limiter to apply globally, add admin-specific higher limits instead of exclusion",
    developerSuggestions: ["Use separate rate limit config for admin routes", "Add monitoring alerts for admin endpoint abuse"],
  },
  {
    id: "BUG-008", title: "Accessibility: Color contrast ratio below WCAG AA",
    description: "Several text elements have contrast ratios below 4.5:1 minimum for normal text per WCAG AA.",
    severity: "medium", status: "resolved", affectedUrl: "https://app.example.com/",
    projectName: "Analytics Dashboard", createdAt: "2026-05-28T09:00:00Z", updatedAt: "2026-06-07T12:00:00Z",
    rootCause: "Design tokens use #888 on #111 backgrounds which yields 3.8:1 contrast ratio",
    recommendedFix: "Update design tokens: change text color to #ccc for dark backgrounds",
  },
  {
    id: "BUG-009", title: "Webhook delivery failing intermittently",
    description: "~5% of webhook deliveries fail with 503 errors from receiving end.",
    severity: "high", status: "open", affectedUrl: "https://api.example.com/webhooks",
    projectName: "Integration Service", createdAt: "2026-06-03T14:00:00Z", updatedAt: "2026-06-06T10:00:00Z",
    rootCause: "No retry mechanism for transient failures, single-attempt delivery",
    recommendedFix: "Implement exponential backoff retry (3 attempts) with dead letter queue for permanent failures",
  },
  {
    id: "BUG-010", title: "Session timeout not showing warning message",
    description: "Users get logged out without any warning. Session expires silently with no UI feedback.",
    severity: "low", status: "open", affectedUrl: "https://app.example.com/",
    projectName: "E-Commerce Platform", createdAt: "2026-06-02T08:00:00Z", updatedAt: "2026-06-05T09:00:00Z",
    rootCause: "Session timeout modal component fails to render due to missing state check",
    recommendedFix: "Add beforeunload event listener and session expiry countdown modal",
  },
];

// ─── Mock Issue Metrics ─────────────────────────────────
export const MOCK_ISSUE_METRICS: IssueMetrics = {
  total: 47,
  open: 18,
  critical: 5,
  resolved: 22,
  reopened: 2,
  avgResolutionTime: 3.4,
  criticalBugRate: 10.6,
  trend: [
    { date: "2026-06-01", count: 32 }, { date: "2026-06-02", count: 34 },
    { date: "2026-06-03", count: 31 }, { date: "2026-06-04", count: 35 },
    { date: "2026-06-05", count: 38 }, { date: "2026-06-06", count: 36 },
    { date: "2026-06-07", count: 40 }, { date: "2026-06-08", count: 42 },
    { date: "2026-06-09", count: 44 }, { date: "2026-06-10", count: 43 },
    { date: "2026-06-11", count: 45 }, { date: "2026-06-12", count: 47 },
    { date: "2026-06-13", count: 46 }, { date: "2026-06-14", count: 47 },
  ],
};

// ─── Mock Test Cases ────────────────────────────────────
export const MOCK_TEST_CASES: TestCase[] = [
  { id: "TC-001", title: "Login with valid credentials", description: "Verify user can login with valid email and password", preconditions: ["User account exists", "Browser is on login page"], steps: ["Enter valid email", "Enter valid password", "Click Sign In"], expectedResult: "User is redirected to dashboard", actualResult: "Successfully redirected to dashboard", status: "passed", category: "functional", automated: true, automationFramework: "playwright", projectName: "E-Commerce Platform", createdAt: "2026-05-01T08:00:00Z", updatedAt: "2026-06-10T10:00:00Z", version: 2 },
  { id: "TC-002", title: "Login with invalid credentials", description: "Verify error message on invalid login", preconditions: ["Browser is on login page"], steps: ["Enter invalid email", "Enter invalid password", "Click Sign In"], expectedResult: "Error message displayed: Invalid credentials", actualResult: "Shows 500 error instead of proper message", status: "failed", category: "functional", automated: true, automationFramework: "playwright", projectName: "E-Commerce Platform", createdAt: "2026-05-01T08:00:00Z", updatedAt: "2026-06-12T10:00:00Z", version: 1 },
  { id: "TC-003", title: "Search product by name", description: "Verify search returns relevant products", preconditions: ["Products exist in database"], steps: ["Enter product name in search bar", "Press Enter"], expectedResult: "Matching products displayed in results", status: "passed", category: "functional", automated: true, automationFramework: "playwright", projectName: "E-Commerce Platform", createdAt: "2026-05-02T09:00:00Z", updatedAt: "2026-06-11T11:00:00Z", version: 1 },
  { id: "TC-004", title: "SQL Injection prevention on login", description: "Verify SQL injection attacks are blocked", preconditions: ["Browser on login page"], steps: ["Enter ' OR 1=1 -- in email field", "Enter any password", "Click Sign In"], expectedResult: "Login rejected, no data leak", status: "passed", category: "security", automated: true, automationFramework: "selenium", projectName: "E-Commerce Platform", createdAt: "2026-05-03T10:00:00Z", updatedAt: "2026-06-09T12:00:00Z", version: 1 },
  { id: "TC-005", title: "XSS prevention in comment fields", description: "Verify XSS scripts are sanitized", preconditions: ["User is logged in"], steps: ["Navigate to product page", "Enter <script>alert('xss')</script> in comment", "Submit comment"], expectedResult: "Script tag is stripped/sanitized, comment displays safely", status: "passed", category: "security", automated: false, projectName: "E-Commerce Platform", createdAt: "2026-05-04T11:00:00Z", updatedAt: "2026-06-08T13:00:00Z", version: 2 },
  { id: "TC-006", title: "Page load time under 3 seconds", description: "Verify main pages load within performance budget", preconditions: ["Clear browser cache"], steps: ["Navigate to homepage", "Measure load time via Performance API"], expectedResult: "Load time < 3000ms", actualResult: "Load time: 2.4s", status: "passed", category: "performance", automated: true, automationFramework: "cypress", projectName: "Analytics Dashboard", createdAt: "2026-05-05T12:00:00Z", updatedAt: "2026-06-07T14:00:00Z", version: 1 },
  { id: "TC-007", title: "Screen reader announces navigation correctly", description: "Verify ARIA labels on main navigation", preconditions: ["Screen reader enabled"], steps: ["Navigate to homepage", "Tab through navigation items"], expectedResult: "Each nav item announces correctly with ARIA labels", status: "failed", category: "accessibility", automated: false, projectName: "Analytics Dashboard", createdAt: "2026-05-06T13:00:00Z", updatedAt: "2026-06-06T15:00:00Z", version: 1 },
  { id: "TC-008", title: "Responsive layout on mobile 375px", description: "Verify layout renders correctly on mobile viewport", preconditions: ["Viewport set to 375x812"], steps: ["Navigate to homepage", "Check all sections visible"], expectedResult: "All content visible, no horizontal scroll, text not cut off", status: "passed", category: "mobile", automated: true, automationFramework: "playwright", projectName: "Analytics Dashboard", createdAt: "2026-05-07T14:00:00Z", updatedAt: "2026-06-05T16:00:00Z", version: 2 },
  { id: "TC-009", title: "Cross-browser: Chrome renders charts", description: "Verify chart rendering in Chrome", preconditions: ["Chrome browser 120+"], steps: ["Navigate to dashboard"], expectedResult: "Charts render with correct data", status: "passed", category: "cross_browser", automated: true, automationFramework: "cypress", projectName: "Analytics Dashboard", createdAt: "2026-05-08T15:00:00Z", updatedAt: "2026-06-04T17:00:00Z", version: 1 },
  { id: "TC-010", title: "Cross-browser: Safari renders charts", description: "Verify chart rendering in Safari", preconditions: ["Safari browser 16+"], steps: ["Navigate to dashboard"], expectedResult: "Charts render with correct data", actualResult: "Charts show blank white space", status: "failed", category: "cross_browser", automated: false, projectName: "Analytics Dashboard", createdAt: "2026-05-08T16:00:00Z", updatedAt: "2026-06-04T17:00:00Z", version: 1 },
  { id: "TC-011", title: "API GET /products returns 200", description: "Verify products API endpoint", preconditions: ["API server running"], steps: ["Send GET /api/products"], expectedResult: "Response status 200, returns product list", status: "passed", category: "api", automated: true, automationFramework: "playwright", projectName: "E-Commerce Platform", createdAt: "2026-05-09T08:00:00Z", updatedAt: "2026-06-03T09:00:00Z", version: 1 },
  { id: "TC-012", title: "Regression: Login flow after checkout update", description: "Verify login still works after checkout module update", preconditions: ["Latest build deployed"], steps: ["Navigate to login page", "Enter valid credentials", "Submit"], expectedResult: "Login succeeds as before the update", status: "passed", category: "regression", automated: true, automationFramework: "playwright", projectName: "E-Commerce Platform", createdAt: "2026-05-10T09:00:00Z", updatedAt: "2026-06-02T10:00:00Z", version: 1 },
];

export const MOCK_TEST_METRICS: TestCaseMetrics = {
  total: 156, automated: 98, manual: 58, passed: 124, failed: 22,
  byCategory: { functional: 45, security: 18, accessibility: 12, performance: 15, api: 28, mobile: 14, cross_browser: 16, regression: 8 },
};

// ─── Mock AI Insights ───────────────────────────────────
export const MOCK_AI_METRICS: AIInsightMetrics = {
  riskScore: 68, healthScore: 74, securityScore: 82, performanceScore: 65, releaseReadiness: 59,
};

export const MOCK_AI_RECOMMENDATIONS: AIRecommendation[] = [
  { id: "R-001", type: "risk", message: "Login page has recurring authentication failures across 3 releases", severity: "high", projectName: "E-Commerce Platform", createdAt: "2026-06-14T06:00:00Z" },
  { id: "R-002", type: "performance", message: "Checkout page response time increased 32% since last deployment", severity: "high", projectName: "E-Commerce Platform", createdAt: "2026-06-14T05:00:00Z" },
  { id: "R-003", type: "accessibility", message: "Accessibility score decreased from 78 to 62 since last release", severity: "medium", projectName: "Analytics Dashboard", createdAt: "2026-06-13T18:00:00Z" },
  { id: "R-004", type: "security", message: "2 new moderate severity vulnerabilities detected in dependencies", severity: "medium", projectName: "Integration Service", createdAt: "2026-06-13T14:00:00Z" },
  { id: "R-005", type: "bug", message: "Safari rendering bug has seen 3 related issue reports this week", severity: "medium", projectName: "Analytics Dashboard", createdAt: "2026-06-13T10:00:00Z" },
  { id: "R-006", type: "regression", message: "Checkout flow regression detected in 2 test cases after payment module update", severity: "high", projectName: "E-Commerce Platform", createdAt: "2026-06-12T16:00:00Z" },
];

export const MOCK_PREDICTIVE_ALERTS: PredictiveAlert[] = [
  { area: "Authentication Module", risk: "high", description: "Potential authentication service failure under high load (predicted 85% probability)", probability: 85 },
  { area: "Payment Processing", risk: "high", description: "Payment gateway timeout risk during peak hours (predicted 72% probability)", probability: 72 },
  { area: "Search Functionality", risk: "medium", description: "Search latency may degrade with 50k+ concurrent users", probability: 58 },
  { area: "Dashboard Rendering", risk: "medium", description: "Chart rendering on Safari may fail with new feature flags", probability: 45 },
  { area: "Email Service", risk: "low", description: "Email queue backlog possible during promotional campaigns", probability: 30 },
];

export const MOCK_TRENDS: Record<string, TrendPoint[]> = {
  issues: [
    { date: "Jun 1", value: 32 }, { date: "Jun 2", value: 34 }, { date: "Jun 3", value: 31 },
    { date: "Jun 4", value: 35 }, { date: "Jun 5", value: 38 }, { date: "Jun 6", value: 36 },
    { date: "Jun 7", value: 40 }, { date: "Jun 8", value: 42 }, { date: "Jun 9", value: 44 },
    { date: "Jun 10", value: 43 }, { date: "Jun 11", value: 45 }, { date: "Jun 12", value: 47 },
    { date: "Jun 13", value: 46 }, { date: "Jun 14", value: 47 },
  ],
  performance: [
    { date: "Jun 1", value: 72 }, { date: "Jun 2", value: 70 }, { date: "Jun 3", value: 73 },
    { date: "Jun 4", value: 71 }, { date: "Jun 5", value: 68 }, { date: "Jun 6", value: 65 },
    { date: "Jun 7", value: 66 }, { date: "Jun 8", value: 64 }, { date: "Jun 9", value: 63 },
    { date: "Jun 10", value: 61 }, { date: "Jun 11", value: 62 }, { date: "Jun 12", value: 60 },
    { date: "Jun 13", value: 59 }, { date: "Jun 14", value: 58 },
  ],
  security: [
    { date: "Jun 1", value: 85 }, { date: "Jun 2", value: 85 }, { date: "Jun 3", value: 84 },
    { date: "Jun 4", value: 84 }, { date: "Jun 5", value: 83 }, { date: "Jun 6", value: 83 },
    { date: "Jun 7", value: 82 }, { date: "Jun 8", value: 82 }, { date: "Jun 9", value: 81 },
    { date: "Jun 10", value: 81 }, { date: "Jun 11", value: 80 }, { date: "Jun 12", value: 80 },
    { date: "Jun 13", value: 81 }, { date: "Jun 14", value: 82 },
  ],
  release: [
    { date: "Jun 1", value: 55 }, { date: "Jun 2", value: 58 }, { date: "Jun 3", value: 60 },
    { date: "Jun 4", value: 62 }, { date: "Jun 5", value: 58 }, { date: "Jun 6", value: 55 },
    { date: "Jun 7", value: 52 }, { date: "Jun 8", value: 50 }, { date: "Jun 9", value: 48 },
    { date: "Jun 10", value: 52 }, { date: "Jun 11", value: 55 }, { date: "Jun 12", value: 58 },
    { date: "Jun 13", value: 57 }, { date: "Jun 14", value: 59 },
  ],
};

export const MOCK_PROJECT_RISKS: ProjectRisk[] = [
  { projectName: "E-Commerce Platform", riskScore: 82, topIssues: ["Authentication failures", "Price calculation bug", "Rate limiting bypass"] },
  { projectName: "Analytics Dashboard", riskScore: 58, topIssues: ["Safari rendering", "Mobile menu overlap", "Search performance"] },
  { projectName: "Integration Service", riskScore: 45, topIssues: ["Webhook delivery failures", "Dependency vulnerabilities"] },
];

// ─── Mock Releases ──────────────────────────────────────
const MOCK_CHECKLIST: ReleaseChecklistItem[] = [
  { id: "CL-001", label: "All functional tests pass", category: "functional", status: "passed" },
  { id: "CL-002", label: "Security scan completed - no critical vulnerabilities", category: "security", status: "passed" },
  { id: "CL-003", label: "Performance benchmarks within thresholds", category: "performance", status: "failed" },
  { id: "CL-004", label: "WCAG AA accessibility compliance verified", category: "accessibility", status: "pending" },
  { id: "CL-005", label: "Regression test suite executed successfully", category: "regression", status: "passed" },
  { id: "CL-006", label: "API contract tests pass", category: "api", status: "passed" },
  { id: "CL-007", label: "Cross-browser tests pass (Chrome, Firefox, Safari)", category: "functional", status: "failed" },
  { id: "CL-008", label: "Load testing completed - no degradation", category: "performance", status: "pending" },
  { id: "CL-009", label: "Penetration testing passed", category: "security", status: "passed" },
  { id: "CL-010", label: "Mobile responsive testing completed", category: "functional", status: "passed" },
];

export const MOCK_RELEASES: Release[] = [
  {
    id: "REL-001", version: "v2.1.0", projectName: "E-Commerce Platform", readinessScore: 72,
    openCriticalBugs: 3, securityStatus: "passed", performanceStatus: "failed", accessibilityStatus: "pending",
    checklist: MOCK_CHECKLIST, aiDecision: "go_with_risk", qaStatus: "approved", developerStatus: "approved",
    passedTests: 142, failedTests: 8, criticalIssues: 3, knownRisks: ["Payment gateway timeout under peak load", "Safari chart rendering issue"],
    securityRisk: "low", performanceRisk: "high", businessRisk: "medium", createdAt: "2026-06-13T08:00:00Z",
  },
  {
    id: "REL-002", version: "v1.8.3", projectName: "Analytics Dashboard", readinessScore: 85,
    openCriticalBugs: 1, securityStatus: "passed", performanceStatus: "passed", accessibilityStatus: "passed",
    checklist: MOCK_CHECKLIST.map(c => ({ ...c, status: "passed" as const })),
    aiDecision: "go", qaStatus: "approved", developerStatus: "approved",
    passedTests: 89, failedTests: 2, criticalIssues: 1, knownRisks: ["Minor Safari rendering glitch on older versions"],
    securityRisk: "low", performanceRisk: "low", businessRisk: "low", createdAt: "2026-06-10T10:00:00Z",
  },
  {
    id: "REL-003", version: "v3.0.0", projectName: "Integration Service", readinessScore: 45,
    openCriticalBugs: 4, securityStatus: "failed", performanceStatus: "pending", accessibilityStatus: "pending",
    checklist: MOCK_CHECKLIST.map(c => c.category === "security" ? { ...c, status: "failed" as const } : c),
    aiDecision: "no_go", qaStatus: "rejected", developerStatus: "pending",
    passedTests: 34, failedTests: 12, criticalIssues: 4, knownRisks: ["Webhook delivery failures unresolved", "Critical security vulnerability in dependency"],
    securityRisk: "high", performanceRisk: "medium", businessRisk: "high", createdAt: "2026-06-08T14:00:00Z",
  },
];
