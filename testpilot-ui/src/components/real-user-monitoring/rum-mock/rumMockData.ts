export type RageClickEvent = {
  id: string;
  at: string;
  elementSelector: string;
  location: { x: number; y: number };
  browser: string;
  device: string;
  country: string;
  sessionId: string;
  deadClick: boolean;
  rageClick: boolean;
  severity: "Low" | "Medium" | "High" | "Critical";
};

export type SegmentName =
  | "New Users"
  | "Returning Users"
  | "Logged-in Users"
  | "Guest Users"
  | "Premium Users"
  | "Free Users";

export type Segment = {
  name: SegmentName;
  color: string;
  distributionPct: number;
  activeUsers: number;
  avgSessionDurationSec: number;
  retentionRatePct: number;
  engagementScore: number;
  bounceRatePct: number;
  conversionRatePct: number;
  revenueImpactUsd: number;
  geo: { country: string; pct: number }[];
};

export type RumEvent = {
  id: string;
  at: string;
  name:
    | "Button Clicks"
    | "Report Generation"
    | "Test Execution"
    | "Project Creation"
    | "Export Actions"
    | "Navigation Events"
    | "Search Usage"
    | "User Actions";
  status: "success" | "failure";
  userId: string;
  browser: string;
  device: string;
  country: string;
  severity?: "Low" | "Medium" | "High" | "Critical";
  durationMs?: number;
};

export const rageClickEventsMock: RageClickEvent[] = [
  {
    id: "rc_001",
    at: "Just now",
    elementSelector: "#btn-checkout",
    location: { x: 64, y: 58 },
    browser: "Chrome",
    device: "Desktop",
    country: "USA",
    sessionId: "sess_3h88x",
    deadClick: false,
    rageClick: true,
    severity: "High",
  },
  {
    id: "rc_002",
    at: "30s ago",
    elementSelector: ".nav-link-pricing",
    location: { x: 48, y: 22 },
    browser: "Safari",
    device: "Mobile",
    country: "UK",
    sessionId: "sess_9m21p",
    deadClick: true,
    rageClick: true,
    severity: "Critical",
  },
  {
    id: "rc_003",
    at: "1m ago",
    elementSelector: "#hero-cta",
    location: { x: 22, y: 40 },
    browser: "Firefox",
    device: "Desktop",
    country: "Germany",
    sessionId: "sess_8f72k",
    deadClick: false,
    rageClick: true,
    severity: "Medium",
  },
  {
    id: "rc_004",
    at: "4m ago",
    elementSelector: "button[data-action='export']",
    location: { x: 78, y: 66 },
    browser: "Edge",
    device: "Tablet",
    country: "India",
    sessionId: "sess_a12d9",
    deadClick: true,
    rageClick: false,
    severity: "High",
  },
];

export const segmentsMock: Segment[] = [
  {
    name: "New Users",
    color: "#3b82f6",
    distributionPct: 24,
    activeUsers: 6100,
    avgSessionDurationSec: 162,
    retentionRatePct: 31,
    engagementScore: 54,
    bounceRatePct: 46,
    conversionRatePct: 6.2,
    revenueImpactUsd: 48250,
    geo: [
      { country: "USA", pct: 38 },
      { country: "India", pct: 24 },
      { country: "UK", pct: 16 },
      { country: "Germany", pct: 22 },
    ],
  },
  {
    name: "Returning Users",
    color: "#06b6d4",
    distributionPct: 29,
    activeUsers: 7420,
    avgSessionDurationSec: 214,
    retentionRatePct: 58,
    engagementScore: 71,
    bounceRatePct: 26,
    conversionRatePct: 9.8,
    revenueImpactUsd: 78100,
    geo: [
      { country: "USA", pct: 41 },
      { country: "UK", pct: 19 },
      { country: "Germany", pct: 20 },
      { country: "Japan", pct: 20 },
    ],
  },
  {
    name: "Logged-in Users",
    color: "#10b981",
    distributionPct: 22,
    activeUsers: 5600,
    avgSessionDurationSec: 238,
    retentionRatePct: 64,
    engagementScore: 79,
    bounceRatePct: 18,
    conversionRatePct: 12.4,
    revenueImpactUsd: 90500,
    geo: [
      { country: "USA", pct: 34 },
      { country: "India", pct: 28 },
      { country: "UAE", pct: 16 },
      { country: "UK", pct: 22 },
    ],
  },
  {
    name: "Guest Users",
    color: "#f59e0b",
    distributionPct: 12,
    activeUsers: 3050,
    avgSessionDurationSec: 98,
    retentionRatePct: 21,
    engagementScore: 41,
    bounceRatePct: 63,
    conversionRatePct: 2.4,
    revenueImpactUsd: 12200,
    geo: [
      { country: "India", pct: 46 },
      { country: "USA", pct: 22 },
      { country: "Brazil", pct: 16 },
      { country: "Germany", pct: 16 },
    ],
  },
  {
    name: "Premium Users",
    color: "#a78bfa",
    distributionPct: 8,
    activeUsers: 2100,
    avgSessionDurationSec: 275,
    retentionRatePct: 74,
    engagementScore: 86,
    bounceRatePct: 14,
    conversionRatePct: 18.7,
    revenueImpactUsd: 214900,
    geo: [
      { country: "USA", pct: 45 },
      { country: "Germany", pct: 25 },
      { country: "UK", pct: 15 },
      { country: "France", pct: 15 },
    ],
  },
  {
    name: "Free Users",
    color: "#94a3b8",
    distributionPct: 5,
    activeUsers: 1270,
    avgSessionDurationSec: 110,
    retentionRatePct: 28,
    engagementScore: 47,
    bounceRatePct: 54,
    conversionRatePct: 4.1,
    revenueImpactUsd: 8600,
    geo: [
      { country: "Japan", pct: 34 },
      { country: "UK", pct: 22 },
      { country: "USA", pct: 20 },
      { country: "India", pct: 24 },
    ],
  },
];

export const rumEventsMock: RumEvent[] = [
  {
    id: "ev_001",
    at: "Just now",
    name: "Button Clicks",
    status: "success",
    userId: "user_9281",
    browser: "Chrome",
    device: "Desktop",
    country: "USA",
    durationMs: 42,
  },
  {
    id: "ev_002",
    at: "15s ago",
    name: "Report Generation",
    status: "failure",
    userId: "user_1440",
    browser: "Safari",
    device: "Mobile",
    country: "UK",
    durationMs: 3120,
    severity: "High",
  },
  {
    id: "ev_003",
    at: "45s ago",
    name: "Test Execution",
    status: "success",
    userId: "user_5520",
    browser: "Firefox",
    device: "Desktop",
    country: "Germany",
    durationMs: 9800,
  },
  {
    id: "ev_004",
    at: "2m ago",
    name: "Export Actions",
    status: "failure",
    userId: "user_7712",
    browser: "Edge",
    device: "Tablet",
    country: "India",
    durationMs: 840,
    severity: "Medium",
  },
  {
    id: "ev_005",
    at: "4m ago",
    name: "Search Usage",
    status: "success",
    userId: "user_3341",
    browser: "Chrome",
    device: "Mobile",
    country: "Japan",
    durationMs: 120,
  },
];

