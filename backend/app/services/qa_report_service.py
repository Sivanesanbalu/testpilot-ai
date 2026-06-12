from app.services.explorer import explore_website
from app.services.feature_detector import detect_features
from app.services.bug_report_service import (
    attach_bug_evidence,
    capture_bug_evidence,
    generate_bug_report,
)
from app.services.accessibility_service import accessibility_check
from app.services.performance_service import performance_report
from app.services.interaction_engine import interaction_explore
from app.services.api_testing_service import run_api_tests
from app.services.automation_testing_service import run_automation_tests
from app.services.cross_browser_testing_service import run_cross_browser_tests
from app.services.functional_testing_service import run_functional_tests
from app.services.mobile_testing_service import run_mobile_tests
from app.services.regression_testing_service import run_regression_test
from app.services.ui_testing_service import run_ui_tests


def _run_safely(test_name, test_function, url):
    try:
        return test_function(url)
    except Exception as error:
        return {
            "status": "ERROR",
            "test": test_name,
            "error": str(error),
        }


def _failed_count(result):
    if not result:
        return 0

    if result.get("status") in {"ERROR", "FAIL"}:
        return max(result.get("failed", 1), 1)

    return result.get("failed", 0)


def generate_qa_report(
    url,
    include_evidence=True,
    screenshot_data=None,
    video_data=None,
    functional_data=None,
    api_data=None,
    cross_browser_data=None,
    mobile_data=None,
    automation_data=None,
    ui_data=None,
    regression_data=None,
):

    # Website Exploration
    explore_data = explore_website(url)

    # AI Feature Detection
    analysis = detect_features(explore_data)

    # Interaction Testing
    interaction = interaction_explore(url)

    # Bug Detection
    bugs = generate_bug_report(interaction)

    # Screenshot / Video Evidence
    if include_evidence:
        if screenshot_data is None or video_data is None:
            evidence = capture_bug_evidence(url)
            screenshot_data = evidence["screenshot"]
            video_data = evidence["video"]

        bugs = attach_bug_evidence(
            bugs,
            screenshot_data.get("path"),
            video_data.get("video_path"),
        )
    else:
        screenshot_data = screenshot_data or None
        video_data = video_data or None

    # Accessibility Testing
    accessibility = accessibility_check(url)

    # Performance Testing
    performance = performance_report(url)

    # Functional Testing
    functional_data = functional_data or _run_safely(
        "Functional Testing",
        run_functional_tests,
        url,
    )

    # API Testing
    api_data = api_data or _run_safely(
        "API Testing",
        run_api_tests,
        url,
    )

    # Cross Browser Testing
    cross_browser_data = cross_browser_data or _run_safely(
        "Cross Browser Testing",
        run_cross_browser_tests,
        url,
    )

    # Mobile Testing
    mobile_data = mobile_data or _run_safely(
        "Mobile Testing",
        run_mobile_tests,
        url,
    )

    # Automation Testing
    automation_data = automation_data or _run_safely(
        "Automation Testing",
        run_automation_tests,
        url,
    )

    # UI Testing
    ui_data = ui_data or _run_safely(
        "UI Testing",
        run_ui_tests,
        url,
    )

    # Regression Testing
    regression_data = regression_data or _run_safely(
        "Regression Testing",
        run_regression_test,
        url,
    )

    # -------------------------
    # Improved Score Calculation
    # -------------------------

    score = 100

    total_bugs = bugs.get(
        "summary",
        {}
    ).get(
        "total_bugs",
        0
    )

    accessibility_issues = accessibility.get(
        "total_issues",
        0
    )

    page_load_time = performance.get(
        "page_load_time",
        0
    )

    functional_failures = _failed_count(functional_data)
    api_failures = _failed_count(api_data)
    cross_browser_failures = _failed_count(cross_browser_data)
    mobile_failures = _failed_count(mobile_data)
    automation_failures = _failed_count(automation_data)
    ui_issues = ui_data.get(
        "total_issues",
        0
    )
    ui_failures = _failed_count(ui_data)
    regression_failures = _failed_count(regression_data)

    # Bugs Penalty
    score -= total_bugs * 2

    # Accessibility Penalty
    score -= accessibility_issues * 0.5

    # Performance Penalty
    if page_load_time > 10:
        score -= 15

    elif page_load_time > 5:
        score -= 5

    # QA Coverage Penalties
    score -= functional_failures * 2
    score -= api_failures * 2
    score -= cross_browser_failures * 2
    score -= mobile_failures * 2
    score -= automation_failures * 1
    score -= ui_issues * 0.5
    score -= ui_failures * 2
    score -= regression_failures * 3

    # Keep score between 0 and 100
    score = round(
        max(
            min(score, 100),
            0
        )
    )

    # Grade Assignment
    if score >= 90:
        grade = "A"

    elif score >= 75:
        grade = "B"

    elif score >= 60:
        grade = "C"

    elif score >= 40:
        grade = "D"

    else:
        grade = "F"

    return {

        "website":
            url,

        "website_type":
            analysis.get(
                "website_type",
                "Unknown"
            ),

        "features":
            analysis.get(
                "features",
                []
            ),

        "test_cases":
            analysis.get(
                "test_cases",
                []
            ),

        "overall_score":
            score,

        "grade":
            grade,

        "performance":
            performance,

        "bugs":
            bugs,

        "screenshot":
            screenshot_data,

        "video":
            video_data,

        "accessibility":
            accessibility,

        "functional_testing":
            functional_data,

        "api_testing":
            api_data,

        "cross_browser_testing":
            cross_browser_data,

        "mobile_testing":
            mobile_data,

        "automation_testing":
            automation_data,

        "ui_testing":
            ui_data,

        "regression_testing":
            regression_data,

        "risks": [

            "Accessibility compliance issues found"
            if accessibility_issues > 0
            else None,

            "Application bugs detected"
            if total_bugs > 0
            else None,

            "Slow page performance"
            if page_load_time > 5
            else None,

            "Functional user flows are failing"
            if functional_failures > 0
            else None,

            "API response failures detected"
            if api_failures > 0
            else None,

            "Cross-browser compatibility issues detected"
            if cross_browser_failures > 0
            else None,

            "Mobile device issues detected"
            if mobile_failures > 0
            else None,

            "Automation test generation or execution issues detected"
            if automation_failures > 0
            else None,

            "UI layout, text, image or alignment issues detected"
            if ui_issues > 0 or ui_failures > 0
            else None,

            "Regression difference exceeded baseline threshold"
            if regression_failures > 0
            else None
        ],

        "recommendations": [

            "Add alt text, labels and improve accessibility compliance"
            if accessibility_issues > 0
            else None,

            "Investigate failed requests and UI interaction failures"
            if total_bugs > 0
            else None,

            "Optimize assets and reduce page load time"
            if page_load_time > 5
            else None,

            "Review failed functional test steps and fix broken flows"
            if functional_failures > 0
            else None,

            "Fix failing API endpoints, status codes or slow responses"
            if api_failures > 0
            else None,

            "Validate layouts and behavior across Chrome, Firefox and Edge"
            if cross_browser_failures > 0
            else None,

            "Fix mobile viewport, tap target and responsive layout issues"
            if mobile_failures > 0
            else None,

            "Review automation output and stabilize generated test cases"
            if automation_failures > 0
            else None,

            "Fix UI issues affecting buttons, text, images and alignment"
            if ui_issues > 0 or ui_failures > 0
            else None,

            "Update the baseline only after confirming visual changes are expected"
            if regression_failures > 0
            else None
        ],

        "status":
            "analyzed"
    }
