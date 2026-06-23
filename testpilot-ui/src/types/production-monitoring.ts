// ─── Production Monitoring Enterprise Types ────────────

export type ServiceStatus = "Healthy" | "Warning" | "Critical";

export type AlertSeverity = "Critical" | "Warning" | "Info";

export type IncidentType = "Deployment" | "Failure" | "Recovery" | "Traffic Spike" | "Scaling Event";

export interface ProductionHealth {
  overallStatus: ServiceStatus;
  totalServices: number;
  healthy: number;
  warning: number;
  critical: number;
  lastHealthCheck: string;
}

export interface ServiceHealth {
  id: string;
  name: string;
  status: ServiceStatus;
  responseTime: string;
  responseTimeMs: number;
  uptime: number;
  lastIncident: string;
}

export interface UptimeMetrics {
  today: number;
  last7Days: number;
  last30Days: number;
  slaTarget: number;
  downtimeMinutes: number;
  trend: { day: string; uptime: number }[];
}

export interface ResponseTimeMetric {
  avgResponseTime: number;
  p95Latency: number;
  p99Latency: number;
  peakLatency: number;
  data: { time: string; avg: number; p95: number; p99: number; peak: number }[];
}

export interface InfrastructureMetric {
  cpu: { usage: number; trend: number };
  memory: { usage: number; trend: number };
  disk: { usage: number; trend: number };
  networkTraffic: { incoming: string; outgoing: string };
  activeConnections: number;
  containerCount: number;
}

export interface APIEndpoint {
  endpoint: string;
  method: string;
  avgResponseTime: number;
  errorRate: number;
  requestCount: number;
  status: ServiceStatus;
}

export interface Alert {
  id: string;
  title: string;
  severity: AlertSeverity;
  time: string;
  affectedService: string;
  suggestedAction: string;
}

export interface IncidentEvent {
  id: string;
  type: IncidentType;
  service: string;
  description: string;
  timestamp: string;
  status: "Resolved" | "Ongoing" | "Mitigated";
}

export interface ErrorRateAnalytics {
  currentErrorRate: number;
  previousErrorRate: number;
  improvement: number;
  trend: { time: string; rate: number }[];
}

export interface ReleaseImpact {
  currentVersion: string;
  previousVersion: string;
  deploymentTime: string;
  errorRateChange: number;
  latencyChange: number;
  rollbackRecommended: boolean;
}

export interface CapacityMetrics {
  currentLoad: number;
  maxCapacity: number;
  utilization: number;
  forecastedUsage: number;
  forecastedDate: string;
}

export interface GeoRegionStatus {
  region: string;
  status: ServiceStatus;
  latency: number;
  traffic: string;
  availability: number;
  flag: string;
}

export interface ProductionMonitoringData {
  healthOverview: ProductionHealth;
  serviceHealth: ServiceHealth[];
  uptime: UptimeMetrics;
  responseTime: ResponseTimeMetric;
  infrastructure: InfrastructureMetric;
  apis: APIEndpoint[];
  alerts: Alert[];
  incidents: IncidentEvent[];
  errorRate: ErrorRateAnalytics;
  releaseImpact: ReleaseImpact;
  capacity: CapacityMetrics;
  geoRegions: GeoRegionStatus[];
}
