import hashlib
import os
import shutil

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright


REGRESSION_DIR = "screenshots/regression"
CHANGE_THRESHOLD_PERCENT = 2.0
PIXEL_DIFFERENCE_TOLERANCE = 24


def _capture(url: str, path: str):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(
            viewport={"width": 1440, "height": 900}
        )
        page.goto(
            url,
            wait_until="networkidle",
            timeout=60000,
        )
        page.add_style_tag(
            content="""
                *,
                *::before,
                *::after {
                    animation: none !important;
                    caret-color: transparent !important;
                    transition: none !important;
                }
            """
        )
        page.evaluate(
            "() => document.fonts ? document.fonts.ready : Promise.resolve()"
        )
        page.wait_for_timeout(300)
        page.screenshot(path=path, full_page=True)
        browser.close()


def _compare_images(baseline_path: str, current_path: str, diff_path: str):
    with Image.open(baseline_path).convert("RGB") as baseline:
        with Image.open(current_path).convert("RGB") as current:
            width = max(baseline.width, current.width)
            height = max(baseline.height, current.height)

            normalized_baseline = Image.new("RGB", (width, height), "white")
            normalized_current = Image.new("RGB", (width, height), "white")
            normalized_baseline.paste(baseline, (0, 0))
            normalized_current.paste(current, (0, 0))

            diff = ImageChops.difference(
                normalized_baseline,
                normalized_current,
            )
            diff.save(diff_path)

            changed_pixels = sum(
                1
                for pixel in diff.getdata()
                if max(pixel) >= PIXEL_DIFFERENCE_TOLERANCE
            )
            total_pixels = width * height
            return round(
                (changed_pixels / total_pixels) * 100,
                3,
            )


def run_regression_test(url: str, update_baseline: bool = False):
    os.makedirs(REGRESSION_DIR, exist_ok=True)
    url_key = hashlib.sha256(url.encode("utf-8")).hexdigest()[:16]
    baseline_path = f"{REGRESSION_DIR}/{url_key}_baseline.png"
    current_path = f"{REGRESSION_DIR}/{url_key}_current.png"
    diff_path = f"{REGRESSION_DIR}/{url_key}_diff.png"

    _capture(url, current_path)

    if update_baseline or not os.path.exists(baseline_path):
        shutil.copyfile(current_path, baseline_path)
        return {
            "url": url,
            "status": "BASELINE_CREATED",
            "passed": True,
            "change_percent": 0,
            "threshold_percent": CHANGE_THRESHOLD_PERCENT,
            "pixel_tolerance": PIXEL_DIFFERENCE_TOLERANCE,
            "baseline_path": baseline_path,
            "current_path": current_path,
            "diff_path": None,
        }

    change_percent = _compare_images(
        baseline_path,
        current_path,
        diff_path,
    )
    passed = change_percent <= CHANGE_THRESHOLD_PERCENT

    return {
        "url": url,
        "status": "PASS" if passed else "FAIL",
        "passed": passed,
        "change_percent": change_percent,
        "threshold_percent": CHANGE_THRESHOLD_PERCENT,
        "pixel_tolerance": PIXEL_DIFFERENCE_TOLERANCE,
        "baseline_path": baseline_path,
        "current_path": current_path,
        "diff_path": diff_path,
    }
