/* eslint-disable @typescript-eslint/no-explicit-any */

import { WebsiteUnderstandingData } from "./types";

// =========================================================================
// RISK COLORS
// =========================================================================

export const riskColor = (score: number) => {
  if (score >= 65) return { text: "text-red-400", bg: "bg-red-500/15", border: "border-red-500/25", bar: "bg-red-500" };
  if (score >= 35) return { text: "text-amber-400", bg: "bg-amber-500/15", border: "border-amber-500/25", bar: "bg-amber-500" };
  return { text: "text-emerald-400", bg: "bg-emerald-500/15", border: "border-emerald-500/25", bar: "bg-emerald-500" };
};

// =========================================================================
// SEVERITY BADGE
// =========================================================================

export const severityBadge = (sev: string) => {
  const map: Record<string, string> = {
    Critical: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    High: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    Medium: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    Low: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  };
  return map[sev] || "bg-slate-500/20 text-slate-300 border-slate-500/30";
};

// =========================================================================
// BUILD IMAGE URL
// =========================================================================

export function imageUrl(path?: string): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `http://127.0.0.1:8000/${path}`;
}

// =========================================================================
// SITE TYPE HELPER
// =========================================================================

export function getSiteTypeRole(data: WebsiteUnderstandingData): string {
  const type = (data.website_understanding?.type || data.website_type || "").toLowerCase();
  if (["e-commerce", "shop", "store", "marketplace"].some(k => type.includes(k))) return "ecommerce";
  if (["saas", "platform", "app", "software"].some(k => type.includes(k))) return "saas";
  return "content";
}

// =========================================================================
// JOURNEY STEP
// =========================================================================

export interface DiscoveredJourneyStep {
  label: string;
  pageUrl?: string;
  pageTitle?: string;
}

export interface DiscoveredJourney {
  name: string;
  steps: DiscoveredJourneyStep[];
  pageCount: number;
}

// =========================================================================
// CRITICAL FLOW
// =========================================================================

export interface DetectedCriticalFlow {
  name: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  reason: string;
  detected: boolean;
  evidence: string[];
}

// =========================================================================
// SITEMAP NODE (frontend representation)
// =========================================================================

export interface SitemapTreeNode {
  name: string;
  url: string;
  role: string;
  depth: number;
  status: string;
  children: SitemapTreeNode[];
}

// =========================================================================
// 1. USER JOURNEY DETECTION
// =========================================================================

