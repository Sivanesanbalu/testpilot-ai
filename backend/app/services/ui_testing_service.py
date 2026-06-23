import hashlib
import os

from playwright.sync_api import sync_playwright


VIEWPORTS = {
    "desktop": {"width": 1440, "height": 900},
    "mobile": {"width": 390, "height": 844},
}


def _audit_page(page):
    return page.evaluate(
        """
        () => {
          const viewportPadding = 1;
          const visible = (element) => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return (
              style.display !== "none" &&
              style.visibility !== "hidden" &&
              Number(style.opacity) !== 0 &&
              rect.width > 0 &&
              rect.height > 0 &&
              rect.bottom > viewportPadding &&
              rect.top < window.innerHeight - viewportPadding &&
              rect.right > viewportPadding &&
              rect.left < window.innerWidth - viewportPadding
            );
          };

          const selectorFor = (element) => {
            const escapeCss = (value) => {
              if (window.CSS && CSS.escape) return CSS.escape(value);
              return String(value).replace(/["\\\\#.;?+*~':!^$[\\]()=>|/@]/g, "\\\\$&");
            };
            const tag = element.tagName.toLowerCase();
            if (element.id) return `#${escapeCss(element.id)}`;
            for (const attr of [
              "data-testid",
              "data-test",
              "data-cy",
              "name",
              "aria-label",
              "placeholder",
              "type"
            ]) {
              const value = element.getAttribute(attr);
              if (value) {
                return `${tag}[${attr}="${String(value).replace(/"/g, '\\"')}"]`;
              }
            }
            return tag;
          };

          const labelFor = (element) => {
            return [
              element.innerText,
              element.getAttribute("aria-label"),
              element.getAttribute("title"),
              element.getAttribute("placeholder"),
              element.value
            ].filter(Boolean).join(" ").trim().slice(0, 120);
          };

          const rectFor = (element) => {
            const rect = element.getBoundingClientRect();
            return {
              x: Math.round(rect.x),
              y: Math.round(rect.y),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              bottom: Math.round(rect.bottom)
            };
          };

          const controls = [
            ...document.querySelectorAll(
              "button, a, input, select, textarea, [role='button']"
            )
          ].filter(visible);
          const textElements = [
            ...document.querySelectorAll("p, h1, h2, h3, h4, h5, h6, span")
          ].filter((element) => {
            if (!visible(element)) return false;
            const text = (element.innerText || "").trim();
            if (!text) return false;
            return ![...element.children].some((child) =>
              (child.innerText || "").trim()
            );
          });
          const imageElements = [...document.images]
            .filter(visible);

          const brokenImages = imageElements
            .filter((image) => !image.complete || image.naturalWidth === 0)
            .map((image) => image.src)
            .slice(0, 20);

          const unnamedControlElements = controls.filter((element) => {
            const label = labelFor(element);
            const isLink = element.tagName.toLowerCase() === "a";
            return !label && (!isLink || element.getAttribute("href"));
          });

          const smallTargetElements = controls.filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width < 24 || rect.height < 24;
          });

          const clippedTextElements = textElements.filter((element) => {
            const style = getComputedStyle(element);
            const intentionalEllipsis =
              style.textOverflow === "ellipsis";
            const overflowHidden = ["hidden", "clip", "scroll", "auto"]
              .includes(style.overflowX) ||
              ["hidden", "clip", "scroll", "auto"]
              .includes(style.overflowY);
            return overflowHidden && (
              (
                !intentionalEllipsis &&
                element.scrollWidth > element.clientWidth + 2
              ) ||
              (
                element.scrollHeight > element.clientHeight + 2 &&
                style.overflow !== "visible"
              )
            );
          });

          const horizontalOverflow = Math.max(
            document.documentElement.scrollWidth,
            document.body.scrollWidth
          ) > window.innerWidth + 1;

          const overlapElements = controls.map((element) => {
            const rect = element.getBoundingClientRect();
            const x = Math.min(
              Math.max(rect.left + rect.width / 2, 0),
              window.innerWidth - 1
            );
            const y = Math.min(
              Math.max(rect.top + rect.height / 2, 0),
              window.innerHeight - 1
            );

            if (
              rect.bottom < 0 ||
              rect.top >= window.innerHeight ||
              rect.right < 0 ||
              rect.left >= window.innerWidth
            ) {
              return null;
            }

            const topElement = document.elementFromPoint(x, y);
            const blocked = Boolean(
              topElement &&
              topElement !== element &&
              !element.contains(topElement) &&
              !topElement.contains(element) &&
              getComputedStyle(topElement).pointerEvents !== "none"
            );

            if (!blocked) return null;

            return {
              selector: selectorFor(element),
              label: labelFor(element),
              rect: rectFor(element),
              covered_by: selectorFor(topElement)
            };
          }).filter(Boolean);

          const belowFoldControls = controls
            .filter((element) => {
              const text = labelFor(element).toLowerCase();
              const isPrimary = [
                "checkout",
                "continue",
                "pay",
                "place order",
                "buy now",
                "submit",
                "add to cart"
              ].some((keyword) => text.includes(keyword));
              const rect = element.getBoundingClientRect();
              return isPrimary && rect.top > window.innerHeight;
            })
            .map((element) => ({
              selector: selectorFor(element),
              label: labelFor(element),
              rect: rectFor(element)
            }))
            .slice(0, 10);

          const sample = (elements) => elements
            .slice(0, 10)
            .map((element) => ({
              selector: selectorFor(element),
              label: labelFor(element),
              rect: rectFor(element)
            }));

          return {
            horizontal_overflow: horizontalOverflow,
            broken_images: brokenImages,
            unnamed_controls: unnamedControlElements.length,
            small_targets: smallTargetElements.length,
            clipped_text: clippedTextElements.length,
            overlapping_elements: overlapElements.length,
            below_fold_primary_controls: belowFoldControls.length,
            evidence: {
              unnamed_controls: sample(unnamedControlElements),
              small_targets: sample(smallTargetElements),
              clipped_text: sample(clippedTextElements),
              overlapping_elements: overlapElements.slice(0, 10),
              below_fold_primary_controls: belowFoldControls,
              broken_images: brokenImages
            }
          };
        }
        """
    )


