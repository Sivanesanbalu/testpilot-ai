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

          const unnamedControls = controls.filter((element) => {
            const label = [
              element.innerText,
              element.getAttribute("aria-label"),
              element.getAttribute("title"),
              element.getAttribute("placeholder"),
              element.value
            ].filter(Boolean).join("").trim();
            const isLink = element.tagName.toLowerCase() === "a";
            return !label && (!isLink || element.getAttribute("href"));
          }).length;

          const smallTargets = controls.filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width < 24 || rect.height < 24;
          }).length;

          const clippedText = textElements.filter((element) => {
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
          }).length;

          const horizontalOverflow = Math.max(
            document.documentElement.scrollWidth,
            document.body.scrollWidth
          ) > window.innerWidth + 1;

          const overlaps = controls.filter((element) => {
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
              return false;
            }

            const topElement = document.elementFromPoint(x, y);
            return Boolean(
              topElement &&
              topElement !== element &&
              !element.contains(topElement) &&
              !topElement.contains(element) &&
              getComputedStyle(topElement).pointerEvents !== "none"
            );
          }).length;

          return {
            horizontal_overflow: horizontalOverflow,
            broken_images: brokenImages,
            unnamed_controls: unnamedControls,
            small_targets: smallTargets,
            clipped_text: clippedText,
            overlapping_elements: overlaps
          };
        }
        """
    )


def run_ui_tests(url: str):
    url_key = hashlib.sha256(url.encode("utf-8")).hexdigest()[:16]
    os.makedirs("screenshots/ui", exist_ok=True)
    viewport_results = {}
    issues = []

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

                checks = {
                    "horizontal_overflow": "Horizontal overflow detected",
                    "broken_images": "Broken images detected",
                    "unnamed_controls": "Controls missing accessible names",
                    "small_targets": "Controls smaller than 24px",
                    "clipped_text": "Clipped or overflowing text detected",
                    "overlapping_elements": "Overlapping UI elements detected",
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

    return {
        "url": url,
        "status": "PASS" if high_issues == 0 else "FAIL",
        "total_issues": sum(issue["count"] for issue in issues),
        "high_issues": high_issues,
        "viewports": viewport_results,
        "issues": issues,
    }