export function detectUserJourneys(data: any): DiscoveredJourney[] {
  const siteDisc = data?.site_discovery || {};
  const pages: any[] = siteDisc.pages || [];
  const elements = data?.element_discovery || {};
  const metadata = data?.metadata || {};
  const edges: any[] = siteDisc.edges || [];
  const startUrl = siteDisc.start_url || data?.url || "";

  const journeys: DiscoveredJourney[] = [];

  // Build a URL-to-page map
  const pageMap = new Map<string, any>();
  for (const p of pages) {
    if (p.url) pageMap.set(p.url, p);
  }

  // Build adjacency graph from edges
  const graph = new Map<string, string[]>();
  for (const e of edges) {
    if (e.from && e.to) {
      const list = graph.get(e.from) || [];
      if (!list.includes(e.to)) list.push(e.to);
      graph.set(e.from, list);
    }
  }

  // Helper: find the longest path from a URL
  const findPath = (fromUrl: string, visited: Set<string> = new Set(), maxDepth = 6): any[] => {
    if (visited.size >= maxDepth) return [];
    if (!pageMap.has(fromUrl)) return [{ label: fromUrl, pageUrl: fromUrl }];
    const page = pageMap.get(fromUrl)!;
    const step: DiscoveredJourneyStep = {
      label: page.human_name || page.title || page.role || fromUrl,
      pageUrl: fromUrl,
      pageTitle: page.title,
    };
    const neighbors = graph.get(fromUrl) || [];
    visited.add(fromUrl);
    let bestPath: any[] = [];
    for (const n of neighbors) {
      if (!visited.has(n) && pageMap.has(n)) {
        const sub = findPath(n, visited, maxDepth);
        if (sub.length > bestPath.length) bestPath = sub;
      }
    }
    return [step, ...bestPath];
  };

  // Journey 1: Core navigation (start URL → deepest chain)
  if (pageMap.has(startUrl)) {
    const corePath = findPath(startUrl, new Set(), 6);
    const coreSteps = corePath.filter((s: any) => s && s.label);
    if (coreSteps.length >= 2) {
      journeys.push({ name: "Primary Navigation Path", steps: coreSteps, pageCount: coreSteps.length });
    }
  }

  // Journey 2: Authentication journey (if auth forms detected)
  const authPages = pages.filter(
    (p) => /login|sign.?in|register|signup|auth/i.test(p.role || "") || /login|sign.?in|register|signup|auth/i.test(p.title || "")
  );
  if (elements.auth_forms > 0 || authPages.length > 0) {
    const authSteps: DiscoveredJourneyStep[] = [
      { label: "Homepage", pageUrl: startUrl },
      { label: "Login / Register", pageUrl: authPages[0]?.url },
    ];
    // If there's a follow-up page from auth
    if (authPages[0]?.url && graph.has(authPages[0].url)) {
      const afterDest = graph.get(authPages[0].url)?.filter((u) => pageMap.has(u)) || [];
      if (afterDest.length > 0) {
        const dest = pageMap.get(afterDest[0])!;
        authSteps.push({
          label: dest.human_name || dest.title || dest.role || afterDest[0],
          pageUrl: afterDest[0],
        });
      } else {
        authSteps.push({ label: "Dashboard / Account", pageUrl: "" });
      }
    } else {
      authSteps.push({ label: "Dashboard / Account", pageUrl: "" });
    }
    journeys.push({ name: "Authentication Flow", steps: authSteps, pageCount: authSteps.length });
  }

  // Journey 3: Commerce journey (Cart → Checkout → Payment)
  const cartPages = pages.filter(
    (p) => /cart|basket|checkout|purchase|payment/i.test(p.role || "") || /cart|basket|checkout/i.test(p.title || "")
  );
  if (elements.payment_elements > 0 || cartPages.length > 0) {
    const commerceSteps: DiscoveredJourneyStep[] = [
      { label: "Browse Products / Services", pageUrl: "" },
    ];
    if (cartPages.length > 0) {
      commerceSteps.push({
        label: cartPages[0].human_name || cartPages[0].title || cartPages[0].role || "Cart",
        pageUrl: cartPages[0].url,
      });
    } else {
      commerceSteps.push({ label: "Cart / Basket", pageUrl: "" });
    }
    commerceSteps.push({ label: "Checkout", pageUrl: "" });
    if (elements.payment_elements > 0) {
      commerceSteps.push({ label: "Payment", pageUrl: "" });
    }
    journeys.push({ name: "Commerce / Purchase Flow", steps: commerceSteps, pageCount: commerceSteps.length });
  }

  // Journey 4: Search & Discovery
  const searchPages = pages.filter(
    (p) => /search|find|browse|explore/i.test(p.role || "") || /search/i.test(p.title || "")
  );
  if (elements.search_components > 0 || searchPages.length > 0) {
    const searchSteps: DiscoveredJourneyStep[] = [
      { label: "Homepage", pageUrl: startUrl },
      { label: "Search / Browse", pageUrl: searchPages[0]?.url },
    ];
    if (searchPages[0]?.url && graph.has(searchPages[0].url)) {
      const results = graph.get(searchPages[0].url)?.filter((u) => pageMap.has(u)) || [];
      if (results.length > 0) {
        const r = pageMap.get(results[0])!;
        searchSteps.push({
          label: r.human_name || r.title || r.role || "Search Results",
          pageUrl: results[0],
        });
      } else {
        searchSteps.push({ label: "Search Results", pageUrl: "" });
      }
    } else {
      searchSteps.push({ label: "Search Results", pageUrl: "" });
    }
    journeys.push({ name: "Search & Discovery", steps: searchSteps, pageCount: searchSteps.length });
  }

  // Journey 5: Contact / Lead Generation
  const contactPages = pages.filter(
    (p) => /contact|support|demo|help|faq/i.test(p.role || "") || /contact|support|demo/i.test(p.title || "")
  );
  const hasContact = (elements.forms?.types || {}).Contact > 0 || contactPages.length > 0;
  if (hasContact) {
    const contactSteps: DiscoveredJourneyStep[] = [
      { label: "Homepage", pageUrl: startUrl },
      { label: "Contact / Support", pageUrl: contactPages[0]?.url },
      { label: "Submit Inquiry", pageUrl: "" },
    ];
    journeys.push({ name: "Contact / Lead Generation", steps: contactSteps, pageCount: contactSteps.length });
  }

  // Journey 6: Breadcrumb-based from discovered page roles
  if (pages.length >= 3 && journeys.length < 2) {
    const sortedPages = [...pages].sort((a, b) => (a.depth || 0) - (b.depth || 0));
    const breadcrumbSteps: DiscoveredJourneyStep[] = sortedPages.slice(0, 6).map((p) => ({
      label: p.human_name || p.title || p.role || "Page",
      pageUrl: p.url,
      pageTitle: p.title,
    }));
    if (breadcrumbSteps.length >= 2) {
      journeys.push({ name: "Site Navigation Path", steps: breadcrumbSteps, pageCount: breadcrumbSteps.length });
    }
  }

  return journeys;
}

