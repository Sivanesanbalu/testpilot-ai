import asyncio
import json
import re
from urllib.parse import urljoin, urldefrag, urlparse

from datetime import datetime
import os
import time
import subprocess
from app.services.flow_discovery import FlowDiscoveryAgent
from app.services.test_generator import TestGeneratorAgent


HOMEPAGE_TIMEOUT_MS = 30000
CRAWL_PAGE_TIMEOUT_MS = 15000
DEFAULT_MAX_PAGES = 8


class WebsiteUnderstandingAgent:

    async def analyze(
        self,
        url,
        include_generated_code=True,
        persist=False,
        max_pages=DEFAULT_MAX_PAGES
    ):
        max_pages = max(1, min(int(max_pages or DEFAULT_MAX_PAGES), 12))

        # Step 1 & 2: Extract full metadata and discover site concurrently to prevent timeouts
        metadata, site_discovery = await asyncio.gather(
            asyncio.to_thread(self.extract_metadata, url),
            asyncio.to_thread(self.discover_site, url, max_pages)
        )
        metadata["site_discovery"] = site_discovery

        # Step 3: AI-powered analysis of metadata + site discovery
        analysis = await asyncio.to_thread(self.analyze_with_ai, metadata)

        # Step 4: Discover user journeys from navigation patterns
        journeys = await FlowDiscoveryAgent().discover(metadata, analysis)

        # Step 5: Enhance journeys with actual discovered pages
        enhanced_journeys = self._enhance_journeys_with_pages(journeys, site_discovery)

        # Step 6: Generate tests
        generated = await TestGeneratorAgent().generate(url, metadata, analysis, journeys)

        # Step 7: Classify all detected elements with smart names
        element_classification = self._classify_elements_smart(metadata)

        # Step 8: Compute coverage analytics
        coverage_analytics = self._compute_coverage_analytics(metadata, site_discovery)

        # Step 9: Build visual sitemap with hierarchy
        visual_sitemap = self._build_visual_sitemap_v2(site_discovery)

        # Step 10: Detect critical business flows dynamically
        critical_flows = self._detect_critical_flows(site_discovery, element_classification, analysis)

        # Step 11: Auto-discover user journeys from actual page structure
        discovered_journeys = self._auto_discover_journeys_v2(site_discovery, element_classification)

        # Step 12: Extract test cases with severity
        test_case_details = self._extract_test_cases_with_severity(analysis)

        # Step 13: Assess risk dynamically
        risk_assessment = self._assess_risk_v2(metadata, site_discovery, element_classification, coverage_analytics)

        # Step 14: Build AI insights with dynamic findings
        ai_insights = self._build_ai_insights_v2(analysis, coverage_analytics, element_classification, site_discovery, critical_flows)

        # Step 15: Build executive QA summary
        qa_summary = self._build_qa_summary_v2(
            analysis, coverage_analytics, test_case_details,
            risk_assessment, enhanced_journeys, critical_flows
        )

        # Build screenshots array with proper URLs
        screenshots = []
        if metadata.get("screenshot"):
            screenshots.append({
                "url": metadata["screenshot"],
                "page": "Homepage",
                "title": metadata.get("title", "Homepage"),
            })
        for p in site_discovery.get("pages", []):
            if p.get("screenshot"):
                screenshots.append({
                    "url": p["screenshot"],
                    "page": p.get("human_name", p.get("title", "Page")),
                    "title": p.get("title", ""),
                })

        # Build seo_analysis from all page SEO data
        seo_analysis = None
        homepage_seo = metadata.get("seo")
        if homepage_seo:
            all_pages_seo = [p.get("seo") for p in site_discovery.get("pages", []) if p.get("seo")]
            seo_analysis = {
                "seo_score": homepage_seo.get("score", 0),
                "meta_title_present": bool(homepage_seo.get("title")),
                "meta_description_present": bool(homepage_seo.get("meta_description")),
                "h1_count": homepage_seo.get("h1_count", 0),
                "h2_count": homepage_seo.get("h2_count", 0),
                "canonical_url_present": bool(homepage_seo.get("canonical_url")),
                "structured_data_present": len(homepage_seo.get("structured_data", [])) > 0,
                "robots_meta_tag": bool(homepage_seo.get("robots")),
                "og_tags_present": bool(homepage_seo.get("og_title") or homepage_seo.get("og_description")),
                "images_missing_alt": len(homepage_seo.get("missing_alt_text", [])),
                "total_images_missing_alt": sum(len(p.get("missing_alt_text", [])) for p in all_pages_seo) if all_pages_seo else len(homepage_seo.get("missing_alt_text", [])),
                "critical_issues": homepage_seo.get("critical_issues", []),
                "warnings": homepage_seo.get("warnings", []),
                "recommendations": homepage_seo.get("recommendations", []),
            }

        # Build lighthouse_metrics from homepage data
        lighthouse_metrics = metadata.get("lighthouse")
        if lighthouse_metrics is None:
            # Try from first crawled page
            for p in site_discovery.get("pages", []):
                if p.get("lighthouse"):
                    lighthouse_metrics = p["lighthouse"]
                    break

        result = {
            # Core
            "url": url,
            "website_type": analysis.get("website_type", "Unknown"),
            "website_confidence": analysis.get("website_confidence", 0),
            "primary_business_objective": analysis.get("primary_business_objective", ""),
            "metadata": metadata,
            "site_discovery": site_discovery,
            "technology_stack": metadata.get("technologies", {}).get("details", []),

            # Top-level analytics for frontend convenience
            "lighthouse_metrics": lighthouse_metrics,
            "seo_analysis": seo_analysis,
            "screenshots": screenshots,

            # Website Understanding (Req 1)
            "website_understanding": {
                "type": analysis.get("website_type", "Unknown"),
                "confidence": analysis.get("website_confidence", 0),
                "detected_categories": analysis.get("detected_categories", {}),
            },

            # Coverage Analytics (Req 2)
            "coverage_analytics": coverage_analytics,

            # Risk Assessment (Req 3)
            "risk_assessment": risk_assessment,

            # Smart Element Discovery (Req 4)
            "element_discovery": element_classification,

            # User Journeys (Req 5)
            "user_journeys": discovered_journeys,
            "main_user_journeys": enhanced_journeys,

            # Critical Flows (Req 6)
            "critical_flows": critical_flows,

            # Visual Sitemap (Req 7)
            "visual_sitemap": visual_sitemap,

            # AI Insights (Req 8+9)
            "ai_insights": ai_insights,
            "high_risk_areas": ai_insights.get("high_risk_areas", []),

            # Test Generation (Req 10)
            "test_cases": generated["test_cases"],
            "test_case_details": test_case_details,
            "all_test_cases_with_severity": self._flatten_test_cases(test_case_details),

            # Executive QA Summary (Req 11)
            "qa_summary": qa_summary,

            # Legacy compat
            "critical_paths": analysis.get("critical_paths", []),
            "high_risk_areas_legacy": analysis.get("high_risk_areas", []),
            "suggested_tests": [tc["test"] for tc in generated["test_cases"]],
            "discovered_journeys_legacy": analysis.get("discovered_journeys", []),
        }

        if include_generated_code:
            result["playwright_tests"] = generated["playwright_tests"]

        if persist:
            result["storage"] = await asyncio.to_thread(self._persist_result, result)

        return result

    # =========================================================================
    # SITE DISCOVERY & CRAWLING
    # =========================================================================

    def discover_site(self, start_url, max_pages=DEFAULT_MAX_PAGES):
        from playwright.sync_api import sync_playwright

        parsed_start = urlparse(start_url)
        start_domain = parsed_start.netloc
        queue = [start_url]
        visited = set()
        pages = []
        edges = []

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            page.set_default_timeout(CRAWL_PAGE_TIMEOUT_MS)

            while queue and len(pages) < max_pages:
                current_url = queue.pop(0)
                normalized_current = self._normalize_url(current_url, start_url)

                if not normalized_current or normalized_current in visited:
                    continue
                if urlparse(normalized_current).netloc != start_domain:
                    continue

                visited.add(normalized_current)

                try:
                    response = page.goto(normalized_current, wait_until="domcontentloaded", timeout=CRAWL_PAGE_TIMEOUT_MS)
                    page.wait_for_timeout(800)

                    # Capture real screenshot
                    os.makedirs("screenshots/website_understanding", exist_ok=True)
                    screenshot_name = f"screenshots/website_understanding/page_{int(time.time() * 1000)}.png"
                    timestamp = datetime.now().isoformat()
                    viewport = page.viewport_size
                    try:
                        is_homepage = normalized_current == self._normalize_url(start_url, start_url)
                        page.screenshot(path=screenshot_name, full_page=is_homepage)
                    except:
                        screenshot_name = None
                        
                    # Run heavy audits sparingly
                    run_heavy_audits = len([p for p in pages if p.get("lighthouse")]) < 1
                    
                    seo_data = self._extract_seo_data(page)
                    accessibility_data = self._run_accessibility_audit(page)
                    tech_data = self._detect_technologies(page, response)
                    sec_data = self._check_security_headers(response)

                    page_links = self._page_links(page, normalized_current, start_domain)
                    role = self._page_role(normalized_current, page.title(), page_links, self._texts(page, "h1,h2,h3", 12))
                    controls = self._page_controls_summary(page)
                    element_counts = self._page_element_counts(page)

                    pages.append({
                        "url": normalized_current,
                        "title": page.title(),
                        "role": role,
                        "status_code": response.status if response else None,
                        "depth": self._depth_from_url(normalized_current),
                        "links_found": len(page_links),
                        "controls": controls,
                        "element_counts": element_counts,
                        "priority": self._page_priority(role),
                        "headings": self._texts(page, "h1,h2,h3,h4", 20),
                        "page_type": role,
                        "human_name": self._human_page_name(role, page.title(), normalized_current),
                        "timestamp": timestamp,
                        "resolution": f"{viewport['width']}x{viewport['height']}" if viewport else "N/A",
                        "screenshot": screenshot_name,
                        "seo": seo_data,
                        "accessibility": accessibility_data,
                        "technologies": tech_data,
                        "security": sec_data,
                        "lighthouse": self._run_lighthouse_audit(normalized_current) if run_heavy_audits else None
                    })

                    for link in page_links:
                        edges.append({"from": normalized_current, "to": link["href"], "text": link.get("text", "")})
                        if link["href"] not in visited and link["href"] not in queue and len(queue) + len(pages) < max_pages * 3:
                            queue.append(link["href"])

                    queue = self._prioritize_queue(queue)

                except Exception as error:
                    error_str = str(error)
                    friendly_error = "Bot Protection Detected" if any(kw in error_str.lower() for kw in ["blocked", "captcha", "robot", "automated"]) else "Discovery Limited"
                    pages.append({
                        "url": normalized_current,
                        "title": "",
                        "role": "Error",
                        "status_code": None,
                        "depth": self._depth_from_url(normalized_current),
                        "links_found": 0,
                        "controls": {},
                        "element_counts": {},
                        "priority": 0,
                        "error": friendly_error,
                        "human_name": "Additional Pages Could Not Be Crawled",
                    })

            browser.close()

        pages = sorted(pages, key=lambda item: (-item.get("priority", 0), item.get("depth", 0), item.get("url", "")))

        # Detect if SPA / bot protection
        crawl_quality = "full"
        if any("Bot Protection" in p.get("error", "") or p.get("role") == "Error" for p in pages):
            crawl_quality = "limited"
        if any(p.get("role") == "Error" for p in pages):
            crawl_quality = "partial"

        return {
            "start_url": start_url,
            "total_pages": len(pages),
            "pages": pages,
            "edges": edges[:120],
            "crawl_quality": crawl_quality,
            "sitemap_groups": self._sitemap_groups(pages),
            "journey_map": self._journey_map(pages),
            "coverage_targets": self._coverage_targets(pages),
        }

    def _page_element_counts(self, page):
        try:
            return page.evaluate("""() => {
                const visible = (el) => {
                    const rect = el.getBoundingClientRect();
                    const style = getComputedStyle(el);
                    return Boolean(rect.width && rect.height) && style.display !== 'none' && style.visibility !== 'hidden';
                };
                const all = Array.from(document.querySelectorAll('*')).filter(visible);
                const tag = (sel) => all.filter(el => el.matches(sel)).length;
                return {
                    buttons: tag('button, [role="button"], input[type="submit"], input[type="button"]'),
                    links: tag('a'),
                    inputs: tag('input:not([type="hidden"]), textarea, select'),
                    images: tag('img'),
                    tables: tag('table'),
                    forms: tag('form'),
                    headings: tag('h1, h2, h3, h4, h5, h6'),
                    nav_elements: tag('nav, header, [role="navigation"]'),
                    modals: tag('[role="dialog"], [role="alertdialog"]'),
                    select_dropdowns: tag('select'),
                    videos: tag('video'),
                    file_inputs: tag('input[type="file"]'),
                };
            }""")
        except Exception:
            return {}

    def _human_page_name(self, role, title, url):
        if role == "Error":
            return "Additional Pages Could Not Be Crawled"
        if title:
            return title[:60]
        parsed = urlparse(url)
        path_parts = [p for p in parsed.path.split("/") if p]
        if path_parts:
            return path_parts[-1].replace("-", " ").replace("_", " ").title()
        return role

    # =========================================================================
    # METADATA EXTRACTION
    # =========================================================================

    def extract_metadata(self, url):
        from playwright.sync_api import sync_playwright

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            page.set_default_timeout(HOMEPAGE_TIMEOUT_MS)
            try:
                response = page.goto(url, wait_until="domcontentloaded", timeout=HOMEPAGE_TIMEOUT_MS)
                page.wait_for_timeout(1500)

                # Capture actual screenshot
                os.makedirs("screenshots/website_understanding", exist_ok=True)
                screenshot_path = f"screenshots/website_understanding/homepage_{int(time.time() * 1000)}.png"
                try:
                    page.screenshot(path=screenshot_path, full_page=True)
                except:
                    screenshot_path = None
                    
                # Run Real Audits
                seo_data = self._extract_seo_data(page)
                technologies = self._detect_technologies(page, response)
                security_data = self._check_security_headers(response)
                lighthouse_data = self._run_lighthouse_audit(url)
                
                metadata = {
                    "title": page.title(),
                    "url": page.url,
                    "domain": urlparse(page.url).netloc,
                    "meta_description": self._meta_description(page),
                    "headings": self._texts(page, "h1,h2,h3", 30),
                    "buttons": self._elements(page,
                        "button, input[type='button'], input[type='submit'], [role='button']",
                        """el => ({text: el.innerText || el.value || el.getAttribute('aria-label') || '', type: el.type || 'button', name: el.name || '', id: el.id || '', selector: el.id ? `#${el.id}` : '', visible: el.offsetWidth > 0 && el.offsetHeight > 0})""", 80),
                    "forms": self._elements(page, "form",
                        """el => ({id: el.id || '', name: el.name || '', action: el.action || '', method: el.method || 'get', inputs: el.querySelectorAll('input,select,textarea').length})""", 20),
                    "links": self._elements(page, "a",
                        """el => ({text: el.innerText || el.getAttribute('aria-label') || '', href: el.href || '', id: el.id || ''})""", 80),
                    "inputs": self._elements(page, "input:not([type='hidden']), textarea, select",
                        """el => ({tag: el.tagName.toLowerCase(), type: el.type || '', id: el.id || '', name: el.name || '', placeholder: el.placeholder || '', label: el.labels && el.labels[0] ? el.labels[0].innerText : '', required: Boolean(el.required)})""", 60),
                    "images": self._elements(page, "img",
                        """el => ({src: el.src || '', alt: el.alt || '', width: el.naturalWidth || 0, height: el.naturalHeight || 0})""", 40),
                    "tables": self._elements(page, "table",
                        """el => ({rows: el.rows.length, caption: el.caption?.innerText || '', headers: Array.from(el.querySelectorAll('th')).map(th => th.innerText).join(', ')})""", 10),
                    "nav_elements": self._elements(page, "nav, header, [role='navigation'], nav a",
                        """el => ({tag: el.tagName.toLowerCase(), text: el.innerText?.trim()?.substring(0,100) || '', href: el.href || ''})""", 30),
                    "modals": self._elements(page, "[role='dialog'], [role='alertdialog'], .modal, .overlay, [class*='modal'], [class*='overlay']",
                        """el => ({visible: el.offsetWidth > 0 && el.offsetHeight > 0, text: el.innerText?.substring(0,120) || '', aria_hidden: el.getAttribute('aria-hidden') || ''})""", 10),
                    "screenshot": screenshot_path,
                    "seo": seo_data,
                    "technologies": technologies,
                    "security": security_data,
                    "lighthouse": lighthouse_data
                }

                metadata["element_inventory"] = self._element_inventory(metadata)
                metadata["counts"] = {k: len(metadata[k]) for k in ["buttons", "forms", "links", "inputs", "headings", "images", "tables", "nav_elements"]}
                metadata["counts"]["modals"] = sum(1 for m in metadata["modals"] if m.get("visible"))
                return metadata
            finally:
                browser.close()

    # =========================================================================
    # SMART ELEMENT DISCOVERY (Req 4) — human-readable names
    # =========================================================================

    def _classify_elements_smart(self, metadata):
        """Classify elements with human-readable names instead of raw selectors."""
        classification = {
            "buttons": {"count": 0, "items": [], "types": {}},
            "forms": {"count": 0, "items": [], "types": {}},
            "inputs": {"count": 0, "items": [], "types": {}},
            "links": {"count": 0, "items": [], "categories": {}},
            "tables": {"count": 0, "items": [], "types": {}},
            "images": {"count": 0, "items": [], "with_alt": 0, "without_alt": 0},
            "dropdowns": {"count": 0, "items": []},
            "modals": {"count": 0, "items": []},
            "navigation": {"count": 0, "components": [], "links": []},
            "videos": {"count": 0, "items": []},
            "file_uploads": {"count": 0, "items": []},
            "auth_forms": 0,
            "search_components": 0,
            "payment_elements": 0,
            "interactive_elements": 0,
        }

        # Buttons with human-readable names
        btn_type_map = {}
        for btn in metadata.get("buttons", []):
            text = btn.get("text", "").strip()
            if not text:
                text = btn.get("type", "Button")
            human_name = self._human_element_name(text, "button")
            btn_type = self._classify_button_type(text)
            btn_type_map[btn_type] = btn_type_map.get(btn_type, 0) + 1
            classification["buttons"]["items"].append({
                "name": human_name,
                "type": btn_type,
                "text": text[:50],
            })
        classification["buttons"]["count"] = len(classification["buttons"]["items"])
        classification["buttons"]["types"] = btn_type_map

        # Forms
        form_type_map = {}
        for form in metadata.get("forms", []):
            action = form.get("action", "")
            method = form.get("method", "get").upper()
            input_count = form.get("inputs", 0)
            form_type = "Login/Register" if any(kw in action.lower() for kw in ["login", "sign", "auth", "register"]) else \
                        "Search" if any(kw in action.lower() for kw in ["search", "query"]) else \
                        "Contact" if any(kw in action.lower() for kw in ["contact", "demo", "lead"]) else \
                        "Checkout/Oder" if any(kw in action.lower() for kw in ["checkout", "cart", "order", "payment"]) else \
                        "Data Form" if method in ("POST", "PUT", "PATCH") else \
                        "General"
            form_type_map[form_type] = form_type_map.get(form_type, 0) + 1
            classification["forms"]["items"].append({
                "name": f"{form_type} Form",
                "type": form_type,
                "method": method,
                "input_count": input_count,
            })
            if form_type == "Login/Register":
                classification["auth_forms"] += 1
            if form_type == "Search":
                classification["search_components"] += 1
        classification["forms"]["count"] = len(classification["forms"]["items"])
        classification["forms"]["types"] = form_type_map

        # Inputs
        input_type_map = {}
        for inp in metadata.get("inputs", []):
            itype = inp.get("type", "text")
            if itype == "select":
                classification["dropdowns"]["items"].append({
                    "name": self._human_element_name(inp.get("label", inp.get("placeholder", "Select option")), "dropdown"),
                    "required": inp.get("required", False),
                })
                classification["dropdowns"]["count"] += 1
                continue
            input_type_map[itype] = input_type_map.get(itype, 0) + 1
            classification["inputs"]["items"].append({
                "type": itype,
                "name": self._human_element_name(inp.get("label", inp.get("placeholder", "Input")), "input"),
                "required": inp.get("required", False),
            })
            if itype == "search" or "search" in (inp.get("name") or "").lower() or "search" in (inp.get("placeholder") or "").lower():
                classification["search_components"] += 1
            if itype == "file":
                classification["file_uploads"]["items"].append({
                    "name": self._human_element_name(inp.get("label", "File upload"), "file"),
                })
                classification["file_uploads"]["count"] += 1
        classification["inputs"]["count"] = len(classification["inputs"]["items"])
        classification["inputs"]["types"] = input_type_map

        # Payment elements
        for i in metadata.get("inputs", []):
            if any(kw in (i.get("name") or "").lower() or kw in (i.get("placeholder") or "").lower() for kw in ["card", "cc", "cvv", "expiry", "stripe"]):
                classification["payment_elements"] += 1
        for b in classification["buttons"]["items"]:
            if b["type"] == "Purchase":
                classification["payment_elements"] += 1

        classification["interactive_elements"] = (
            classification["buttons"]["count"] + classification["links"]["count"] + classification["inputs"]["count"] + classification["dropdowns"]["count"]
        )

        # Links
        link_categories = {}
        for link in metadata.get("links", []):
            text = link.get("text", "").strip()
            href = link.get("href", "")
            cat = self._classify_link(text, href)
            link_categories[cat] = link_categories.get(cat, 0) + 1
            classification["links"]["items"].append({
                "name": text[:60] if text else "Link",
                "category": cat,
                "href": href[:120],
            })
        classification["links"]["count"] = len(classification["links"]["items"])
        classification["links"]["categories"] = link_categories

        # Images
        for img in metadata.get("images", []):
            has_alt = bool(img.get("alt"))
            classification["images"]["items"].append({
                "alt": img.get("alt", "")[:50],
                "has_alt": has_alt,
            })
            if has_alt:
                classification["images"]["with_alt"] += 1
            else:
                classification["images"]["without_alt"] += 1
        classification["images"]["count"] = len(classification["images"]["items"])

        # Tables
        for t in metadata.get("tables", []):
            classification["tables"]["items"].append({
                "rows": t.get("rows", 0),
                "headers": t.get("headers", "")[:80],
            })
        classification["tables"]["count"] = len(classification["tables"]["items"])

        # Modals
        for m in metadata.get("modals", []):
            if m.get("visible"):
                classification["modals"]["items"].append({
                    "text": m.get("text", "")[:80],
                    "aria_hidden": m.get("aria_hidden", ""),
                })
        classification["modals"]["count"] = len(classification["modals"]["items"])

        # Navigation
        for nav in metadata.get("nav_elements", []):
            if nav.get("tag") == "nav a" or nav.get("tag") == "a":
                classification["navigation"]["links"].append(nav.get("text", "")[:60])
            else:
                classification["navigation"]["components"].append({
                    "tag": nav.get("tag", ""),
                    "name": "Navigation Menu" if nav.get("tag") == "nav" else \
                            "Header" if nav.get("tag") == "header" else \
                            "Navigation Section",
                })
        classification["navigation"]["count"] = len(classification["navigation"]["components"]) + len(classification["navigation"]["links"])

        # Videos (from element_counts across pages)
        from_page_data = metadata.get("site_discovery", {}).get("pages", [])
        total_videos = sum(p.get("element_counts", {}).get("videos", 0) for p in from_page_data)
        classification["videos"]["count"] = total_videos

        return classification

    def _human_element_name(self, text, element_type):
        """Convert raw element text to human-readable name."""
        text = text.strip()
        if not text:
            names = {"button": "Action Button", "input": "Text Input", "dropdown": "Select Option", "link": "Link", "file": "File Upload"}
            return names.get(element_type, "Element")

        # Map common patterns to human-readable names
        text_lower = text.lower()
        mapping = {
            "search": "Search Bar",
            "login": "Login Button",
            "sign in": "Sign In Button",
            "sign up": "Sign Up Button",
            "register": "Register Button",
            "submit": "Submit Button",
            "cancel": "Cancel Button",
            "delete": "Delete Button",
            "save": "Save Button",
            "add to cart": "Add to Cart Button",
            "buy now": "Buy Now Button",
            "checkout": "Checkout Button",
            "continue": "Continue Button",
            "go back": "Go Back Button",
            "learn more": "Learn More Link",
            "read more": "Read More Link",
            "contact": "Contact Link",
            "about": "About Link",
            "home": "Home Link",
            "pricing": "Pricing Link",
            "cart": "Shopping Cart Link",
            "shop": "Shop Link",
            "products": "Products Link",
            "account": "Account Link",
            "profile": "Profile Link",
            "settings": "Settings Link",
            "logout": "Logout Button",
            "log out": "Log Out Button",
            "dashboard": "Dashboard Link",
            "orders": "Orders Link",
            "order history": "Order History Link",
            "help": "Help Link",
            "faq": "FAQ Link",
            "support": "Support Link",
            "get started": "Get Started Button",
            "try free": "Try Free Button",
            "start free": "Start Free Button",
            "book demo": "Book Demo Button",
            "request demo": "Request Demo Button",
            "subscribe": "Subscribe Button",
            "newsletter": "Newsletter Input",
            "email": "Email Input",
            "password": "Password Input",
            "name": "Name Input",
            "first name": "First Name Input",
            "last name": "Last Name Input",
            "phone": "Phone Input",
            "address": "Address Input",
            "city": "City Input",
            "state": "State Input",
            "zip": "ZIP Code Input",
            "country": "Country Dropdown",
            "card number": "Card Number Input",
            "expiry": "Expiry Date Input",
            "cvv": "CVV Input",
        }

        for key, name in mapping.items():
            if key in text_lower:
                return name

        # Capitalize and return
        return text[:40].title()

    def _classify_button_type(self, text):
        text_lower = text.lower()
        if any(kw in text_lower for kw in ["sign", "login", "register", "create account", "get started", "try", "start"]):
            return "Authentication"
        if any(kw in text_lower for kw in ["checkout", "buy", "add to cart", "purchase", "order", "pay"]):
            return "Purchase"
        if any(kw in text_lower for kw in ["search", "find", "go"]):
            return "Search"
        if any(kw in text_lower for kw in ["cancel", "close", "back", "delete", "remove", "clear"]):
            return "Destructive"
        if any(kw in text_lower for kw in ["submit", "save", "update", "send", "continue", "next"]):
            return "Progressive"
        return "General"

    def _classify_link(self, text, href):
        text_lower = text.lower()
        href_lower = href.lower()
        if any(kw in text_lower for kw in ["login", "sign in", "register", "sign up", "create account"]):
            return "Authentication"
        if any(kw in text_lower for kw in ["cart", "checkout", "bag", "basket"]):
            return "Shopping Cart"
        if any(kw in text_lower for kw in ["product", "shop", "store", "category"]):
            return "Product Navigation"
        if any(kw in text_lower for kw in ["about", "contact", "help", "faq", "support", "privacy", "terms"]):
            return "Information"
        if any(kw in text_lower for kw in ["pricing", "plans", "subscription"]):
            return "Pricing/Plans"
        if any(kw in text_lower for kw in ["blog", "news", "article", "press"]):
            return "Content"
        if any(kw in text_lower for kw in ["profile", "account", "dashboard", "settings", "orders"]):
            return "Account"
        if any(kw in text_lower or kw in href_lower for kw in ["search"]):
            return "Search"
        return "General"

    # =========================================================================
    # COVERAGE ANALYTICS (Req 2)
    # =========================================================================

    def _compute_coverage_analytics(self, metadata, site_discovery):
        pages = site_discovery.get("pages", [])
        total_pages = len(pages)
        successful = sum(1 for p in pages if p.get("status_code") and p["status_code"] < 400)
        failed = total_pages - successful
        successful_percentage = round((successful / max(total_pages, 1)) * 100, 1)

        # Element coverage
        total_elements = sum(
            p.get("element_counts", {}).get("buttons", 0) +
            p.get("element_counts", {}).get("links", 0) +
            p.get("element_counts", {}).get("inputs", 0) +
            p.get("element_counts", {}).get("forms", 0)
            for p in pages
        )
        tested_elements = sum(
            p.get("element_counts", {}).get("buttons", 0) +
            p.get("element_counts", {}).get("links", 0) +
            p.get("element_counts", {}).get("inputs", 0) +
            p.get("element_counts", {}).get("forms", 0)
            for p in pages if p.get("status_code") and p["status_code"] < 400
        )
        element_coverage = round((tested_elements / max(total_elements, 1)) * 100, 1)

        # Depth analysis
        max_depth = max((p.get("depth", 0) for p in pages), default=0)

        return {
            "total_pages_discovered": total_pages,
            "pages_analyzed": total_pages,
            "pages_successfully_crawled": successful,
            "pages_failed": failed,
            "failed_pages": [{"url": p["url"], "error": p.get("error", "Unknown")} for p in pages if p.get("status_code") is None or p["status_code"] >= 400],
            "coverage_percentage": min(element_coverage, 100),
            "coverage_by_page": successful_percentage,
            "total_elements_analyzed": total_elements,
            "max_crawl_depth": max_depth,
            "crawl_quality": site_discovery.get("crawl_quality", "full"),
        }

    # =========================================================================
    # RISK ASSESSMENT (Req 3)
    # =========================================================================

    def _assess_risk_v2(self, metadata, site_discovery, element_classification, coverage):
        pages = site_discovery.get("pages", [])
        risk_score = 0
        risk_areas = {"critical": [], "high": [], "medium": [], "low": []}

        # --- Authentication & Identity ---
        has_password_input = any(i.get("type") == "password" for i in element_classification.get("inputs", {}).get("items", []))
        auth_pages = [p for p in pages if any(kw in p.get("role", "").lower() for kw in ["login", "register", "auth", "sign"])]
        
        if auth_pages or has_password_input:
            risk_score += 25
            if not has_password_input and auth_pages:
                risk_areas["high"].append("Authentication flow detected but no secure password field found")
                risk_score += 10
            else:
                risk_areas["critical"].append("Authentication & Identity flow present — requires strict security testing")

        # --- Financial & Transactional ---
        has_payment_inputs = any(i.get("type") in ("card", "cc", "cvc", "cvv", "expiry", "number", "tel") for i in element_classification.get("inputs", {}).get("items", []))
        transaction_pages = [p for p in pages if any(kw in p.get("role", "").lower() for kw in ["transaction", "pricing", "plan", "billing"])]
        if has_payment_inputs or transaction_pages:
            risk_score += 30
            risk_areas["critical"].append("Transactional/Financial capabilities detected — highest business impact")
            if has_payment_inputs:
                risk_areas["critical"].append("Payment fields detected — strict compliance required")

        # --- Data Submission & State Mutation ---
        forms_with_actions = sum(1 for f in element_classification.get("forms", {}).get("items", []) if f.get("method") in ("POST", "PUT", "PATCH", "DELETE"))
        if forms_with_actions > 0:
            risk_score += min(15, forms_with_actions * 3)
            if forms_with_actions > 3:
                risk_areas["high"].append(f"{forms_with_actions} data-mutating forms detected — API validation and CSRF protection required")
            else:
                risk_areas["medium"].append("Data submission forms detected — validate input sanitization")

        # --- Navigation complexity ---
        nav_count = element_classification.get("navigation", {}).get("count", 0)
        link_count = element_classification.get("links", {}).get("count", 0)
        if nav_count > 3 and link_count > 20:
            risk_score += 5
            risk_areas["medium"].append(f"Complex site structure ({link_count} links) — cross-linking and broken link QA needed")

        # --- System Stability ---
        failed_pages = coverage.get("pages_failed", 0)
        if failed_pages > 0:
            risk_score += failed_pages * 5
            risk_areas["medium"].append(f"{failed_pages} page(s) failed to load — investigate 4xx/5xx errors")
            if failed_pages >= 3:
                risk_areas["high"].append(f"Multiple page failures ({failed_pages}) — site stability concern")

        # --- Accessibility ---
        no_alt = element_classification.get("images", {}).get("without_alt", 0)
        total_imgs = element_classification.get("images", {}).get("count", 0)
        if total_imgs > 0 and no_alt > total_imgs * 0.3:
            risk_score += 5
            risk_areas["low"].append(f"{no_alt}/{total_imgs} images missing alt text — accessibility compliance risk")

        # --- File uploads ---
        if element_classification.get("file_uploads", {}).get("count", 0) > 0:
            risk_score += 10
            risk_areas["high"].append("File upload fields detected — security validation required")

        # Normalize risk score to 0-100
        risk_score = min(risk_score, 100)

        # Determine overall risk level
        if risk_score >= 65:
            overall = "High"
        elif risk_score >= 35:
            overall = "Medium"
        else:
            overall = "Low"

        mitigation = []
        if risk_areas["critical"]:
            mitigation.append("Prioritize testing of critical flows: authentication, checkout, payment")
        if risk_areas["high"]:
            mitigation.append("Address high-risk areas before production deployment")
        if failed_pages > 0:
            mitigation.append("Fix all failing pages and re-crawl")
        if no_alt > 0:
            mitigation.append("Add alt text to images for accessibility compliance")
        mitigation.append("Run comprehensive test suite covering all identified flows")

        return {
            "overall_risk": overall,
            "risk_score": risk_score,
            "critical_areas": risk_areas["critical"],
            "high_risk_areas": risk_areas["high"],
            "medium_risk_areas": risk_areas["medium"],
            "low_risk_areas": risk_areas["low"],
            "all_risk_factors": risk_areas["critical"] + risk_areas["high"] + risk_areas["medium"] + risk_areas["low"],
            "mitigation_suggestions": mitigation,
        }

    # =========================================================================
    # VISUAL SITEMAP (Req 7)
    # =========================================================================

    def _build_visual_sitemap_v2(self, site_discovery):
        pages = site_discovery.get("pages", [])
        edges = site_discovery.get("edges", [])
        pages_by_url = {p["url"]: p for p in pages}

        # Build tree
        root = None
        children_map = {}

        for edge in edges:
            src = edge["from"]
            dst = edge["to"]
            if src in pages_by_url and dst in pages_by_url:
                children_map.setdefault(src, set()).add(dst)

        # Build hierarchical sitemap
        def build_node(url, depth=0, max_depth=4):
            page = pages_by_url.get(url)
            if not page or depth > max_depth:
                return None
            children = []
            for child_url in children_map.get(url, set()):
                child_node = build_node(child_url, depth + 1, max_depth)
                if child_node:
                    children.append(child_node)
            return {
                "name": page.get("human_name", page.get("title", "Page")),
                "url": url,
                "role": page.get("role", "Page"),
                "depth": depth,
                "status": "success" if page.get("status_code") and page["status_code"] < 400 else "error" if page.get("role") == "Error" else "unknown",
                "children": sorted(children, key=lambda x: (-x.get("depth", 0), x.get("name", ""))),
            }

        # Build from start URL
        start_url = site_discovery.get("start_url", "")
        root_node = build_node(start_url, 0, 6)

        # Fallback: build flat list if no edges
        if not root_node or not root_node.get("children"):
            flat_tree = []
            added = set()
            for p in sorted(pages, key=lambda x: (-x.get("priority", 0), x.get("depth", 0))):
                if p["url"] not in added:
                    added.add(p["url"])
                    flat_tree.append({
                        "name": p.get("human_name", p.get("title", "Page")),
                        "url": p["url"],
                        "role": p.get("role", "Page"),
                        "depth": p.get("depth", 0),
                        "status": "success" if p.get("status_code") and p["status_code"] < 400 else "error" if p.get("role") == "Error" else "unknown",
                        "children": [],
                    })
            return flat_tree

        return [root_node]

    # =========================================================================
    # CRITICAL FLOW DETECTION (Req 6)
    # =========================================================================

    def _detect_critical_flows(self, site_discovery, element_classification, analysis):
        pages = site_discovery.get("pages", [])
        roles_found = set(p.get("role") for p in pages)

        flows = []

        # 1. Identity & Authentication Flow
        auth_roles = [r for r in roles_found if any(kw in r.lower() for kw in ["login", "register", "auth", "sign"])]
        if auth_roles or any(b.get("type") == "Authentication" for b in element_classification.get("buttons", {}).get("items", [])):
            flows.append({
                "name": "Identity & Authentication",
                "steps": ["Navigate to Auth", "Provide Credentials", "Submit", "Verify Session"],
                "severity": "Critical",
                "reason": "Gatekeeper to secure functionality — highly sensitive",
            })

        # 2. Transaction / Commerce Flow
        transaction_roles = [r for r in roles_found if any(kw in r.lower() for kw in ["transaction", "pricing", "plan", "billing"])]
        if transaction_roles or any(b.get("type") == "Purchase" for b in element_classification.get("buttons", {}).get("items", [])):
            flows.append({
                "name": "Transactional Flow",
                "steps": ["Select Item/Plan", "Review Selection", "Provide Details", "Confirm Transaction"],
                "severity": "Critical",
                "reason": "Direct impact on conversion or business revenue",
            })

        # 3. Data Entry / Lead Capture Flow
        contact_roles = [r for r in roles_found if any(kw in r.lower() for kw in ["contact", "support", "demo", "lead"])]
        if contact_roles or element_classification.get("forms", {}).get("count", 0) > 0:
            flows.append({
                "name": "Data Submission & Lead Capture",
                "steps": ["Locate Form", "Input Valid Data", "Submit", "Verify Acknowledgement"],
                "severity": "High",
                "reason": "Core mechanism for user feedback and data collection",
            })

        # 4. Search & Discovery Flow
        if element_classification.get("inputs", {}).get("types", {}).get("search", 0) > 0 or any("search" in r.lower() for r in roles_found):
            flows.append({
                "name": "Search & Discovery",
                "steps": ["Enter Query", "Apply Filters", "View Results", "Select Relevant Result"],
                "severity": "High",
                "reason": "Primary content navigation path",
            })

        # 5. Account Management
        if any(kw in r.lower() for r in roles_found for kw in ["dashboard", "profile", "setting", "account", "admin"]):
            flows.append({
                "name": "Account Management",
                "steps": ["Access Dashboard/Profile", "Modify Settings", "Save Changes", "Verify Updates"],
                "severity": "High",
                "reason": "User configuration and personalization area",
            })

        if not flows:
            top_roles = [r for r in roles_found if r not in ("Error", "Homepage", "Content Page")][:3]
            for role in top_roles:
                flows.append({
                    "name": f"{role} Flow",
                    "steps": ["Navigate", f"Interact with {role}", "Complete Action"],
                    "severity": "Medium",
                    "reason": f"Dynamically identified significant business area: {role}",
                })

        return flows

    # =========================================================================
    # USER JOURNEY DISCOVERY (Req 5)
    # =========================================================================

    def _auto_discover_journeys_v2(self, site_discovery, element_classification):
        pages = site_discovery.get("pages", [])
        edges = site_discovery.get("edges", [])
        pages_by_url = {p["url"]: p for p in pages}

        # Build adjacency for graph traversal
        graph = {}
        for edge in edges:
            src, dst = edge["from"], edge["to"]
            if src in pages_by_url and dst in pages_by_url:
                graph.setdefault(src, []).append(dst)

        journeys = {}

        # Detect primary journey: longest path from homepage
        start_url = site_discovery.get("start_url", "")
        if start_url in pages_by_url:
            longest_path = self._dfs_longest_path(start_url, graph, pages_by_url, set(), 0, 6)
            if len(longest_path) >= 2:
                path_pages = [pages_by_url[u] for u in longest_path if u in pages_by_url]
                journeys["core_user_path"] = [
                    {"step": p.get("human_name", p.get("title", "Page")), "role": p.get("role", ""), "url": p.get("url", "")}
                    for p in path_pages
                ]

        # Authentication journey
        auth_pages = [p for p in pages if any(kw in p.get("role", "").lower() for kw in ["login", "register", "auth"])]
        if auth_pages:
            auth_path = self._dfs_longest_path(auth_pages[0]["url"], graph, pages_by_url, set(), 0, 5)
            auth_path_pages = [pages_by_url[u] for u in auth_path if u in pages_by_url]
            if auth_path_pages:
                journeys["identity_and_access"] = [
                    {"step": p.get("human_name", p.get("title", "Auth Page")), "role": p.get("role", ""), "url": p.get("url", "")}
                    for p in auth_path_pages
                ]

        # Transaction / Conversion journey
        conversion_roles = {"Transaction", "Listing Page", "Detail Page", "Pricing", "Dashboard"}
        conversion_pages = [p for p in pages if p.get("role") in conversion_roles]
        if conversion_pages:
            purchase_path = self._dfs_longest_path(conversion_pages[0]["url"], graph, pages_by_url, set(), 0, 5)
            purchase_path_pages = [pages_by_url[u] for u in purchase_path if u in pages_by_url]
            if purchase_path_pages:
                journeys["conversion_flow"] = [
                    {"step": p.get("human_name", p.get("title", "Conversion Page")), "role": p.get("role", ""), "url": p.get("url", "")}
                    for p in purchase_path_pages
                ]

        # Navigation journey: breadth-first from start
        if start_url in pages_by_url:
            visited = {start_url}
            queue = [start_url]
            bfs_path = []
            while queue and len(bfs_path) < 6:
                current = queue.pop(0)
                bfs_path.append(current)
                for neighbor in graph.get(current, []):
                    if neighbor not in visited and neighbor in pages_by_url:
                        visited.add(neighbor)
                        queue.append(neighbor)
                bfs_path = list(dict.fromkeys(bfs_path))
            bfs_path_pages = [pages_by_url[u] for u in bfs_path if u in pages_by_url]
            if len(bfs_path_pages) >= 2:
                journeys["general_discovery"] = [
                    {"step": p.get("human_name", p.get("title", "Page")), "role": p.get("role", ""), "url": p.get("url", "")}
                    for p in bfs_path_pages
                ]

        return journeys

    def _dfs_longest_path(self, url, graph, pages_by_url, visited, depth, max_depth=6):
        if depth >= max_depth or url not in graph or url in visited:
            return [url] if url in pages_by_url else []
        visited.add(url)
        longest = [url] if url in pages_by_url else []
        for neighbor in graph.get(url, []):
            if neighbor not in visited and neighbor in pages_by_url:
                subpath = self._dfs_longest_path(neighbor, graph, pages_by_url, visited.copy(), depth + 1, max_depth)
                candidate = [url] + subpath if url in pages_by_url else subpath
                if len(candidate) > len(longest):
                    longest = candidate
        return longest

    # =========================================================================
    # AI INSIGHTS (Req 8+9)
    # =========================================================================

    def _build_ai_insights_v2(self, analysis, coverage, classification, site_discovery, critical_flows):
        ai_insights = analysis.get("ai_insights", {})

        insights = []
        qa_risks = []
        high_risk_areas = []

        # Flow-based insights
        for flow in critical_flows:
            flow_name = flow.get("name", "")
            steps = flow.get("steps", [])
            severity = flow.get("severity", "Medium")
            if severity == "Critical":
                high_risk_areas.append(flow_name)
                qa_risks.append(f"Critical business flow '{flow_name}' needs immediate automated coverage.")

        test_areas = []
        if classification.get("forms", {}).get("count", 0) > 0:
            test_areas.append("Data Submission & Input Validation")
        if high_risk_areas:
            test_areas.append("Critical Path Testing")
        if classification.get("payment_elements", 0) > 0:
            test_areas.append("Payment Gateway Integration")
        if classification.get("auth_forms", 0) > 0:
            test_areas.append("Authentication & Session Management")
            
        if not test_areas:
            test_areas = ["Core Functional Workflows", "Navigation & Layout", "Content Integrity"]

        test_types = ["Functional Testing", "Regression Testing"]
        if classification.get("images", {}).get("without_alt", 0) > 0:
            test_types.append("Accessibility Testing (WCAG)")
        if classification.get("payment_elements", 0) > 0 or classification.get("auth_forms", 0) > 0:
            test_types.append("Security & Penetration Testing")
        if classification.get("images", {}).get("count", 0) > 20 or coverage.get("total_elements_analyzed", 0) > 1000:
            test_types.append("Performance & Load Testing")

        input_types = classification.get("inputs", {}).get("types", {})
        password_count = input_types.get("password", 0)
        email_count = input_types.get("email", 0)
        if password_count > 0:
            high_risk_areas.append("Login/Authentication")
        if email_count > 0:
            insights.append("• Email inputs present — validate format handling")

        # Search insights
        search_count = input_types.get("search", 0)
        if search_count > 0:
            insights.append("• Search contains multiple filter combinations — edge case testing needed")
            if "Search" not in high_risk_areas:
                high_risk_areas.append("Search")

        # Commerce insights
        if any("Checkout" in c.get("name", "") or "Purchase" in c.get("name", "") for c in critical_flows):
            insights.append("• Checkout is highest risk area — payment/revenue critical path")
            if "Checkout" not in high_risk_areas:
                high_risk_areas.append("Checkout")

        # Image performance
        img_count = classification.get("images", {}).get("count", 0)
        if img_count > 10:
            insights.append(f"• Heavy image assets ({img_count} images) may impact page load performance")

        # Form validation insights
        required_inputs = sum(1 for i in classification.get("inputs", {}).get("items", []) if i.get("required"))
        if required_inputs > 0:
            insights.append(f"• {required_inputs} required input(s) detected — form validation complexity")

        # Navigation insight
        nav_count = classification.get("navigation", {}).get("count", 0)
        link_count = classification.get("links", {}).get("count", 0)
        if nav_count > 2 or link_count > 30:
            insights.append(f"• Complex site structure ({link_count} links, {nav_count} nav components) — thorough link testing recommended")

        # Crawl quality insight
        crawl_quality = site_discovery.get("crawl_quality", "full")
        if crawl_quality == "limited":
            insights.append("• Crawl limited by bot protection — verify SPA routes and robots.txt")
        elif crawl_quality == "partial":
            insights.append("• Some pages could not be crawled — check server stability and auth requirements")

        # Coverage insight
        coverage_pct = coverage.get("coverage_percentage", 0)
        if coverage_pct < 50:
            insights.append(f"• Coverage is low ({coverage_pct}%) — consider expanding test surface")
        elif coverage_pct >= 90:
            insights.append(f"• Strong coverage ({coverage_pct}%) — focus on edge cases and negative testing")

        # High-risk areas integration
        for area in ai_insights.get("high_risk_areas", []):
            if area not in high_risk_areas:
                high_risk_areas.append(area)

        return {
            "findings": insights[:15],
            "high_risk_areas": high_risk_areas[:8],
            "critical_user_journeys": ai_insights.get("critical_user_journeys", []),
            "potential_failure_points": ai_insights.get("potential_failure_points", []),
            "accessibility_concerns": ai_insights.get("accessibility_concerns", []),
            "performance_concerns": ai_insights.get("performance_concerns", []),
            "input_summary": f"{required_inputs} required inputs, {email_count} email fields, {password_count} password fields",
            "form_summary": f"{classification.get('forms', {}).get('count', 0)} forms, {classification.get('dropdowns', {}).get('count', 0)} dropdowns",
            "images_missing_alt": classification.get("images", {}).get("without_alt", 0),
            "inputs_missing_labels": 0,
            "total_pages_with_errors": coverage.get("pages_failed", 0),
        }

    # =========================================================================
    # EXECUTIVE QA SUMMARY (Req 11)
    # =========================================================================

    def _build_qa_summary_v2(self, analysis, coverage, test_cases, risk_assessment, journeys, critical_flows):
        total_test_cases = sum(len(cases) for cases in test_cases.values())

        severity_counts = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
        for cat, cases in test_cases.items():
            for tc in cases:
                sev = tc.get("severity", "Medium")
                if sev in severity_counts:
                    severity_counts[sev] += 1

        critical_flow_names = [f.get("name", "") for f in critical_flows if f.get("severity") in ("Critical", "High")]
        risk_level = risk_assessment.get("overall_risk", "Medium")
        coverage_pct = coverage.get("coverage_percentage", 0)

        # Priority logic
        if risk_level == "High" or coverage_pct < 40:
            priority = "Immediate — Critical Flows"
            priority_detail = "Transactional and Conversions" if any("transaction" in n.lower() or "conversion" in n.lower() for n in critical_flow_names) else \
                              "Authentication and Identity" if any("auth" in n.lower() or "ident" in n.lower() for n in critical_flow_names) else \
                              "All Critical Paths"
        elif risk_level == "Medium" or coverage_pct < 70:
            priority = "High — Next Sprint"
            priority_detail = "Authentication and Search flows" if any("ident" in n.lower() or "search" in n.lower() for n in critical_flow_names) else \
                              "Critical Business Flows"
        else:
            priority = "Normal — Schedule as needed"
            priority_detail = "Standard regression testing"

        verdicts = {
            "High": "High risk — comprehensive testing required before release. Focus on authentication, purchase flows, and security.",
            "Medium": "Moderate risk — focus on critical flows and high-severity issues. Schedule remaining tests for next cycle.",
            "Low": "Low risk — standard testing is sufficient. No critical blockers detected.",
        }
        verdict = verdicts.get(risk_level, "Analysis completed — review findings for release readiness.")

        return {
            "website_type": analysis.get("website_type", "Unknown"),
            "coverage_percentage": coverage_pct,
            "risk_score": risk_assessment.get("risk_score", 0),
            "total_pages_discovered": coverage.get("total_pages_discovered", 0),
            "total_test_cases": total_test_cases,
            "test_cases_by_severity": severity_counts,
            "test_cases_by_category": {cat: len(cases) for cat, cases in test_cases.items()},
            "critical_flows": critical_flow_names,
            "critical_areas": risk_assessment.get("critical_areas", []),
            "high_risk_areas": risk_assessment.get("high_risk_areas", []),
            "risk_level": risk_level,
            "recommended_test_priority": priority,
            "priority_detail": priority_detail,
            "overall_verdict": verdict,
        }

    # =========================================================================
    # FLOW DISCOVERY ENHANCEMENT
    # =========================================================================

    def _enhance_journeys_with_pages(self, journeys, site_discovery):
        pages = site_discovery.get("pages", [])
        pages_by_role = {}
        for p in pages:
            role = p.get("role", "Content Page")
            pages_by_role.setdefault(role, []).append(p)

        enhanced = []
        for journey in journeys:
            steps = journey.get("steps", [])
            mapped_steps = []
            for step in steps:
                best = self._find_best_page_for_step(step, pages_by_role, pages)
                mapped_steps.append({
                    "step_name": step,
                    "matched_page_url": best.get("url", "") if best else "",
                    "matched_page_title": best.get("title", "") if best else "",
                    "matched_page_role": best.get("role", "") if best else "",
                })
            enhanced.append({
                "name": journey.get("name", "Unnamed Journey"),
                "steps": steps,
                "mapped_steps": mapped_steps,
                "page_count": len(mapped_steps),
                "has_successful_pages": any(s.get("matched_page_url") for s in mapped_steps),
            })

        if not enhanced and pages:
            auto_journeys = self._auto_discover_journeys(pages, site_discovery)
            enhanced.extend(auto_journeys)

        return enhanced

    def _find_best_page_for_step(self, step_name, pages_by_role, all_pages):
        step_lower = step_name.lower()
        if step_name in pages_by_role and pages_by_role[step_name]:
            return pages_by_role[step_name][0]
        for role, ps in pages_by_role.items():
            if role.lower() in step_lower or step_lower in role.lower():
                return ps[0]
        for p in all_pages:
            title = (p.get("title") or "").lower()
            url = (p.get("url") or "").lower()
            if any(kw in title or kw in url for kw in step_lower.split()):
                return p
        return None

    def _auto_discover_journeys(self, pages, site_discovery):
        edges = site_discovery.get("edges", [])
        pages_by_url = {p["url"]: p for p in pages}
        graph = {}
        for edge in edges:
            src, dst = edge["from"], edge["to"]
            if src in pages_by_url and dst in pages_by_url:
                graph.setdefault(src, []).append(dst)

        start_pages = [p for p in pages if p.get("depth", 99) <= 1]
        discovered = []
        seen_paths = set()
        for sp in start_pages:
            url = sp["url"]
            path = self._dfs_longest_path(url, graph, pages_by_url, set(), 0)
            if len(path) >= 2:
                pk = "->".join(path)
                if pk not in seen_paths:
                    seen_paths.add(pk)
                    pp = [pages_by_url[u] for u in path if u in pages_by_url]
                    discovered.append({
                        "name": f"{sp.get('role', 'Start')} to {pp[-1].get('role', 'End')}",
                        "steps": [p.get("role", p.get("title", "Page")) for p in pp],
                        "mapped_steps": [{"step_name": p.get("role", p.get("title", "Page")), "matched_page_url": p.get("url", ""), "matched_page_title": p.get("title", ""), "matched_page_role": p.get("role", "")} for p in pp],
                        "page_count": len(pp),
                        "has_successful_pages": all(p.get("status_code") and p["status_code"] < 400 for p in pp),
                        "auto_discovered": True,
                    })
        return discovered[:5]

    # =========================================================================
    # TEST CASE EXTRACTION
    # =========================================================================

    def _extract_test_cases_with_severity(self, analysis):
        test_cases = analysis.get("test_cases", {})
        categories = {"functional": [], "edge": [], "negative": [], "accessibility": [], "security": [], "performance": []}

        for cat in categories:
            raw_cases = test_cases.get(cat, [])
            normalized = []
            for tc in raw_cases:
                if isinstance(tc, dict):
                    normalized.append({
                        "id": tc.get("id", f"{cat.upper()}_{len(normalized)+1:03d}"),
                        "title": tc.get("title", tc.get("test", "Generated test case")),
                        "category": cat,
                        "severity": tc.get("severity", tc.get("priority", "Medium")),
                        "priority": tc.get("priority", "Medium"),
                        "steps": tc.get("steps", [tc.get("description", "Navigate and verify")]),
                        "expected": tc.get("expected", "System behaves correctly"),
                    })
                else:
                    normalized.append({
                        "id": f"{cat.upper()}_{len(normalized)+1:03d}",
                        "title": str(tc),
                        "category": cat,
                        "severity": "Medium",
                        "priority": "Medium",
                        "steps": [f"Run {cat} test: {tc}"],
                        "expected": "System behaves correctly",
                    })
            categories[cat] = normalized

        return categories

    def _flatten_test_cases(self, test_case_details):
        flat = []
        for category, cases in test_case_details.items():
            for tc in cases:
                flat.append({
                    "id": tc.get("id", ""),
                    "title": tc.get("title", ""),
                    "category": category,
                    "severity": tc.get("severity", "Medium"),
                    "priority": tc.get("priority", "Medium"),
                    "steps": tc.get("steps", []),
                    "expected": tc.get("expected", ""),
                })
        return flat

    # =========================================================================
    # AI ANALYSIS
    # =========================================================================

    def analyze_with_ai(self, metadata):
        prompt = f"""You are a senior QA architect and web analyst analyzing a real website.

Return ONLY valid JSON. No markdown.

Website metadata:
{json.dumps(metadata, indent=2)}

Required JSON shape (return ONLY this object, no extra text):
{{
  "website_type": "string (Detect dynamically. E.g., SaaS, E-Commerce, Developer Platform, Blog, Banking, Enterprise, etc.)",
  "website_confidence": number (0-100),
  "detected_categories": {{"category": confidence_score}},
  "primary_business_objective": "string",
  "critical_flows": ["string"],
  "main_user_journeys": [{{"name": "string", "steps": ["string"]}}],
  "critical_paths": ["string"],
  "high_risk_areas": ["string"],
  "discovered_journeys": [{{"name": "string", "steps": ["string"], "category": "string"}}],
  "suggested_tests": ["string"],
  "test_cases": {{
    "functional": [{{"id": "string", "title": "string", "severity": "string", "steps": ["string"], "expected": "string"}}],
    "edge": [{{"id": "string", "title": "string", "severity": "string", "steps": ["string"], "expected": "string"}}],
    "negative": [{{"id": "string", "title": "string", "severity": "string", "steps": ["string"], "expected": "string"}}],
    "accessibility": [{{"id": "string", "title": "string", "severity": "string", "steps": ["string"], "expected": "string"}}],
    "security": [{{"id": "string", "title": "string", "severity": "string", "steps": ["string"], "expected": "string"}}],
    "performance": [{{"id": "string", "title": "string", "severity": "string", "steps": ["string"], "expected": "string"}}]
  }},
  "ai_insights": {{
    "high_risk_areas": ["string"],
    "critical_user_journeys": ["string"],
    "potential_failure_points": ["string"],
    "accessibility_concerns": ["string"],
    "performance_concerns": ["string"]
  }},
  "qa_summary": {{
    "website_type": "string",
    "coverage_percentage": number,
    "total_test_cases": number,
    "critical_flows": ["string"],
    "risk_level": "string",
    "recommended_test_priority": "string",
    "overall_verdict": "string"
  }},
  "risk_assessment": {{
    "overall_risk_level": "string",
    "risk_factors": ["string"],
    "mitigation_suggestions": ["string"]
  }}
}}
"""

        try:
            from app.services.groq_service import client
            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "You are a senior QA architect. Return only valid JSON with no markdown."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0,
            )
            content = response.choices[0].message.content
            parsed = json.loads(self._clean_json(content))
            return self._normalize_analysis(parsed, metadata)
        except Exception as e:
            fallback = self._heuristic_analysis(metadata)
            fallback["ai_error"] = str(e)
            return fallback

    def _normalize_analysis(self, parsed, metadata):
        fallback = self._heuristic_analysis(metadata)
        test_cases = parsed.get("test_cases", {})
        for cat in ["functional", "edge", "negative", "accessibility", "security", "performance"]:
            for tc in test_cases.get(cat, []):
                if "severity" not in tc or not tc["severity"]:
                    tc["severity"] = tc.get("priority", "Medium")
                if "id" not in tc or not tc["id"]:
                    tc["id"] = f"{cat.upper()}_{test_cases[cat].index(tc)+1:03d}"
        return {
            "website_type": parsed.get("website_type") or fallback["website_type"],
            "website_confidence": parsed.get("website_confidence", 70),
            "detected_categories": parsed.get("detected_categories", {parsed.get("website_type", "Other"): 70}),
            "primary_business_objective": parsed.get("primary_business_objective") or fallback["primary_business_objective"],
            "critical_flows": parsed.get("critical_flows") or fallback["critical_flows"],
            "main_user_journeys": parsed.get("main_user_journeys", []),
            "critical_paths": parsed.get("critical_paths") or fallback["critical_paths"],
            "high_risk_areas": parsed.get("high_risk_areas") or fallback["high_risk_areas"],
            "suggested_tests": parsed.get("suggested_tests") or fallback["suggested_tests"],
            "discovered_journeys": parsed.get("discovered_journeys", []),
            "test_cases": {cat: test_cases.get(cat, []) for cat in ["functional", "edge", "negative", "accessibility", "security", "performance"]},
            "ai_insights": parsed.get("ai_insights", {"high_risk_areas": fallback["high_risk_areas"], "critical_user_journeys": [], "potential_failure_points": [], "accessibility_concerns": [], "performance_concerns": []}),
            "qa_summary": parsed.get("qa_summary", {"website_type": fallback["website_type"], "coverage_percentage": 0, "total_test_cases": 0, "critical_flows": fallback["critical_flows"], "risk_level": "Unknown", "recommended_test_priority": "Normal", "overall_verdict": "Analysis completed with heuristic fallback"}),
            "risk_assessment": parsed.get("risk_assessment", {
                "overall_risk_level": "Medium",
                "risk_factors": fallback["high_risk_areas"],
                "mitigation_suggestions": ["Run comprehensive test suite"]
            }),
        }

    def _heuristic_analysis(self, metadata):
        title = (metadata.get("title") or "").lower()
        domain = (metadata.get("domain") or "").lower()
        headings = " ".join(metadata.get("headings", []) or []).lower()
        buttons = " ".join(
            (b.get("text") or "") for b in (metadata.get("buttons") or [])
        ).lower()
        contents = title + " " + domain + " " + headings + " " + buttons

        website_type = "Other"
        confidence = 60
        categories = {}

        ecom_kw = ["shop", "buy", "cart", "product", "price", "order", "store", "checkout"]
        saas_kw = ["login", "sign", "dashboard", "pricing", "app", "platform", "workspace"]
        bank_kw = ["bank", "finance", "account", "loan", "mortgage", "credit", "secure"]
        health_kw = ["health", "patient", "doctor", "clinic", "hospital", "medical", "care"]
        edu_kw = ["course", "learn", "education", "school", "university", "class", "study"]
        gov_kw = ["government", "agency", "public", "service", ".gov", "official"]
        social_kw = ["social", "share", "connect", "friend", "community", "network"]
        news_kw = ["news", "article", "blog", "press", "media", "journal", "report"]
        portfolio_kw = ["portfolio", "work", "project", "showcase", "creative", "design"]
        travel_kw = ["travel", "hotel", "booking", "flight", "trip", "destination", "tour"]
        food_kw = ["food", "restaurant", "menu", "delivery", "order", "eat", "recipe"]
        marketplace_kw = ["marketplace", "seller", "listing", "browse", "category", "deal"]

        if any(kw in contents for kw in ecom_kw):
            website_type = "E-Commerce"
            confidence = 85
        elif any(kw in contents for kw in saas_kw):
            website_type = "SaaS"
            confidence = 82
        elif any(kw in contents for kw in bank_kw):
            website_type = "Banking"
            confidence = 88
        elif any(kw in contents for kw in health_kw):
            website_type = "Healthcare"
            confidence = 85
        elif any(kw in contents for kw in edu_kw):
            website_type = "Education"
            confidence = 83
        elif any(kw in contents for kw in gov_kw):
            website_type = "Government"
            confidence = 90
        elif any(kw in contents for kw in social_kw):
            website_type = "Social Media"
            confidence = 80
        elif any(kw in contents for kw in news_kw):
            website_type = "News"
            confidence = 78
        elif any(kw in contents for kw in portfolio_kw):
            website_type = "Portfolio"
            confidence = 75
        elif any(kw in contents for kw in travel_kw):
            website_type = "Travel"
            confidence = 82
        elif any(kw in contents for kw in food_kw):
            website_type = "Food Delivery"
            confidence = 83
        elif any(kw in contents for kw in marketplace_kw):
            website_type = "Marketplace"
            confidence = 84

        all_categories = [
            ("E-Commerce", ecom_kw), ("SaaS", saas_kw), ("Banking", bank_kw),
            ("Healthcare", health_kw), ("Education", edu_kw), ("Government", gov_kw),
            ("Social Media", social_kw), ("News", news_kw), ("Portfolio", portfolio_kw),
            ("Travel", travel_kw), ("Food Delivery", food_kw), ("Marketplace", marketplace_kw),
        ]
        for cat, kw_list in all_categories:
            score = sum(2 for kw in kw_list if kw in contents)
            if score > 0:
                categories[cat] = min(score * 10 + 30, 95)

        business_objective_map = {
            "E-Commerce": "Sell products/services online and drive revenue",
            "SaaS": "Provide software service and drive subscriptions",
            "Banking": "Provide financial services and secure transactions",
            "Healthcare": "Deliver healthcare information and patient services",
            "Education": "Provide educational content and learning experiences",
            "Government": "Deliver public services and information",
            "Social Media": "Enable social interaction and content sharing",
            "News": "Deliver news and media content",
            "Portfolio": "Showcase work and attract opportunities",
            "Travel": "Facilitate travel booking and trip planning",
            "Food Delivery": "Enable food ordering and delivery",
            "Marketplace": "Connect buyers and sellers in a digital marketplace",
        }

        return {
            "website_type": website_type,
            "website_confidence": confidence,
            "detected_categories": categories,
            "primary_business_objective": business_objective_map.get(website_type, "Provide web services"),
            "critical_flows": ["Authentication", "Search", "Content Discovery"],
            "main_user_journeys": [{"name": "Browse", "steps": ["Home", "Content", "Action"]}],
            "critical_paths": ["Login", "Search", "Contact"],
            "high_risk_areas": ["Authentication"],
            "suggested_tests": ["Verify page loads", "Test navigation", "Check forms"],
            "discovered_journeys": [],
            "test_cases": {
                "functional": [{"id": "FUNC_001", "title": "Verify page loads successfully", "severity": "High", "steps": ["Navigate to URL", "Wait for load"], "expected": "Page loads with no errors"}],
                "edge": [{"id": "EDGE_001", "title": "Test with empty inputs", "severity": "Medium", "steps": ["Navigate", "Submit empty form"], "expected": "Validation shown"}],
                "negative": [{"id": "NEG_001", "title": "Test invalid URL paths", "severity": "Medium", "steps": ["Navigate to invalid URL"], "expected": "404 or redirect"}],
                "accessibility": [{"id": "A11Y_001", "title": "Check heading hierarchy", "severity": "Medium", "steps": ["Audit headings"], "expected": "Proper h1-h6 structure"}],
                "security": [{"id": "SEC_001", "title": "Check form CSRF", "severity": "High", "steps": ["Inspect forms"], "expected": "CSRF tokens present"}],
                "performance": [{"id": "PERF_001", "title": "Measure TTFB", "severity": "Low", "steps": ["Measure load time"], "expected": "Under 3s"}],
            },
            "ai_insights": {
                "high_risk_areas": ["Authentication"],
                "critical_user_journeys": [],
                "potential_failure_points": [],
                "accessibility_concerns": [],
                "performance_concerns": [],
            },
            "qa_summary": {
                "website_type": website_type,
                "coverage_percentage": 0,
                "total_test_cases": 6,
                "critical_flows": ["Authentication"],
                "risk_level": "Medium",
                "recommended_test_priority": "Normal",
                "overall_verdict": "Heuristic analysis completed. AI-powered analysis failed; results are approximate.",
            },
            "risk_assessment": {
                "overall_risk_level": "Medium",
                "risk_factors": ["Authentication present"],
                "mitigation_suggestions": ["Run comprehensive test suite"],
            },
        }

    def _clean_json(self, content):
        content = re.sub(r"```(?:json)?\s*", "", content)
        content = content.strip()
        return content

    def _persist_result(self, result):
        import json, os, datetime
        from pathlib import Path
        reports_dir = Path("data/website_understanding")
        reports_dir.mkdir(parents=True, exist_ok=True)
        ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        domain = result.get("url", "unknown").replace("https://", "").replace("http://", "").replace("/", "_")
        fname = f"{domain}_{ts}.json"
        fpath = reports_dir / fname
        with open(fpath, "w") as f:
            json.dump(result, f, indent=2, default=str)
        return {"path": str(fpath), "filename": fname}

    def _normalize_url(self, url, base_url):
        if not url or url.startswith("javascript:") or url.startswith("mailto:") or url.startswith("tel:"):
            return None
        if url.startswith("#"):
            return None
        joined = urljoin(base_url, url)
        joined, _ = urldefrag(joined)
        if not joined.startswith("http"):
            return None
        return joined

    def _page_links(self, page, current_url, start_domain):
        try:
            return page.evaluate(f"""() => {{
                const base = '{current_url}';
                const domain = '{start_domain}';
                const anchors = Array.from(document.querySelectorAll('a[href]'));
                const links = [];
                for (const a of anchors) {{
                    try {{
                        const href = new URL(a.getAttribute('href'), base).href;
                        if (href.startsWith('http') && new URL(href).hostname === domain && !href.includes('#') && !href.startsWith('javascript:')) {{
                            links.push({{
                                href: href,
                                text: (a.innerText || '').trim().substring(0, 100)
                            }});
                        }}
                    }} catch(e) {{}}
                }}
                return links.slice(0, 100);
            }}""")
        except Exception:
            return []

    def _page_role(self, url, title, links, headings):
        url_lower = url.lower()
        title_lower = title.lower()

        if any(kw in url_lower for kw in ["login", "signin", "auth"]):
            return "Login"
        if any(kw in url_lower for kw in ["register", "signup", "join"]):
            return "Register"
        if any(kw in url_lower for kw in ["cart", "basket", "checkout", "billing", "pay"]):
            return "Transaction"
        if any(kw in url_lower for kw in ["product", "item", "service"]) or len(url_lower.split("-")) > 3:
            return "Detail Page"
        if any(kw in url_lower for kw in ["category", "shop", "store", "collection", "explore", "browse"]):
            return "Listing Page"
        if any(kw in url_lower for kw in ["search", "query", "find"]):
            return "Search Results"
        if any(kw in url_lower for kw in ["dashboard", "portal", "panel", "admin", "app"]):
            return "Dashboard"
        if any(kw in url_lower for kw in ["profile", "user", "account", "setting", "preference"]):
            return "Account Management"
        if any(kw in url_lower for kw in ["contact", "support", "help", "faq", "demo"]):
            return "Support/Contact"
        if any(kw in url_lower for kw in ["blog", "article", "news", "post", "press"]):
            return "Article/Blog"
        if any(kw in url_lower for kw in ["pricing", "plan", "subscribe"]):
            return "Pricing"
        if any(kw in url_lower for kw in ["doc", "guide", "manual", "reference"]):
            return "Documentation"
        if url == "/" or not url_lower.split("/")[-1]:
            return "Homepage"
        return "Content Page"

    def _texts(self, page, selector, limit=20):
        try:
            return page.evaluate(f"""() => {{
                const els = Array.from(document.querySelectorAll('{selector}'));
                return els.slice(0, {limit}).map(el => el.innerText.trim().substring(0, 150));
            }}""")
        except Exception:
            return []

    def _elements(self, page, selector, expr, limit=50):
        try:
            return page.evaluate(f"""() => {{
                const mapper = {expr};
                const els = Array.from(document.querySelectorAll('{selector}'));
                return els.slice(0, {limit}).map(el => mapper(el)).filter(Boolean);
            }}""")
        except Exception:
            return []

    def _meta_description(self, page):
        try:
            return page.evaluate("""() => {
                const el = document.querySelector('meta[name="description"], meta[property="og:description"]');
                return el ? el.getAttribute('content') || '' : '';
            }""")
        except Exception:
            return ""

    def _page_controls_summary(self, page):
        try:
            return page.evaluate("""() => {
                return {
                    total_buttons: document.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"]').length,
                    total_links: document.querySelectorAll('a').length,
                    total_inputs: document.querySelectorAll('input:not([type="hidden"]), textarea, select').length,
                    total_forms: document.querySelectorAll('form').length,
                };
            }""")
        except Exception:
            return {"total_buttons": 0, "total_links": 0, "total_inputs": 0, "total_forms": 0}

    def _depth_from_url(self, url):
        parsed = urlparse(url)
        path = parsed.path.strip("/")
        if not path:
            return 0
        return len(path.split("/"))

    def _page_priority(self, role):
        high_priority = {"Homepage": 10, "Login": 9, "Register": 9, "Cart": 8, "Checkout": 9, "Dashboard": 8, "Search Results": 7}
        medium_priority = {"Product Detail": 7, "Product Listing": 6, "Profile": 6, "Settings": 5, "Orders": 6, "Pricing": 5}
        return high_priority.get(role, medium_priority.get(role, 3))

    def _element_inventory(self, metadata):
        return {k: len(metadata.get(k, [])) for k in ["buttons", "forms", "links", "inputs", "headings", "images", "tables", "nav_elements", "modals"]}

    def _sitemap_groups(self, pages):
        groups = {}
        for p in pages:
            role = p.get("role", "Other")
            groups.setdefault(role, []).append(p)
        return {k: len(v) for k, v in groups.items()}

    def _journey_map(self, pages):
        return [{"role": p.get("role", ""), "title": p.get("title", "")} for p in pages[:10]]

    def _coverage_targets(self, pages):
        return [p.get("url", "") for p in pages if p.get("status_code") and p["status_code"] < 400]

    def _prioritize_queue(self, queue):
        return queue[:200]

    def _detect_technologies(self, page, response=None):
        """Detect technologies used in the website"""
        try:
            details = page.evaluate("""() => {
                const results = [];
                // React
                if (window.React || document.querySelector('[data-reactroot], [data-reactid]') || window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
                    results.push({name: "React", category: "Frontend", confidence: 95, evidence: "React globals or data attributes found"});
                }
                // Next.js
                if (window.__NEXT_DATA__ || window.next || document.querySelector('script[src*="/_next/"]')) {
                    results.push({name: "Next.js", category: "Frontend", confidence: 96, evidence: "__NEXT_DATA__ script or /_next/ assets found"});
                }
                // Vue
                if (window.Vue || window.__VUE__ || document.querySelector('[data-v-app]') || document.querySelector('[data-v-]')) {
                    results.push({name: "Vue", category: "Frontend", confidence: 90, evidence: "Vue globals or data-v- attributes found"});
                }
                // Nuxt
                if (window.__NUXT__) {
                    results.push({name: "Nuxt", category: "Frontend", confidence: 96, evidence: "__NUXT__ global found"});
                }
                // Angular
                if (window.ng || document.querySelector('[ng-version]')) {
                    results.push({name: "Angular", category: "Frontend", confidence: 95, evidence: "ng-version attribute or ng global found"});
                }
                // Svelte
                if (window.__svelte || document.querySelector('[class^=svelte-]')) {
                    results.push({name: "Svelte", category: "Frontend", confidence: 90, evidence: "Svelte global or class prefix found"});
                }

                // Shopify
                if (window.Shopify || document.querySelector('script[src*="cdn.shopify.com"]')) {
                    results.push({name: "Shopify", category: "CMS", confidence: 100, evidence: "Shopify globals or CDN scripts found"});
                }
                // WordPress
                if (document.querySelector('meta[name="generator"][content*="WordPress"]') || document.querySelector('link[href*="wp-content"]') || document.querySelector('script[src*="wp-content"]')) {
                    results.push({name: "WordPress", category: "CMS", confidence: 100, evidence: "wp-content path or WordPress generator meta found"});
                }
                // Magento
                if (window.Mage || (window.requirejs && window.requirejs.s && window.requirejs.s.contexts && window.requirejs.s.contexts._ && window.requirejs.s.contexts._.config && window.requirejs.s.contexts._.config.baseUrl && window.requirejs.s.contexts._.config.baseUrl.indexOf('magento') !== -1)) {
                    results.push({name: "Magento", category: "CMS", confidence: 90, evidence: "Magento globals or RequireJS configuration found"});
                }
                // Drupal
                if (window.Drupal || document.querySelector('meta[name="generator"][content*="Drupal"]')) {
                    results.push({name: "Drupal", category: "CMS", confidence: 100, evidence: "Drupal global or generator meta found"});
                }
                // Wix
                if (window.wixBiSession || document.querySelector('meta[name="generator"][content*="Wix"]')) {
                    results.push({name: "Wix", category: "CMS", confidence: 100, evidence: "Wix globals or generator meta found"});
                }
                // Webflow
                if (document.querySelector('html[data-wf-site]')) {
                    results.push({name: "Webflow", category: "CMS", confidence: 100, evidence: "data-wf-site attribute on html tag found"});
                }

                // Tailwind
                const classNodes = document.querySelectorAll('[class]');
                let twCount = 0;
                let bsCount = 0;
                for (const node of classNodes) {
                    const cls = node.className;
                    if (typeof cls === 'string') {
                        if (cls.match(/\\b(tw-|flex-|bg-blue-|text-gray-)\\b/)) twCount++;
                        if (cls.match(/\\b(container|row|col-md-|btn-primary)\\b/)) bsCount++;
                    }
                }
                if (twCount > 5 && !document.querySelector('link[href*="bootstrap"]')) {
                     results.push({name: "Tailwind CSS", category: "Styling", confidence: 92, evidence: "Tailwind-like utility classes detected in DOM"});
                }
                // Bootstrap
                if (document.querySelector('link[href*="bootstrap"]') || window.bootstrap || bsCount > 5) {
                    results.push({name: "Bootstrap", category: "Styling", confidence: 95, evidence: "Bootstrap stylesheet, classes, or global found"});
                }
                // Material UI
                if (document.querySelector('[class*="Mui"]')) {
                    results.push({name: "Material UI", category: "Styling", confidence: 90, evidence: "Mui-prefixed classes found in DOM"});
                }
                // Chakra UI
                if (document.querySelector('[data-theme]') && document.querySelector('[class*="chakra-"]')) {
                    results.push({name: "Chakra UI", category: "Styling", confidence: 95, evidence: "Chakra-prefixed classes found in DOM"});
                }

                // Analytics
                if (window.gtag || document.querySelector('script[src*="gtag/js"]')) {
                    results.push({name: "Google Analytics (GA4)", category: "Analytics", confidence: 100, evidence: "gtag script or global found"});
                }
                if (window.google_tag_manager || document.querySelector('script[src*="gtm.js"]')) {
                    results.push({name: "Google Tag Manager", category: "Analytics", confidence: 100, evidence: "GTM script or global found"});
                }
                if (window.hj || document.querySelector('script[src*="hotjar"]')) {
                    results.push({name: "Hotjar", category: "Analytics", confidence: 100, evidence: "Hotjar script or global found"});
                }
                if (window.mixpanel) {
                    results.push({name: "Mixpanel", category: "Analytics", confidence: 100, evidence: "Mixpanel global found"});
                }
                if (window.analytics) {
                    results.push({name: "Segment", category: "Analytics", confidence: 100, evidence: "Segment analytics global found"});
                }
                if (window.fbq || document.querySelector('script[src*="fbevents.js"]')) {
                    results.push({name: "Facebook Pixel", category: "Analytics", confidence: 100, evidence: "fbq global or fbevents.js found"});
                }
                
                // Authentication
                if (window.firebase || document.querySelector('script[src*="firebase"]')) {
                    results.push({name: "Firebase Auth", category: "Authentication", confidence: 95, evidence: "Firebase script or global found"});
                }
                if (window.Auth0 || document.querySelector('script[src*="auth0"]')) {
                    results.push({name: "Auth0", category: "Authentication", confidence: 95, evidence: "Auth0 script or global found"});
                }
                if (document.querySelector('a[href*="oauth"]') || document.querySelector('form[action*="oauth"]')) {
                    results.push({name: "OAuth", category: "Authentication", confidence: 85, evidence: "OAuth endpoints detected"});
                }

                // Payments
                if (window.Stripe || document.querySelector('script[src*="js.stripe.com"]')) {
                    results.push({name: "Stripe", category: "Payments", confidence: 100, evidence: "Stripe script or global found"});
                }
                if (window.Razorpay || document.querySelector('script[src*="checkout.razorpay.com"]')) {
                    results.push({name: "Razorpay", category: "Payments", confidence: 100, evidence: "Razorpay script or global found"});
                }
                if (window.paypal || document.querySelector('script[src*="paypal.com"]')) {
                    results.push({name: "PayPal", category: "Payments", confidence: 100, evidence: "PayPal script or global found"});
                }
                return results;
            }""")
        except Exception:
            details = []

        if response:
            try:
                headers = {k.lower(): v.lower() for k, v in response.headers.items()}
                server = headers.get('server', '')
                powered_by = headers.get('x-powered-by', '')
                cookies = headers.get('set-cookie', '')

                if 'node' in powered_by or 'express' in powered_by:
                    details.append({"name": "Node.js", "category": "Backend", "confidence": 88, "evidence": f"X-Powered-By header: {powered_by}"})
                    if 'express' in powered_by:
                        details.append({"name": "Express", "category": "Backend", "confidence": 95, "evidence": "X-Powered-By header indicates Express"})
                if 'nestjs' in powered_by:
                    details.append({"name": "NestJS", "category": "Backend", "confidence": 95, "evidence": "X-Powered-By header indicates NestJS"})
                if 'django' in server or 'django' in powered_by or 'csrftoken' in cookies:
                    details.append({"name": "Django", "category": "Backend", "confidence": 90, "evidence": "Server/Powered-By headers or csrftoken cookie found"})
                if 'flask' in server or 'flask' in powered_by:
                    details.append({"name": "Flask", "category": "Backend", "confidence": 90, "evidence": "Server or X-Powered-By header indicates Flask"})
                if 'laravel' in powered_by or 'laravel_session' in cookies:
                    details.append({"name": "Laravel", "category": "Backend", "confidence": 95, "evidence": "X-Powered-By header or laravel_session cookie found"})
                if 'spring' in powered_by or 'jsessionid' in cookies:
                    details.append({"name": "Spring Boot", "category": "Backend", "confidence": 85, "evidence": "JSESSIONID cookie or Spring header found"})
                if 'asp.net' in powered_by or 'x-aspnet-version' in headers:
                    details.append({"name": "ASP.NET", "category": "Backend", "confidence": 95, "evidence": "X-AspNet-Version or X-Powered-By header found"})

                # Infrastructure
                if 'nginx' in server:
                    details.append({"name": "Nginx", "category": "Infrastructure", "confidence": 100, "evidence": f"Server header: {server}"})
                if 'apache' in server:
                    details.append({"name": "Apache", "category": "Infrastructure", "confidence": 100, "evidence": f"Server header: {server}"})
                if 'cloudflare' in server or 'cf-ray' in headers:
                    details.append({"name": "Cloudflare", "category": "Infrastructure", "confidence": 100, "evidence": "Cloudflare headers found"})
            except Exception:
                pass

        # Ensure no duplicates in details
        seen_techs = set()
        unique_details = []
        for d in details:
            if d["name"] not in seen_techs:
                seen_techs.add(d["name"])
                unique_details.append(d)

        technologies = {
            "frontend": [d["name"] for d in unique_details if d["category"] == "Frontend"],
            "backend": [d["name"] for d in unique_details if d["category"] == "Backend"],
            "cms": next((d["name"] for d in unique_details if d["category"] == "CMS"), None),
            "styling": [d["name"] for d in unique_details if d["category"] == "Styling"],
            "analytics": [d["name"] for d in unique_details if d["category"] == "Analytics"],
            "authentication": [d["name"] for d in unique_details if d["category"] == "Authentication"],
            "infrastructure": [d["name"] for d in unique_details if d["category"] == "Infrastructure"],
            "payments": [d["name"] for d in unique_details if d["category"] == "Payments"],
            "details": unique_details
        }
        
        total_detections = len(unique_details)
        technologies["confidence"] = min(100, max(10, total_detections * 15))
        
        return technologies
    
    def _extract_seo_data(self, page):
        """Extract SEO data from page"""
        seo_data = {
            "title": page.title(),
            "meta_description": page.evaluate("""() => {
                const meta = document.querySelector('meta[name="description"]');
                return meta ? meta.getAttribute('content') : '';
            }""")
        }
        
        # Count headings
        seo_data["h1_count"] = len(page.query_selector_all("h1"))
        seo_data["h2_count"] = len(page.query_selector_all("h2"))
        
        # Extract canonical URL
        seo_data["canonical_url"] = page.evaluate("""() => {
            const canonical = document.querySelector('link[rel="canonical"]');
            return canonical ? canonical.getAttribute('href') : '';
        }""")
        
        # Extract Open Graph tags
        seo_data["og_title"] = page.evaluate("""() => {
            const ogTitle = document.querySelector('meta[property="og:title"]');
            return ogTitle ? ogTitle.getAttribute('content') : '';
        }""")
        seo_data["og_description"] = page.evaluate("""() => {
            const ogDesc = document.querySelector('meta[property="og:description"]');
            return ogDesc ? ogDesc.getAttribute('content') : '';
        }""")
        seo_data["og_image"] = page.evaluate("""() => {
            const ogImage = document.querySelector('meta[property="og:image"]');
            return ogImage ? ogImage.getAttribute('content') : '';
        }""")
        
        # Extract robots meta tag
        seo_data["robots"] = page.evaluate("""() => {
            const robots = document.querySelector('meta[name="robots"]');
            return robots ? robots.getAttribute('content') : '';
        }""")
        
        # Extract internal and external links
        seo_data["links"] = page.evaluate("""() => {
            const domain = window.location.hostname;
            const anchors = Array.from(document.querySelectorAll('a[href]'));
            let internal = 0, external = 0;
            anchors.forEach(a => { try { if (new URL(a.href).hostname === domain) internal++; else external++; } catch(e){} });
            return { internal, external, total: anchors.length };
        }""")
        
        # Extract structured data
        seo_data["structured_data"] = page.evaluate("""() => {
            const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
            return scripts.map(script => {
                try {
                    return JSON.parse(script.textContent);
                } catch (e) {
                    return null;
                }
            }).filter(item => item !== null);
        }""")
        
        # Check for missing alt text in images
        images = page.query_selector_all("img")
        missing_alt = []
        for img in images:
            alt = img.get_attribute("alt")
            if not alt or alt.strip() == "":
                src = img.get_attribute("src")
                if src:
                    missing_alt.append(src)
        seo_data["missing_alt_text"] = missing_alt
        
        # Calculate SEO score
        score = 0
        if seo_data["title"] and len(seo_data["title"]) > 0:
            score += 15
        if seo_data["meta_description"] and len(seo_data["meta_description"]) > 0:
            score += 15
        if seo_data["h1_count"] > 0:
            score += 10
        if seo_data["h1_count"] <= 1:
            score += 10
        if seo_data["canonical_url"] and len(seo_data["canonical_url"]) > 0:
            score += 10
        if len(seo_data["structured_data"]) > 0:
            score += 10
        if len(seo_data["missing_alt_text"]) == 0:
            score += 10
        if seo_data["robots"] and "noindex" not in seo_data["robots"].lower():
            score += 10
        if seo_data["og_title"] and len(seo_data["og_title"]) > 0:
            score += 5
        if seo_data["og_description"] and len(seo_data["og_description"]) > 0:
            score += 5
        
        seo_data["score"] = min(100, score)
        
        # Identify critical issues, warnings, and recommendations
        critical_issues = []
        warnings = []
        recommendations = []
        
        if seo_data["title"] == "":
            critical_issues.append("Title tag is missing")
        elif len(seo_data["title"]) > 60:
            warnings.append("Title tag is too long (recommended: < 60 characters)")
        
        if seo_data["meta_description"] == "":
            critical_issues.append("Meta description is missing")
        elif len(seo_data["meta_description"]) > 160:
            warnings.append("Meta description is too long (recommended: < 160 characters)")
        
        if seo_data["h1_count"] == 0:
            critical_issues.append("No H1 tag found")
        elif seo_data["h1_count"] > 1:
            warnings.append("Multiple H1 tags found (recommended: 1)")
        
        if len(seo_data["missing_alt_text"]) > 0:
            warnings.append(f"{len(seo_data["missing_alt_text"])} images are missing alt text")
        
        if seo_data["robots"] and "noindex" in seo_data["robots"].lower():
            critical_issues.append("Page is set to noindex")
        
        if seo_data["canonical_url"] == "":
            recommendations.append("Add canonical URL to prevent duplicate content issues")
        
        if len(seo_data["structured_data"]) == 0:
            recommendations.append("Add structured data (JSON-LD) for better search engine understanding")
        
        seo_data["critical_issues"] = critical_issues
        seo_data["warnings"] = warnings
        seo_data["recommendations"] = recommendations
        
        return seo_data
    
    def _run_lighthouse_audit(self, url):
        """Run real Lighthouse audit via subprocess. Returns None on failure (no hardcoded fallbacks)."""
        import tempfile
        import json
        try:
            with tempfile.NamedTemporaryFile(suffix='.json', delete=False) as tmp:
                report_path = tmp.name
                
            result = subprocess.run([
                "npx", "lighthouse", url,
                "--output=json",
                f"--output-path={report_path}",
                "--quiet",
                "--only-categories=performance,accessibility,best-practices,seo",
                "--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu"
            ], check=False, timeout=60, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            
            if result.returncode != 0 or not os.path.exists(report_path):
                if 'report_path' in locals() and os.path.exists(report_path):
                    os.unlink(report_path)
                return None
                
            with open(report_path, 'r') as f:
                data = json.load(f)
            os.unlink(report_path)
            
            categories = data.get('categories', {})
            audits = data.get('audits', {})
            
            def fmt(audit_key):
                a = audits.get(audit_key, {})
                return a.get('displayValue') or a.get('numericValue') or None
            
            return {
                "performance": int(categories.get('performance', {}).get('score', 0) * 100) if categories.get('performance') else None,
                "accessibility": int(categories.get('accessibility', {}).get('score', 0) * 100) if categories.get('accessibility') else None,
                "best_practices": int(categories.get('best-practices', {}).get('score', 0) * 100) if categories.get('best-practices') else None,
                "seo": int(categories.get('seo', {}).get('score', 0) * 100) if categories.get('seo') else None,
                "pwa": int(categories.get('pwa', {}).get('score', 0) * 100) if categories.get('pwa') else None,
                "metrics": {
                    "first_contentful_paint": fmt('first-contentful-paint'),
                    "largest_contentful_paint": fmt('largest-contentful-paint'),
                    "cumulative_layout_shift": fmt('cumulative-layout-shift'),
                    "time_to_first_byte": fmt('server-response-time'),
                    "speed_index": fmt('speed-index'),
                    "total_blocking_time": fmt('total-blocking-time'),
                    "interaction_to_next_paint": fmt('interactive')
                }
            }
        except Exception:
            if 'report_path' in locals() and os.path.exists(report_path):
                os.unlink(report_path)
            return None

    def _run_accessibility_audit(self, page):
        """Run actual WCAG audit using Axe-core"""
        try:
            page.add_script_tag(url="https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.7.0/axe.min.js")
            results = page.evaluate("() => axe.run()")
            violations = results.get('violations', [])
            
            issues = []
            for v in violations:
                issues.append(f"{v.get('id')}: {v.get('description')} ({len(v.get('nodes', []))} instances) - Severity: {v.get('impact')}")
                
            score = max(0, 100 - len(violations) * 5)
            return {
                "score": score,
                "issues": issues,
                "compliance_level": "WCAG 2.1 AA (Partial)" if score > 80 else "Failing",
                "total_violations": len(violations)
            }
        except Exception as e:
            return {"score": 0, "issues": [f"Audit failed: {str(e)}"], "compliance_level": "Unknown", "total_violations": 0}
            
    def _check_security_headers(self, response):
        if not response:
            return {"score": 0, "issues": ["No response available"], "risk_level": "High"}
            
        headers = {k.lower(): v.lower() for k, v in response.headers.items()}
        issues, recommendations = [], []
        score = 100
        
        if not response.url.startswith("https"):
            score -= 30
            issues.append("HTTPS not enforced")
            
        if "strict-transport-security" not in headers:
            score -= 10
            issues.append("Missing HSTS Header")
            recommendations.append("Implement Strict-Transport-Security header")
            
        if "content-security-policy" not in headers:
            score -= 15
            issues.append("Missing CSP Header")
            recommendations.append("Implement Content-Security-Policy header")
            
        if "x-frame-options" not in headers:
            score -= 10
            issues.append("Missing X-Frame-Options Header")
            
        if "x-content-type-options" not in headers:
            score -= 5
            issues.append("Missing X-Content-Type-Options Header")
            
        if "referrer-policy" not in headers:
            score -= 5
            
        risk_level = "Low"
        if score < 50: risk_level = "Critical"
        elif score < 70: risk_level = "High"
        elif score < 90: risk_level = "Medium"
            
        return {
            "score": max(0, score),
            "risk_level": risk_level,
            "issues": issues,
            "recommendations": recommendations,
            "headers": headers
        }
    
    def _detect_accessibility_issues(self, page):
        """Detect accessibility issues"""
        issues = []
        
        # Check for missing alt text
        images = page.query_selector_all("img")
        for img in images:
            alt = img.get_attribute("alt")
            if not alt or alt.strip() == "":
                issues.append("Image missing alt text")
        
        # Check for missing labels
        inputs = page.query_selector_all("input, textarea, select")
        for input in inputs:
            label = input.get_attribute("aria-label")
            if not label:
                # Check if there's a corresponding label element
                id = input.get_attribute("id")
                if id:
                    label_element = page.query_selector(f"label[for='{id}']")
                    if not label_element:
                        issues.append("Input missing label")
        
        # Check for contrast ratio
        # This is a simplified version - actual contrast ratio calculation requires color values
        buttons = page.query_selector_all("button, [role='button']")
        for button in buttons:
            color = button.evaluate("""() => {
                return window.getComputedStyle(arguments[0]).color;
            }""")
            background = button.evaluate("""() => {
                return window.getComputedStyle(arguments[0]).backgroundColor;
            }""")
            # Simplified check - in production, use actual contrast ratio calculation
            if "rgb(" in color and "rgb(" in background:
                # This is a placeholder - actual implementation would calculate contrast ratio
                pass
        
        return issues
    
    def _detect_best_practices_issues(self, page):
        """Detect best practices issues"""
        issues = []
        
        # Check for insecure content
        if page.url.startswith("http://"):
            issues.append("Site uses HTTP instead of HTTPS")
        
        # Check for missing viewport meta tag
        viewport = page.query_selector("meta[name='viewport']")
        if not viewport:
            issues.append("Missing viewport meta tag")
        
        # Check for missing charset
        charset = page.query_selector("meta[charset]")
        if not charset:
            issues.append("Missing charset meta tag")
        
        # Check for missing favicon
        favicon = page.query_selector("link[rel='icon']")
        if not favicon:
            issues.append("Missing favicon")
        
        return issues
