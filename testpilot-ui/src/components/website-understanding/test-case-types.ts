/* eslint-disable @typescript-eslint/no-explicit-any */

// =========================================================================
// AUTOMATIC TEST CASE GENERATION — SHARED TYPES
// =========================================================================

export type TestCasePriority = "Critical" | "High" | "Medium" | "Low";
export type TestCaseCategory = "Functional" | "UI" | "Navigation" | "Security" | "Performance" | "Accessibility";
export type TestCaseSourceType =
  | "user_journey"
  | "critical_flow"
  | "form"
  | "navigation_link"
  | "auth_page"
  | "transaction_page"
  | "search"
  | "element_interaction"
  | "api_endpoint";

export interface TestCaseStep {
  stepNumber: number;
  action: string;
  selector?: string;
  data?: string;
}

export interface TestCase {
  id: string;
  title: string;
  priority: TestCasePriority;
  category: TestCaseCategory;
  sourceType: TestCaseSourceType;
  sourceName: string;
  preconditions: string[];
  steps: TestCaseStep[];
  expectedResult: string;
  automated: boolean;
  tags: string[];
}

export interface TestCaseSummary {
  total: number;
  byPriority: Record<TestCasePriority, number>;
  byCategory: Record<TestCaseCategory, number>;
  bySource: Record<TestCaseSourceType, number>;
}

export interface TestCaseGenerationResult {
  testCases: TestCase[];
  summary: TestCaseSummary;
  generatedAt: string;
  sourceUrl: string;
}

// Helper to build initial empty summary
export function createEmptySummary(): TestCaseSummary {
  return {
    total: 0,
    byPriority: { Critical: 0, High: 0, Medium: 0, Low: 0 },
    byCategory: { Functional: 0, UI: 0, Navigation: 0, Security: 0, Performance: 0, Accessibility: 0 },
    bySource: {
      user_journey: 0,
      critical_flow: 0,
      form: 0,
      navigation_link: 0,
      auth_page: 0,
      transaction_page: 0,
      search: 0,
      element_interaction: 0,
      api_endpoint: 0,
    },
  };
}
