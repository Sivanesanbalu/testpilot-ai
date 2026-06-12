from datetime import datetime, timezone

from app.services.deep_explorer import crawl_website
from app.services.behaviour_explorer import explore_behaviour
from app.services.interaction_engine import interaction_explore
from app.services.performance_service import performance_report
from app.services.accessibility_service import accessibility_check
from app.services.bug_report_service import (
    attach_bug_evidence,
    generate_bug_report,
)
from app.services.screenshot_service import capture_screenshot
from app.services.video_service import record_video
from app.services.qa_report_service import generate_qa_report
from app.services.firebase_service import save_report
from app.services.api_testing_service import run_api_tests
from app.services.automation_testing_service import run_automation_tests
from app.services.cross_browser_testing_service import run_cross_browser_tests
from app.services.functional_testing_service import run_functional_tests
from app.services.mobile_testing_service import run_mobile_tests
from app.services.ui_testing_service import run_ui_tests
from app.services.regression_testing_service import run_regression_test


def _run_safely(test_name, test_function, url):
    try:
        return test_function(url)
    except Exception as error:
        return {
            "status": "ERROR",
            "test": test_name,
            "error": str(error),
        }


def autonomous_qa(
    url: str,
    user_id: str
):

    # Deep Crawl

    deep_data = crawl_website(url)

    # Behaviour Testing

    behaviour_data = explore_behaviour(url)

    # Interaction Testing

    interaction_data = interaction_explore(url)

    # Bug Detection

    bug_data = generate_bug_report(
        interaction_data
    )

    # Accessibility Audit

    accessibility_data = accessibility_check(
        url
    )

    # Performance Audit

    performance_data = performance_report(
        url
    )

    # Functional Testing

    functional_data = _run_safely(
        "Functional Testing",
        run_functional_tests,
        url,
    )

    # API Testing

    api_data = _run_safely(
        "API Testing",
        run_api_tests,
        url,
    )

    # Cross Browser Testing

    cross_browser_data = _run_safely(
        "Cross Browser Testing",
        run_cross_browser_tests,
        url,
    )

    # Mobile Testing

    mobile_data = _run_safely(
        "Mobile Testing",
        run_mobile_tests,
        url,
    )

    # Automation Testing

    automation_data = _run_safely(
        "Automation Testing",
        run_automation_tests,
        url,
    )

    # UI Testing

    ui_data = _run_safely(
        "UI Testing",
        run_ui_tests,
        url,
    )

    # Regression Testing

    regression_data = _run_safely(
        "Regression Testing",
        run_regression_test,
        url,
    )

    # Screenshot Capture

    try:

        screenshot_data = capture_screenshot(
            url
        )

    except Exception as e:

        screenshot_data = {
            "status": "failed",
            "error": str(e)
        }

    # Video Recording

    try:

        video_data = record_video(
            url
        )

    except Exception as e:

        video_data = {
            "status": "failed",
            "error": str(e)
        }

    bug_data = attach_bug_evidence(
        bug_data,
        screenshot_data.get("path"),
        video_data.get("video_path"),
    )

    # QA Report

    qa_data = generate_qa_report(
        url,
        screenshot_data=screenshot_data,
        video_data=video_data,
        functional_data=functional_data,
        api_data=api_data,
        cross_browser_data=cross_browser_data,
        mobile_data=mobile_data,
        automation_data=automation_data,
        ui_data=ui_data,
        regression_data=regression_data,
    )

    # Timestamp

    created_at = datetime.now(
        timezone.utc
    ).isoformat()

    # Save Report

    report_data = {

        "user_id":
            user_id,

        "website":
            url,

        "overall_score":
            qa_data.get(
                "overall_score",
                0
            ),

        "grade":
            qa_data.get(
                "grade",
                "N/A"
            ),

        "website_type":
            qa_data.get(
                "website_type",
                "Unknown"
            ),

        "features":
            qa_data.get(
                "features",
                []
            ),

        "performance":
            performance_data,

        "accessibility":
            accessibility_data,

        "bugs":
            bug_data,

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

        "screenshot":
            screenshot_data,

        "video":
            video_data,

        "pages_found":
            deep_data.get(
                "total_pages",
                0
            ),

        "qa_report":
            qa_data,

        "created_at":
            created_at
    }

    save_report(report_data)

    # FRONTEND FRIENDLY RESPONSE

    return {

        "status":
            "completed",

        "user_id":
            user_id,

        "website":
            url,

        "created_at":
            created_at,

        "pages_found":
            deep_data.get(
                "total_pages",
                0
            ),

        # IMPORTANT FIX

        "overall_score":
            qa_data.get(
                "overall_score",
                0
            ),

        "grade":
            qa_data.get(
                "grade",
                "N/A"
            ),

        "website_type":
            qa_data.get(
                "website_type",
                "Unknown"
            ),

        "features":
            qa_data.get(
                "features",
                []
            ),

        "test_cases":
            qa_data.get(
                "test_cases",
                []
            ),

        "recommendations":
            qa_data.get(
                "recommendations",
                []
            ),

        # Existing Data

        "deep_explore":
            deep_data,

        "behaviour":
            behaviour_data,

        "interactions":
            interaction_data,

        "bugs":
            bug_data,

        "accessibility":
            accessibility_data,

        "performance":
            performance_data,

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

        "screenshot":
            screenshot_data,

        "video":
            video_data,

        "qa_report":
            qa_data
    }
