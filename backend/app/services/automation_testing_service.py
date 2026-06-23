from pathlib import Path
from uuid import uuid4
from datetime import datetime
from playwright.sync_api import sync_playwright
from app.services.synthetic_service import (
    create_run,
    update_run,
    create_failure,
    create_execution_log,
    create_step_screenshot,
)
from app.services.ai_root_cause_service import (
    analyze_failure_with_ai,
)
# Step 1: Added AI Success evaluation service layout layer
from app.services.ai_success_service import (
    analyze_success_with_ai,
)

print("AUTOMATION FILE LOADED")
TOOLS = [
    "Playwright",
    "Selenium",
    "Cypress",
]


def _build_test_cases(url: str):
    return [
        {
            "name": "Page loads successfully",
            "tool": "Playwright",
            "steps": [
                f"Open {url}",
                "Wait for the DOM to load",
                "Verify the page has visible body content",
            ],
            "expected_result": "The page loads without HTTP or runtime errors.",
            "automated": True,
        },
        {
            "name": "Primary navigation is visible",
            "tool": "Selenium",
            "steps": [
                f"Open {url}",
                "Find visible links and buttons",
                "Verify at least one interactive element is available",
            ],
            "expected_result": "Users can see interactive controls.",
            "automated": True,
        },
        {
            "name": "Smoke user journey",
            "tool": "Cypress",
            "steps": [
                f"Visit {url}",
                "Assert the page body is visible",
                "Capture failed network or console errors",
            ],
            "expected_result": "The basic user journey is stable.",
            "automated": True,
        },
    ]


