from fastapi import APIRouter
from pydantic import BaseModel

from app.services.synthetic_service import (
    list_runs,
    list_failures,
    get_run,
    list_execution_logs,
    list_step_screenshots,   # Added import
)
from app.services.automation_testing_service import (
    run_automation_tests,
)

router = APIRouter(
    prefix="/synthetic",
    tags=["Synthetic"]
)


@router.get("/")
def synthetic_home():
    return {
        "message": "Synthetic API working"
    }


@router.get("/runs")
def synthetic_runs():
    runs = list_runs()

    return {
        "count": len(runs),
        "data": runs,
    }


@router.get("/run/{run_id}")
def synthetic_run(run_id: int):
    run = get_run(run_id)

    if not run:
        return {
            "error": "Run not found"
        }

    return run


@router.get("/failures")
def synthetic_failures():
    failures = list_failures()

    return {
        "count": len(failures),
        "data": failures,
    }


@router.get("/dashboard")
def synthetic_dashboard():

    runs = list_runs(limit=100)

    failures = list_failures()

    total_runs = len(runs)

    passed = len(
        [r for r in runs if r.status == "PASS"]
    )

    failed = len(
        [r for r in runs if r.status == "FAIL"]
    )

    success_rate = (
        round((passed / total_runs) * 100, 1)
        if total_runs > 0
        else 0
    )

    avg_duration = (
        round(
            sum(r.duration_ms for r in runs)
            / total_runs
        )
        if total_runs > 0
        else 0
    )

    return {
        "summary": {
            "total_runs": total_runs,
            "passed": passed,
            "failed": failed,
            "success_rate": success_rate,
            "avg_duration": avg_duration,
        },
        "recent_runs": runs[:10],
        "recent_failures": failures[:10],
    }


@router.get("/summary")
def synthetic_summary():

    runs = list_runs(limit=1000)

    total_runs = len(runs)

    passed = len(
        [r for r in runs if r.status == "PASS"]
    )

    failed = len(
        [r for r in runs if r.status == "FAIL"]
    )

    success_rate = (
        round((passed / total_runs) * 100, 1)
        if total_runs > 0
        else 0
    )

    average_duration = (
        round(
            sum(
                r.duration_ms
                for r in runs
            ) / total_runs
        )
        if total_runs > 0
        else 0
    )

    return {
        "total_runs": total_runs,
        "passed": passed,
        "failed": failed,
        "success_rate": success_rate,
        "average_duration": average_duration,
    }


class SyntheticRunRequest(BaseModel):
    url: str


@router.post("/run")
def run_synthetic_test(
    request: SyntheticRunRequest
):
    return run_automation_tests(
        request.url
    )


@router.get("/run-details/{run_id}")
def synthetic_run_details(run_id: int):

    run = get_run(run_id)

    if not run:
        return {
            "error": "Run not found"
        }

    failures = list_failures(
        run_id=run_id,
        limit=10,
    )

    logs = list_execution_logs(
        run_id=run_id
    )

    step_screenshots = list_step_screenshots(
        run_id=run_id
    )

    return {
        "run": run,
        "failures": failures,
        "logs": logs,
        "step_screenshots": step_screenshots,
    }


@router.get("/logs/{run_id}")
def synthetic_logs(run_id: int):

    logs = list_execution_logs(
        run_id=run_id
    )

    return {
        "count": len(logs),
        "data": logs,
    }
    

@router.get("/health-trend")
def health_trend():

    runs = list_runs(limit=20)

    runs.reverse()

    return [
        {
            "run_id": r.id,
            "health_score": int(r.health_score or 0),
            "duration_ms": r.duration_ms,
            "status": r.status,
        }
        for r in runs
    ]


@router.get("/browser-distribution")
def browser_distribution():

    runs = list_runs(limit=100)

    browser_counts = {}

    for run in runs:
        browser = run.browser or "unknown"

        if browser not in browser_counts:
            browser_counts[browser] = 0

        browser_counts[browser] += 1

    return [
        {
            "browser": browser,
            "count": count,
        }
        for browser, count in browser_counts.items()
    ]
    
@router.get("/duration-trend")
def duration_trend():

    runs = list_runs(limit=20)

    runs.reverse()

    return [
        {
            "run_id": r.id,
            "duration_ms": r.duration_ms,
            "status": r.status,
        }
        for r in runs
    ]
    
@router.get("/success-rate-trend")
def success_rate_trend():

    runs = list_runs(limit=20)

    runs.reverse()

    total = 0
    passed = 0

    trend = []

    for run in runs:
        total += 1

        if run.status == "PASS":
            passed += 1

        trend.append(
            {
                "run_id": run.id,
                "success_rate": round(
                    (passed / total) * 100,
                    1
                ),
            }
        )

    return trend

@router.get("/slowest-runs")
def slowest_runs():

    runs = list_runs(limit=100)

    sorted_runs = sorted(
        runs,
        key=lambda r: r.duration_ms,
        reverse=True
    )

    return [
        {
            "run_id": r.id,
            "url": r.url,
            "duration_ms": r.duration_ms,
            "status": r.status,
        }
        for r in sorted_runs[:5]
    ]
    
    
@router.get("/severity-distribution")
def severity_distribution():

    failures = list_failures()

    counts = {
        "critical": 0,
        "high": 0,
        "warning": 0,
    }

    for f in failures:
        sev = (f.severity or "warning").lower()

        if sev not in counts:
            counts[sev] = 0

        counts[sev] += 1

    return [
        {"severity": k, "count": v}
        for k, v in counts.items()
    ]
    
@router.get("/status-distribution")
def status_distribution():
    runs = list_runs(limit=100)

    passed = len([r for r in runs if r.status == "PASS"])
    failed = len([r for r in runs if r.status == "FAIL"])

    return [
        {"status": "PASS", "count": passed},
        {"status": "FAIL", "count": failed},
    ]