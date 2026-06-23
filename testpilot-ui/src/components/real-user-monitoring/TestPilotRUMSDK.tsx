"use client";

import { useEffect } from "react";
import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";

type RumEventType =
  | "page_view"
  | "click"
  | "js_error"
  | "api_failure"
  | "load_time"
  | "web_vital";

type RumEvent = {
  type: RumEventType;
  session_id: string;
  user_id?: string;
  timestamp: string;
  page: string;
  url: string;
  payload?: Record<string, unknown>;
};

type RumConfig = {
  apiKey: string;
  endpoint: string;
  heatmapEndpoint: string;
  heartbeatEndpoint: string;
  sessionEndpoint: string;
  releaseVersion?: string;
  userId?: string;
};

const SESSION_KEY = "testpilot_rum_session_id";
const USER_KEY = "testpilot_rum_user_id";
const QUEUE_LIMIT = 50;
const FLUSH_INTERVAL_MS = 5000;
const HEARTBEAT_INTERVAL_MS = 30000;

declare global {
  interface Window {
    TestPilotRUM?: {
      init: (config: Partial<RumConfig>) => void;
      identify: (userId: string) => void;
      track: (type: RumEventType, payload?: Record<string, unknown>) => void;
    };
  }
}

function getEnvConfig(): RumConfig | null {
  const apiKey = process.env.NEXT_PUBLIC_RUM_API_KEY;
  if (!apiKey) {
    return null;
  }

  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";
  return {
    apiKey,
    endpoint: `${apiBase.replace(/\/$/, "")}/api/v1/rum/events`,
    heatmapEndpoint: `${apiBase.replace(/\/$/, "")}/api/v1/rum/heatmap`,
    heartbeatEndpoint: `${apiBase.replace(/\/$/, "")}/api/v1/rum/heartbeat`,
    sessionEndpoint: `${apiBase.replace(/\/$/, "")}/api/v1/rum/sessions`,
    releaseVersion: process.env.NEXT_PUBLIC_APP_VERSION,
  };
}

function getSessionId() {
  const existing = window.sessionStorage.getItem(SESSION_KEY);
  if (existing) {
    return existing;
  }

  const sessionId = crypto.randomUUID();
  window.sessionStorage.setItem(SESSION_KEY, sessionId);
  return sessionId;
}

function getUserId() {
  const stored = window.localStorage.getItem(USER_KEY);
  if (stored) {
    return stored;
  }
  const anonymousId = `anon_${crypto.randomUUID()}`;
  window.localStorage.setItem(USER_KEY, anonymousId);
  return anonymousId;
}

function currentPage() {
  return `${window.location.pathname}${window.location.search}`;
}

function getSelector(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return undefined;
  }

  if (target.id) {
    return `#${CSS.escape(target.id)}`;
  }

  const parts: string[] = [];
  let element: Element | null = target;
  while (element && parts.length < 4 && element !== document.body) {
    const tag = element.tagName.toLowerCase();
    const testId = element.getAttribute("data-testid");
    if (testId) {
      parts.unshift(`${tag}[data-testid="${testId}"]`);
      break;
    }

    const className = Array.from(element.classList).slice(0, 2).join(".");
    parts.unshift(className ? `${tag}.${className}` : tag);
    element = element.parentElement;
  }

  return parts.join(" > ") || undefined;
}

function isRumEndpoint(url: string, rumEndpoint: string) {
  try {
    const absoluteUrl = new URL(url, window.location.origin).href;
    return absoluteUrl.includes("/api/v1/rum/") || absoluteUrl === rumEndpoint;
  } catch {
    return false;
  }
}

function getNavigationTimingPayload() {
  const navigation = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;

  if (!navigation) {
    return {};
  }

  return {
    duration_ms: Math.round(navigation.duration),
    dom_content_loaded_ms: Math.round(navigation.domContentLoadedEventEnd),
    load_event_ms: Math.round(navigation.loadEventEnd),
    response_time_ms: Math.round(navigation.responseEnd - navigation.requestStart),
    transfer_size: navigation.transferSize,
  };
}