def _visual_bug(
    bug_id,
    viewport,
    issue_type,
    severity,
    title,
    root_cause,
    recommendation,
    confidence,
    screenshot_path,
    evidence=None
):
    return {
        "id": f"VIS-{bug_id:03d}",
        "viewport": viewport,
        "type": issue_type,
        "severity": severity,
        "title": title,
        "root_cause": root_cause,
        "recommendation": recommendation,
        "confidence": confidence,
        "screenshot": screenshot_path,
        "evidence": evidence or [],
    }


def _bugs_from_audit(viewport, audit, screenshot_path, start_index):
    bugs = []
    evidence = audit.get("evidence", {})
    index = start_index

    if audit.get("horizontal_overflow"):
        bugs.append(_visual_bug(
            index,
            viewport,
            "Broken layout",
            "Major",
            f"Horizontal overflow detected on {viewport}",
            "Page content is wider than the viewport, which can cause clipped content or unwanted sideways scrolling.",
            "Constrain wide containers, tables, images, and fixed-width sections with responsive max-width and overflow rules.",
            94 if viewport == "mobile" else 90,
            screenshot_path,
        ))
        index += 1

    if audit.get("overlapping_elements"):
        bugs.append(_visual_bug(
            index,
            viewport,
            "Overlapping elements",
            "Major",
            f"{audit['overlapping_elements']} interactive element overlaps detected on {viewport}",
            "A visible control is partially or fully covered by another element, so users may not be able to click the intended target.",
            "Inspect z-index, sticky headers, modals, menus, and absolute positioning around the affected control.",
            92,
            screenshot_path,
            evidence.get("overlapping_elements", []),
        ))
        index += 1

    if audit.get("below_fold_primary_controls"):
        first = (
            evidence.get("below_fold_primary_controls", [{}])[0]
        )
        label = first.get("label") or "Primary action"
        bugs.append(_visual_bug(
            index,
            viewport,
            "Mobile issue" if viewport == "mobile" else "Layout issue",
            "Major" if viewport == "mobile" else "Medium",
            f"{label} hidden below viewport on {viewport}",
            "A primary action is rendered below the first viewport and may be missed during the main user flow.",
            "Move the primary CTA above the fold on small screens or add a sticky/action summary pattern.",
            92 if viewport == "mobile" else 84,
            screenshot_path,
            evidence.get("below_fold_primary_controls", []),
        ))
        index += 1

    if audit.get("clipped_text"):
        bugs.append(_visual_bug(
            index,
            viewport,
            "Overlapping or clipped text",
            "Medium",
            f"{audit['clipped_text']} clipped text blocks detected on {viewport}",
            "Text content overflows its container and may be truncated or hidden.",
            "Allow wrapping, increase container height, remove fixed heights, or use intentional truncation with accessible full text.",
            88,
            screenshot_path,
            evidence.get("clipped_text", []),
        ))
        index += 1

    if audit.get("broken_images"):
        bugs.append(_visual_bug(
            index,
            viewport,
            "Missing visual asset",
            "Major",
            f"{len(audit['broken_images'])} broken images detected on {viewport}",
            "One or more image resources did not load or rendered with zero natural width.",
            "Verify image URLs, CDN access, lazy-loading conditions, and fallback assets.",
            96,
            screenshot_path,
            evidence.get("broken_images", []),
        ))
        index += 1

    if audit.get("small_targets"):
        bugs.append(_visual_bug(
            index,
            viewport,
            "Mobile tap target" if viewport == "mobile" else "Small control",
            "Medium",
            f"{audit['small_targets']} controls are smaller than 24px on {viewport}",
            "Interactive targets are too small for reliable pointer or touch interaction.",
            "Increase hit area with padding or min-width/min-height while preserving the visual design.",
            82,
            screenshot_path,
            evidence.get("small_targets", []),
        ))
        index += 1

    if audit.get("unnamed_controls"):
        bugs.append(_visual_bug(
            index,
            viewport,
            "Missing button label",
            "Medium",
            f"{audit['unnamed_controls']} visible controls have no accessible name on {viewport}",
            "A control is visible but has no readable label, aria-label, title, placeholder, or value.",
            "Add visible text or an accessible name that describes the control action.",
            86,
            screenshot_path,
            evidence.get("unnamed_controls", []),
        ))

    return bugs