// =========================================================================
// 2. CRITICAL FLOW DETECTION
// =========================================================================

export function detectCriticalFlows(data: any): DetectedCriticalFlow[] {
  const elements = data?.element_discovery || {};
  const pages: any[] = data?.site_discovery?.pages || [];
  const metadata = data?.metadata || {};
  const links = elements.links?.items || [];
  const buttons = elements.buttons?.items || [];
  const forms = elements.forms?.items || [];
  const inputs = elements.inputs?.items || [];
  const pageRoles = pages.map((p) => (p.role || "").toLowerCase());
  const pageTitles = pages.map((p) => (p.title || "").toLowerCase());
  const pageUrls = pages.map((p) => (p.url || "").toLowerCase());
  const allPageText = [...pageRoles, ...pageTitles, ...pageUrls];

  const flows: DetectedCriticalFlow[] = [];

  // Helper: keyword match
  const matchAny = (list: string[], keywords: string[]) =>
    list.some((item) => keywords.some((kw) => item.includes(kw)));

  // Authentication Flow
  const authEv: string[] = [];
  if (elements.auth_forms > 0) authEv.push(`${elements.auth_forms} auth form(s)`);
  if (inputs.some((i: any) => i.type === "password")) authEv.push("password input detected");
  if (matchAny(allPageText, ["login", "signin", "sign-in"])) authEv.push("login page found");
  flows.push({
    name: "Authentication Flow",
    severity: "Critical",
    reason: "Primary gatekeeper for user identity and access control",
    detected: authEv.length > 0,
    evidence: authEv,
  });

  // Registration Flow
  const regEv: string[] = [];
  if (elements.auth_forms > 0) regEv.push("auth forms may include registration");
  if (matchAny(allPageText, ["register", "signup", "sign-up", "create account"])) regEv.push("registration page found");
  if (buttons.some((b: any) => /sign.?up|register|create.?account/i.test(b.text || ""))) regEv.push("registration button found");
  flows.push({
    name: "Registration Flow",
    severity: "High",
    reason: "New user acquisition and onboarding path",
    detected: regEv.length > 0,
    evidence: regEv,
  });

  // Search Flow
  const searchEv: string[] = [];
  if (elements.search_components > 0) searchEv.push(`${elements.search_components} search component(s)`);
  if (inputs.some((i: any) => i.type === "search" || (i.name && (i.name as string).toLowerCase().includes("search"))))
    searchEv.push("search input detected");
  if (matchAny(allPageText, ["search", "find", "browse"])) searchEv.push("search page found");
  flows.push({
    name: "Search Flow",
    severity: "High",
    reason: "Primary content discovery mechanism for users",
    detected: searchEv.length > 0,
    evidence: searchEv,
  });

  // Lead Generation Flow
  const leadEv: string[] = [];
  if ((elements.forms?.types || {}).Contact > 0) leadEv.push(`contact form(s): ${(elements.forms?.types || {}).Contact}`);
  if (matchAny(allPageText, ["demo", "quote", "request", "lead", "get started"])) leadEv.push("lead generation page found");
  if (buttons.some((b: any) => /demo|get.?started|request|quote/i.test(b.text || ""))) leadEv.push("CTA button for demo/start");
  flows.push({
    name: "Lead Generation Flow",
    severity: "High",
    reason: "Business conversion and customer acquisition funnel",
    detected: leadEv.length > 0,
    evidence: leadEv,
  });

  // Contact Flow
  const contactEv: string[] = [];
  if ((elements.forms?.types || {}).Contact > 0) contactEv.push("contact form detected");
  if (forms.some((f: any) => /contact|support|help/i.test(f.name || ""))) contactEv.push("contact/support form found");
  if (matchAny(allPageText, ["contact", "support", "help", "faq"])) contactEv.push("contact/support page found");
  flows.push({
    name: "Contact Flow",
    severity: "Medium",
    reason: "User support and feedback channel",
    detected: contactEv.length > 0,
    evidence: contactEv,
  });

  // Cart Flow
  const cartEv: string[] = [];
  if (matchAny(allPageText, ["cart", "basket"])) cartEv.push("cart/basket page found");
  if (links.some((l: any) => /cart|basket/i.test(l.name || ""))) cartEv.push("cart link in navigation");
  if (buttons.some((b: any) => /add.?to.?cart|cart/i.test(b.text || ""))) cartEv.push("add-to-cart button found");
  flows.push({
    name: "Cart Flow",
    severity: "Critical",
    reason: "Revenue-critical pre-purchase step",
    detected: cartEv.length > 0,
    evidence: cartEv,
  });

  // Checkout Flow
  const checkoutEv: string[] = [];
  if (matchAny(allPageText, ["checkout", "purchase"])) checkoutEv.push("checkout/purchase page found");
  if (buttons.some((b: any) => /checkout|purchase|buy.?now/i.test(b.text || ""))) checkoutEv.push("checkout/purchase button found");
  if (links.some((l: any) => /checkout/i.test(l.name || ""))) checkoutEv.push("checkout link found");
  flows.push({
    name: "Checkout Flow",
    severity: "Critical",
    reason: "Direct revenue conversion point",
    detected: checkoutEv.length > 0,
    evidence: checkoutEv,
  });

  // Payment Flow
  const payEv: string[] = [];
  if (elements.payment_elements > 0) payEv.push(`${elements.payment_elements} payment element(s)`);
  if (inputs.some((i: any) => /card|cvv|expiry|stripe|payment/i.test(i.name || "") || /card|cvv|expiry|stripe|payment/i.test(i.placeholder || "")))
    payEv.push("payment input fields found");
  if (matchAny(allPageText, ["payment", "pay", "billing"])) payEv.push("payment/billing page found");
  flows.push({
    name: "Payment Flow",
    severity: "Critical",
    reason: "Sensitive financial transaction processing",
    detected: payEv.length > 0,
    evidence: payEv,
  });

  // Order Tracking Flow
  const orderEv: string[] = [];
  if (matchAny(allPageText, ["order", "tracking", "status", "order.?history"])) orderEv.push("order/tracking page found");
  if (buttons.some((b: any) => /track.?order|order.?status/i.test(b.text || ""))) orderEv.push("order tracking button found");
  flows.push({
    name: "Order Tracking Flow",
    severity: "Medium",
    reason: "Post-purchase customer experience",
    detected: orderEv.length > 0,
    evidence: orderEv,
  });

  return flows;
}