export function TestPilotRUMSDK() {
  useEffect(() => {
    let config = getEnvConfig();
    if (!config) {
      return;
    }

    const sessionId = getSessionId();
    let userId = config.userId || getUserId();
    let queue: RumEvent[] = [];
    let pageStartedAt = performance.now();
    let lastPage = currentPage();

    const makeEvent = (type: RumEventType, payload: Record<string, unknown> = {}): RumEvent => ({
      type,
      session_id: sessionId,
      user_id: userId,
      timestamp: new Date().toISOString(),
      page: currentPage(),
      url: window.location.href,
      payload: {
        release_version: config?.releaseVersion,
        ...payload,
      },
    });

    const flush = () => {
      if (!config || queue.length === 0) {
        return;
      }

      const events = queue.splice(0, QUEUE_LIMIT);
      void fetch(config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-RUM-API-KEY": config.apiKey,
        },
        body: JSON.stringify({ events }),
        keepalive: true,
      }).catch(() => {
        queue = [...events, ...queue].slice(0, QUEUE_LIMIT);
      });
    };

    const sendSessionEvent = (type: "start" | "end") => {
      if (!config) {
        return;
      }

      const now = new Date().toISOString();
      const payload =
        type === "start"
          ? {
              type,
              session_id: sessionId,
              user_id: userId,
              started_at: now,
              browser: navigator.userAgent.includes("Chrome")
                ? "Chrome"
                : navigator.userAgent.includes("Safari")
                  ? "Safari"
                  : undefined,
              device: /Mobi|Android/i.test(navigator.userAgent) ? "Mobile" : "Desktop",
            }
          : {
              type,
              session_id: sessionId,
              user_id: userId,
              ended_at: now,
              duration_ms: Math.max(0, Math.round(performance.now())),
            };

      void fetch(config.sessionEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-RUM-API-KEY": config.apiKey,
        },
        body: JSON.stringify(payload),
        keepalive: true,
      });
    };

    const sendHeartbeat = () => {
      if (!config) {
        return;
      }

      void fetch(config.heartbeatEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-RUM-API-KEY": config.apiKey,
        },
        body: JSON.stringify({
          session_id: sessionId,
          user_id: userId,
          page: currentPage(),
          timestamp: new Date().toISOString(),
        }),
        keepalive: true,
      });
    };

    const sendHeatmapClick = (
      event: MouseEvent,
      target: Element | null,
      selector: string | undefined,
    ) => {
      if (!config || !selector) {
        return;
      }

      void fetch(config.heatmapEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-RUM-API-KEY": config.apiKey,
        },
        body: JSON.stringify({
          session_id: sessionId,
          user_id: userId,
          event_type: "click",
          page: currentPage(),
          x: event.clientX,
          y: event.clientY,
          selector,
          text: target?.textContent?.trim().slice(0, 160),
          created_at: new Date().toISOString(),
        }),
        keepalive: true,
      });
    };

    const track = (type: RumEventType, payload: Record<string, unknown> = {}) => {
      queue.push(makeEvent(type, payload));
      if (queue.length >= 10) {
        flush();
      }
    };

    const trackPageView = (status = "success") => {
      const now = performance.now();
      const previousPageDuration = Math.max(0, Math.round(now - pageStartedAt));

      track("page_view", {
        status,
        referrer: document.referrer,
        duration_ms: previousPageDuration,
      });

      lastPage = currentPage();
      pageStartedAt = now;
    };

    window.TestPilotRUM = {
      init(nextConfig) {
        config = {
          ...config,
          ...nextConfig,
        } as RumConfig;
      },
      identify(nextUserId) {
        userId = nextUserId;
        window.localStorage.setItem(USER_KEY, nextUserId);
      },
      track,
    };

    sendSessionEvent("start");
    sendHeartbeat();
    trackPageView();

    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const selector = getSelector(target);
      track("click", {
        x: event.clientX,
        y: event.clientY,
        selector,
        text: target?.textContent?.trim().slice(0, 160),
        tag: target?.tagName.toLowerCase(),
      });
      sendHeatmapClick(event, target, selector);
    };

    const onError = (event: ErrorEvent) => {
      track("js_error", {
        error_type: "js",
        message: event.message,
        stacktrace: event.error?.stack,
        filename: event.filename,
        line: event.lineno,
        column: event.colno,
        is_fatal: true,
      });
      flush();
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      track("js_error", {
        error_type: "promise",
        message: reason?.message || String(reason),
        stacktrace: reason?.stack,
        is_fatal: false,
      });
      flush();
    };

    const originalFetch = window.fetch;
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const startedAt = performance.now();
      const request = input instanceof Request ? input : undefined;
      const url = request?.url || input.toString();
      const method = init?.method || request?.method || "GET";

      try {
        const response = await originalFetch(input, init);
        if (!response.ok && !isRumEndpoint(url, config?.endpoint || "")) {
          track("api_failure", {
            endpoint: url,
            method,
            status_code: response.status,
            duration_ms: Math.round(performance.now() - startedAt),
            message: `HTTP ${response.status} ${response.statusText}`.trim(),
          });
        }
        return response;
      } catch (error) {
        if (!isRumEndpoint(url, config?.endpoint || "")) {
          track("api_failure", {
            endpoint: url,
            method,
            duration_ms: Math.round(performance.now() - startedAt),
            message: error instanceof Error ? error.message : String(error),
          });
        }
        throw error;
      }
    };

    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function patchedOpen(
      method: string,
      url: string | URL,
      async?: boolean,
      username?: string | null,
      password?: string | null,
    ) {
      (this as XMLHttpRequest & { __rumMethod?: string; __rumUrl?: string }).__rumMethod = method;
      (this as XMLHttpRequest & { __rumMethod?: string; __rumUrl?: string }).__rumUrl = url.toString();
      return originalOpen.call(this, method, url, async ?? true, username, password);
    };
    XMLHttpRequest.prototype.send = function patchedSend(body) {
      const xhr = this as XMLHttpRequest & { __rumMethod?: string; __rumUrl?: string };
      const startedAt = performance.now();
      const onLoadEnd = () => {
        if (
          xhr.status >= 400 &&
          xhr.__rumUrl &&
          !isRumEndpoint(xhr.__rumUrl, config?.endpoint || "")
        ) {
          track("api_failure", {
            endpoint: xhr.__rumUrl,
            method: xhr.__rumMethod || "GET",
            status_code: xhr.status,
            duration_ms: Math.round(performance.now() - startedAt),
            message: `HTTP ${xhr.status}`,
          });
        }
        xhr.removeEventListener("loadend", onLoadEnd);
      };
      xhr.addEventListener("loadend", onLoadEnd);
      return originalSend.call(this, body);
    };

    const reportVital = (metric: Metric) => {
      track("web_vital", {
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
        delta: metric.delta,
        id: metric.id,
      });
    };

    onCLS(reportVital);
    onFCP(reportVital);
    onINP(reportVital);
    onLCP(reportVital);
    onTTFB(reportVital);

    const onLoad = () => {
      track("load_time", getNavigationTimingPayload());
      flush();
    };

    const onRouteChange = () => {
      window.setTimeout(() => {
        const nextPage = currentPage();
        if (nextPage !== lastPage) {
          trackPageView();
        }
      }, 0);
    };

    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;
    history.pushState = function patchedPushState(...args) {
      const result = originalPushState.apply(this, args);
      onRouteChange();
      return result;
    };
    history.replaceState = function patchedReplaceState(...args) {
      const result = originalReplaceState.apply(this, args);
      onRouteChange();
      return result;
    };

    const onPageHide = () => {
      sendHeartbeat();
      sendSessionEvent("end");
      flush();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    window.addEventListener("load", onLoad);
    window.addEventListener("popstate", onRouteChange);
    window.addEventListener("pagehide", onPageHide);
    const intervalId = window.setInterval(flush, FLUSH_INTERVAL_MS);
    const heartbeatIntervalId = window.setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);

    return () => {
      sendHeartbeat();
      sendSessionEvent("end");
      flush();
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("popstate", onRouteChange);
      window.removeEventListener("pagehide", onPageHide);
      window.clearInterval(intervalId);
      window.clearInterval(heartbeatIntervalId);
      window.fetch = originalFetch;
      XMLHttpRequest.prototype.open = originalOpen;
      XMLHttpRequest.prototype.send = originalSend;
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
    };
  }, []);

  return null;
}
