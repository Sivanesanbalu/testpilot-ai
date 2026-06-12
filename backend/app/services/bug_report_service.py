def _build_bug(
    severity,
    bug_type,
    details,
    steps_to_reproduce,
    expected_result,
    actual_result,
):
    return {
        "severity": severity,
        "type": bug_type,
        "details": details,
        "steps_to_reproduce": steps_to_reproduce,
        "expected_result": expected_result,
        "actual_result": actual_result,
        "screenshot": None,
        "video": None,
    }


def attach_bug_evidence(
    bug_report,
    screenshot=None,
    video=None,
):
    for bug in bug_report.get(
        "bugs_found",
        []
    ):
        bug["screenshot"] = screenshot
        bug["video"] = video

    return bug_report


def capture_bug_evidence(url):
    from app.services.screenshot_service import capture_screenshot
    from app.services.video_service import record_video

    try:
        screenshot = capture_screenshot(url)
    except Exception as error:
        screenshot = {
            "status": "failed",
            "error": str(error),
        }

    try:
        video = record_video(url)
    except Exception as error:
        video = {
            "status": "failed",
            "error": str(error),
        }

    return {
        "screenshot": screenshot,
        "video": video,
    }


def generate_bug_report(data):

    bugs = []

    # Failed Requests
    for req in data.get(
        "failed_requests", []
    ):

        bugs.append(
            _build_bug(
                "Medium",
                "Failed Request",
                req,
                [
                    "Open the tested website.",
                    "Wait for the page and network requests to finish.",
                    "Review failed browser/network requests captured during QA.",
                ],
                "All required page resources and API requests should load successfully.",
                f"Request failed: {req}",
            )
        )

    # Console Errors
    for err in data.get(
        "console_errors", []
    ):

        bugs.append(
            _build_bug(
                "High",
                "JavaScript Error",
                err,
                [
                    "Open the tested website.",
                    "Perform the automated interaction scan.",
                    "Check the browser console during the test run.",
                ],
                "The page should run without browser console errors.",
                f"Console error captured: {err}",
            )
        )

    # Interaction Errors
    for interaction in data.get(
        "interactions",
        []
    ):
        if interaction.get("result") != "Error":
            continue

        element = interaction.get(
            "element",
            "Unknown element",
        )
        error = interaction.get(
            "error",
            "Interaction failed",
        )

        bugs.append(
            _build_bug(
                "High",
                "Interaction Error",
                error,
                [
                    "Open the tested website.",
                    f"Click or interact with: {element}.",
                    "Observe the page response during the automated QA scan.",
                ],
                "The element should respond without throwing an error.",
                f"Interaction failed for {element}: {error}",
            )
        )

    summary = {
        "total_bugs": len(bugs),
        "critical": len([
            b for b in bugs
            if b["severity"] == "Critical"
        ]),
        "high": len([
            b for b in bugs
            if b["severity"] == "High"
        ]),
        "medium": len([
            b for b in bugs
            if b["severity"] == "Medium"
        ]),
        "low": len([
            b for b in bugs
            if b["severity"] == "Low"
        ])
    }

    return {
        "bugs_found": bugs,
        "summary": summary
    }