// =========================================================================
// 3. SITEMAP BUILDER
// =========================================================================

export function buildSitemap(data: any): SitemapTreeNode[] {
  const siteDisc = data?.site_discovery || {};
  const pages: any[] = siteDisc.pages || [];
  const edges: any[] = siteDisc.edges || [];
  const startUrl = siteDisc.start_url || data?.url || "";

  if (pages.length === 0) return [];

  const pageMap = new Map<string, any>();
  for (const p of pages) {
    if (p.url) pageMap.set(p.url, p);
  }

  // Build adjacency
  const childrenMap = new Map<string, Set<string>>();
  for (const e of edges) {
    if (e.from && e.to && pageMap.has(e.from) && pageMap.has(e.to)) {
      if (e.from !== e.to) {
        const s = childrenMap.get(e.from) || new Set();
        s.add(e.to);
        childrenMap.set(e.from, s);
      }
    }
  }

  // Recursive tree builder
  function buildNode(url: string, depth: number, maxDepth: number): SitemapTreeNode | null {
    const page = pageMap.get(url);
    if (!page || depth > maxDepth) return null;

    const node: SitemapTreeNode = {
      name: page.human_name || page.title || page.role || "Page",
      url: page.url,
      role: page.role || "Page",
      depth,
      status: page.status_code && page.status_code < 400 ? "success" : page.role === "Error" ? "error" : "unknown",
      children: [],
    };

    const childUrls = childrenMap.get(url);
    if (childUrls) {
      for (const cu of childUrls) {
        const child = buildNode(cu, depth + 1, maxDepth);
        if (child) node.children.push(child);
      }
      // Sort: by depth then alphabetically
      node.children.sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name));
    }

    return node;
  }

  // Build from start URL (root)
  const root = buildNode(startUrl, 0, 6);
  if (root) {
    // If root has children, return as single-root tree
    if (root.children.length > 0 || pages.length === 1) return [root];

    // Root is valid but isolated — add its siblings as flat root children
    // (fallback: rebuild flat list)
  }

  // Fallback: build flat hierarchy grouped by depth
  const added = new Set<string>();
  const flat: SitemapTreeNode[] = [];
  for (const p of pages.sort((a, b) => (a.depth || 0) - (b.depth || 0))) {
    if (!added.has(p.url)) {
      added.add(p.url);
      flat.push({
        name: p.human_name || p.title || p.role || "Page",
        url: p.url,
        role: p.role || "Page",
        depth: p.depth || 0,
        status: p.status_code && p.status_code < 400 ? "success" : p.role === "Error" ? "error" : "unknown",
        children: [],
      });
    }
  }

  // Attach children by URL matching
  for (const node of flat) {
    if (childrenMap.has(node.url)) {
      for (const cu of childrenMap.get(node.url)!) {
        const existing = flat.find((f) => f.url === cu);
        if (existing && !node.children.some((c) => c.url === cu)) {
          node.children.push(existing);
        }
      }
    }
  }

  return flat.filter((n) => n.depth === 0 || n.url === startUrl);
}
