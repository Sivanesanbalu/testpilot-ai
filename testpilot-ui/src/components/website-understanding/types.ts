/* eslint-disable @typescript-eslint/no-explicit-any */

// =========================================================================
// WEBSITE UNDERSTANDING — SHARED TYPES (mapped to exact backend output)
// =========================================================================

export interface WebsiteUnderstandingData {
  url: string;
  website_type: string;
  website_confidence: number;
  primary_business_objective: string;

  lighthouse_metrics: LighthouseMetrics | null;
  seo_analysis: SEOAnalysis | null;
  screenshots: Screenshot[];

  website_understanding: {
    type: string;
    confidence: number;
    detected_categories: Record<string, number>;
  };

  coverage_analytics: CoverageAnalytics;
  risk_assessment: RiskAssessment;
  element_discovery: ElementDiscovery;
  user_journeys: Record<string, JourneyStep[]>;
  critical_flows: CriticalFlow[];
  visual_sitemap: SitemapNode[];
  ai_insights: AIInsights;
  qa_summary: QASummary;

  all_test_cases_with_severity: TestCase[];
  metadata?: any;
  site_discovery?: any;
  technology_stack?: any[];
}

export interface LighthouseMetrics {
  performance: number | null;
  accessibility: number | null;
  best_practices: number | null;
  seo: number | null;
  pwa: number | null;
  metrics: {
    first_contentful_paint: string | null;
    largest_contentful_paint: string | null;
    cumulative_layout_shift: string | null;
    time_to_first_byte: string | null;
    speed_index: string | null;
    total_blocking_time: string | null;
    interaction_to_next_paint: string | null;
  };
}

export interface SEOAnalysis {
  seo_score: number;
  meta_title_present: boolean;
  meta_description_present: boolean;
  h1_count: number;
  h2_count: number;
  canonical_url_present: boolean;
  structured_data_present: boolean;
  robots_meta_tag: boolean;
  og_tags_present: boolean;
  images_missing_alt: number;
  total_images_missing_alt: number;
  critical_issues: string[];
  warnings: string[];
  recommendations: string[];
}

export interface Screenshot {
  url: string;
  page: string;
  title: string;
}

export interface CoverageAnalytics {
  total_pages_discovered: number;
  pages_analyzed: number;
  pages_successfully_crawled: number;
  pages_failed: number;
  failed_pages: Array<{ url: string; error: string }>;
  coverage_percentage: number;
  coverage_by_page: number;
  total_elements_analyzed: number;
  max_crawl_depth: number;
  crawl_quality: "full" | "limited" | "partial";
}

export interface RiskAssessment {
  overall_risk: string;
  risk_score: number;
  critical_areas: string[];
  high_risk_areas: string[];
  medium_risk_areas: string[];
  low_risk_areas: string[];
  all_risk_factors: string[];
  mitigation_suggestions: string[];
}

export interface ElementDiscovery {
  buttons: { count: number; items: any[]; types: Record<string, number> };
  forms: { count: number; items: any[]; types: Record<string, number> };
  inputs: { count: number; items: any[]; types: Record<string, number> };
  links: { count: number; items: any[]; categories: Record<string, number> };
  tables: { count: number; items: any[] };
  images: { count: number; items: any[]; with_alt: number; without_alt: number };
  dropdowns: { count: number; items: any[] };
  modals: { count: number; items: any[] };
  navigation: { count: number; components: any[]; links: any[] };
  videos: { count: number };
  file_uploads: { count: number; items: any[] };
  auth_forms: number;
  search_components: number;
  payment_elements: number;
  interactive_elements: number;
}

export interface JourneyStep {
  step: string;
  role: string;
  url: string;
}

export interface CriticalFlow {
  name: string;
  steps: string[];
  severity: string;
  reason: string;
}

export interface SitemapNode {
  name: string;
  url: string;
  role: string;
  depth: number;
  status: string;
  children: SitemapNode[];
}

export interface AIInsights {
  findings: string[];
  high_risk_areas: string[];
  critical_user_journeys: string[];
  potential_failure_points: string[];
  accessibility_concerns: string[];
  performance_concerns: string[];
  qa_risks?: string[];
  recommended_test_areas?: string[];
  suggested_test_types?: string[];
  input_summary: string;
  form_summary: string;
  images_missing_alt: number;
  inputs_missing_labels: number;
  total_pages_with_errors: number;
}

export interface QASummary {
  website_type: string;
  coverage_percentage: number;
  risk_score: number;
  total_pages_discovered: number;
  total_test_cases: number;
  test_cases_by_severity: Record<string, number>;
  test_cases_by_category: Record<string, number>;
  critical_flows: string[];
  critical_areas: string[];
  high_risk_areas: string[];
  risk_level: string;
  recommended_test_priority: string;
  priority_detail: string;
  overall_verdict: string;
}

export interface TestCase {
  id: string;
  title: string;
  category: string;
  severity: string;
  steps: string[];
  expected: string;
}