def run_ui_tests(url: str):
    url_key = hashlib.sha256(url.encode("utf-8")).hexdigest()[:16]
    os.makedirs("screenshots/ui", exist_ok=True)
    viewport_results = {}
    issues = []
    visual_bugs = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)

        for name, viewport in VIEWPORTS.items():
            page = browser.new_page(viewport=viewport)
            screenshot_path = f"screenshots/ui/{url_key}_{name}.png"

            try:
                page.goto(
                    url,
                    wait_until="networkidle",
                    timeout=60000,
                )
                page.screenshot(
                    path=screenshot_path,
                    full_page=True,
                )
                audit = _audit_page(page)
                audit["screenshot_path"] = screenshot_path
                viewport_results[name] = audit
                visual_bugs.extend(
                    _bugs_from_audit(
                        name,
                        audit,
                        screenshot_path,
                        len(visual_bugs) + 1
                    )
                )

                checks = {
                    "horizontal_overflow": "Horizontal overflow detected",
                    "broken_images": "Broken images detected",
                    "unnamed_controls": "Controls missing accessible names",
                    "small_targets": "Controls smaller than 24px",
                    "clipped_text": "Clipped or overflowing text detected",
                    "overlapping_elements": "Overlapping UI elements detected",
                    "below_fold_primary_controls": "Primary action hidden below viewport",
                }

                for key, message in checks.items():
                    value = audit[key]
                    count = len(value) if isinstance(value, list) else value
                    if count:
                        issues.append({
                            "viewport": name,
                            "type": message,
                            "count": count if isinstance(count, int) else 1,
                            "severity": (
                                "High"
                                if key in {
                                    "horizontal_overflow",
                                    "broken_images",
                                    "overlapping_elements",
                                }
                                else "Medium"
                            ),
                        })
            except Exception as error:
                viewport_results[name] = {
                    "error": str(error)[:300],
                    "screenshot_path": None,
                }
                issues.append({
                    "viewport": name,
                    "type": "UI audit failed",
                    "count": 1,
                    "severity": "High",
                })
            finally:
                page.close()

        browser.close()

    high_issues = sum(
        issue["count"]
        for issue in issues
        if issue["severity"] == "High"
    )
    major_bugs = len([
        bug for bug in visual_bugs
        if bug["severity"] == "Major"
    ])
    medium_bugs = len([
        bug for bug in visual_bugs
        if bug["severity"] == "Medium"
    ])
    risk_score = min(
        100,
        major_bugs * 18 + medium_bugs * 8 + high_issues * 4
    )

    return {
        "url": url,
        "status": "PASS" if high_issues == 0 else "FAIL",
        "total_issues": sum(issue["count"] for issue in issues),
        "high_issues": high_issues,
        "major_bugs": major_bugs,
        "medium_bugs": medium_bugs,
        "risk_score": risk_score,
        "visual_ai_summary": {
            "engine": "Visual AI heuristic analyzer",
            "status": "ANALYZED",
            "confidence": (
                max([bug["confidence"] for bug in visual_bugs])
                if visual_bugs
                else 100
            ),
            "headline": (
                visual_bugs[0]["title"]
                if visual_bugs
                else "No major visual defects detected"
            ),
            "recommendation": (
                visual_bugs[0]["recommendation"]
                if visual_bugs
                else "Continue monitoring desktop and mobile screenshots during regression runs"
            ),
        },
        "visual_bugs": visual_bugs,
        "viewports": viewport_results,
        "issues": issues,
    }