def run_automation_tests(url: str):
    start_time = datetime.utcnow()

    # Step 1: Create the target tracking execution record immediately at run startup
    run_record = create_run(
        project_id="demo",
        url=url,
        browser="chromium",
        status="RUNNING",
        duration_ms=0,
    )

    # Initialize trace metrics sequence order logging
    try:
        create_execution_log(
            run_id=run_record.id,
            level="INFO",
            message="Synthetic test started"
        )
        create_execution_log(
            run_id=run_record.id,
            level="INFO",
            message=f"Target URL: {url}"
        )
    except Exception as log_err:
        print(f"Initial setup logging failed: {log_err}")

    test_cases = _build_test_cases(url)
    execution_results = []
    console_errors = []
    failed_requests = []

    screenshot_path = None
    video_path = None
    failure_analysis = None

    # Global variables to house directory mappings cleanly
    screenshots_dir = Path("screenshots/synthetic")
    screenshots_dir.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        
        create_execution_log(
            run_id=run_record.id,
            level="INFO",
            message="Browser launched"
        )
        
        # PROACTIVE FIX: Verify and build video destination directories safely
        videos_dir = Path("videos/synthetic")
        videos_dir.mkdir(
            parents=True,
            exist_ok=True,
        )
        
        context = browser.new_context(
            record_video_dir=str(videos_dir),
            record_video_size={
                "width": 1280,
                "height": 720,
            },
        )
        
        page = context.new_page()

        # Step 2 (Milestone A): Document clean state immediately following page setup initialization
        shot_browser_launched = screenshots_dir / f"step_browser_launched_{uuid4().hex}.png"
        page.screenshot(path=str(shot_browser_launched))
        
        try:
            create_step_screenshot(
                run_id=run_record.id,
                step_name="Browser Launched",
                screenshot_path=str(shot_browser_launched),
            )
            print("STEP SCREENSHOT SAVED")
        except Exception as e:
            print("STEP SCREENSHOT ERROR:", e)

        # Native "console" event listener
        page.on(
            "console",
            lambda message: console_errors.append(message.text)
            if message.type == "error"
            else None,
        )

        page.on(
            "requestfailed",
            lambda request: failed_requests.append(request.url),
        )

        try:
            create_execution_log(
                run_id=run_record.id,
                level="INFO",
                message=f"Navigating to {url}"
            )

            # Modified execution context variables passed cleanly downstream
            response = page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=60000,
            )

            page.wait_for_timeout(1000)

            create_execution_log(
                run_id=run_record.id,
                level="INFO",
                message="DOM content loaded"
            )

            # Step 2 (Milestone B): Document clean home routing layout load completion state
            shot_home_loaded = screenshots_dir / f"step_home_loaded_{uuid4().hex}.png"
            page.screenshot(path=str(shot_home_loaded))
            screenshot_path = str(shot_home_loaded)
            
            create_step_screenshot(
                run_id=run_record.id,
                step_name="Homepage Loaded",
                screenshot_path=screenshot_path,
            )

            body_text = page.locator("body").inner_text(timeout=5000)

            controls = page.locator(
                "button:visible, a:visible, input:visible, [role='button']:visible"
            ).count()

            # Step 2 (Milestone C): Document viewport structure validity checkpoint status
            shot_nav_verified = screenshots_dir / f"step_nav_verified_{uuid4().hex}.png"
            page.screenshot(path=str(shot_nav_verified))
            create_step_screenshot(
                run_id=run_record.id,
                step_name="Navigation Verified",
                screenshot_path=str(shot_nav_verified),
            )

            status_code = response.status if response else None

            execution_results.append({
                "name": "Page loads successfully",
                "tool": "Playwright",
                "status": (
                    "PASS"
                    if (status_code is None or status_code < 400)
                    and bool(body_text.strip())
                    else "FAIL"
                ),
                "details": f"HTTP {status_code or 'N/A'}",
            })

            execution_results.append({
                "name": "Primary navigation is visible",
                "tool": "Playwright",
                "status": (
                    "PASS"
                    if controls > 0
                    else "WARNING"
                ),
                "details": f"{controls} visible controls found",
            })

            execution_results.append({
                "name": "No blocking runtime/network errors",
                "tool": "Playwright",
                "status": (
                    "PASS"
                    if not console_errors and not failed_requests
                    else "WARNING"
                ),
                "details": (
                    f"{len(console_errors)} console errors, "
                    f"{len(failed_requests)} failed requests"
                ),
            })

            create_execution_log(
                run_id=run_record.id,
                level="INFO",
                message="Page analysis completed"
            )

            # Step 2 (Milestone D): Document execution trace exit criteria verification frame
            shot_analysis_complete = screenshots_dir / f"step_analysis_complete_{uuid4().hex}.png"
            page.screenshot(path=str(shot_analysis_complete))
            create_step_screenshot(
                run_id=run_record.id,
                step_name="Runtime Analysis Completed",
                screenshot_path=str(shot_analysis_complete),
            )

        except Exception as error:
            create_execution_log(
                run_id=run_record.id,
                level="ERROR",
                message=str(error)
            )

            # Replaced with the new AI-driven evaluation layer
            failure_analysis = analyze_failure_with_ai(
                error_message=str(error),
                logs=[str(error)],
                failed_requests=failed_requests,
            )
            print("================================")
            print("FAILURE ANALYSIS")
            print(failure_analysis)
            print("================================")

            try:
                # Step 2 (Alternative Milestone E): Capture unique visual data slice mapping failure condition context
                shot_failure = screenshots_dir / f"step_failure_state_{uuid4().hex}.png"
                print("BEFORE SCREENSHOT")
                page.screenshot(path=str(shot_failure))
                print("AFTER SCREENSHOT")
                print("FILE:", shot_failure)
                print("EXISTS:", shot_failure.exists())

                screenshot_path = str(shot_failure)

                create_step_screenshot(
                    run_id=run_record.id,
                    step_name="Failure State",
                    screenshot_path=screenshot_path,
                )

            except Exception as e:
                print(f"Exception screen mapping capture failure context bypass: {e}")
                screenshot_path = None

            # Base properties structured directly to fallback fields cleanly if needed downstream
            execution_results.append({
                "name": "Automation smoke execution",
                "tool": "Playwright",
                "status": "FAIL",
                "details": str(error)[:300],
                "root_cause": failure_analysis.get("root_cause") if failure_analysis else None,
                "severity": failure_analysis.get("severity") if failure_analysis else None,
                "recommendation": failure_analysis.get("recommendation") if failure_analysis else None,
            })

        finally:
            # Securely fetch video object before context teardown, then read path
            try:
                video = page.video
            except Exception:
                video = None

            context.close()

            if video:
                try:
                    actual_video_path = video.path()

                    video_path = (
                        f"videos/synthetic/"
                        f"{Path(actual_video_path).name}"
                    )

                    print("VIDEO SAVED:", video_path)

                except Exception as e:
                    print("VIDEO ERROR:", e)
                    video_path = None

            browser.close()

    failed = sum(
        result["status"] == "FAIL"
        for result in execution_results
    )

    warnings = sum(
        result["status"] == "WARNING"
        for result in execution_results
    )

    passed = sum(
        result["status"] == "PASS"
        for result in execution_results
    )

    final_status = (
        "PASS"
        if failed == 0
        else "FAIL"
    )

    end_time = datetime.utcnow()
    # Step 2: Calculate duration baseline and call success AI analyzer if applicable
    duration_ms = int((end_time - start_time).total_seconds() * 1000)

    success_ai = None

    if final_status == "PASS":
        success_ai = analyze_success_with_ai(
            url=url,
            duration_ms=duration_ms,
            failed_requests=failed_requests,
        )

        print("SUCCESS AI")
        print(success_ai)

    try:
        # Step 3: Replaced database parameters updates with AI operational optimization fields
        update_run(
            run_id=run_record.id,
            status=final_status,
            duration_ms=duration_ms,
            screenshot_path=screenshot_path,
            video_path=video_path,
            ai_summary=(
                success_ai.get("summary")
                if success_ai else None
            ),
            health_score=(
                success_ai.get("health_score")
                if success_ai else None
            ),
            performance_rating=(
                success_ai.get("performance_rating")
                if success_ai else None
            ),
            ai_recommendation=(
                success_ai.get("recommendation")
                if success_ai else None
            ),
        )

        create_execution_log(
            run_id=run_record.id,
            level="INFO",
            message=f"Final Status: {final_status}"
        )

        create_execution_log(
            run_id=run_record.id,
            level="INFO",
            message=f"Duration: {duration_ms} ms"
        )

        if screenshot_path:
            create_execution_log(
                run_id=run_record.id,
                level="INFO",
                message="Screenshot captured"
            )

        if video_path:
            create_execution_log(
                run_id=run_record.id,
                level="INFO",
                message="Video stream captured"
            )

        if final_status == "FAIL":
            print("BEFORE CREATE FAILURE")
            print(failure_analysis)

            create_execution_log(
                run_id=run_record.id,
                level="ERROR",
                message=execution_results[-1]["details"]
            )

            # Replaced with the abstracted log tracking layout parameter fields
            failure = create_failure(
                run_id=run_record.id,
                error_message=execution_results[-1]["details"],
                screenshot_path=screenshot_path,
                logs=[
                    result["details"]
                    for result in execution_results
                    if "details" in result
                ],
                failed_requests=failed_requests,
            )

            print("AFTER CREATE FAILURE")
            print("DB ROOT CAUSE:", getattr(failure, "root_cause", "N/A"))
            print("DB SEVERITY:", getattr(failure, "severity", "N/A"))

    except Exception as e:
        print(f"Synthetic save tracking metrics system update execution failed: {e}")

    return {
        "url": url,
        "status": final_status,
        "tools": TOOLS,
        "total_tests": len(execution_results),
        "passed": passed,
        "failed": failed,
        "warnings": warnings,
        "test_cases": test_cases,
        "execution_results": execution_results,
        "console_errors": console_errors[:20],
        "failed_requests": failed_requests[:20],
        "duration_ms": duration_ms,
        "screenshot_path": screenshot_path,
        "video_path": video_path,
    }