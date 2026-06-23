import html
import json
import os
import time
import uuid
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from io import BytesIO
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

from playwright.sync_api import sync_playwright

from app.services.firebase_service import db
from app.services.qa_report_service import generate_qa_report
from app.services.screenshot_service import capture_screenshot


MAX_LINKS = 80
MAX_LOAD_REQUESTS = 250
MAX_WORKERS = 25
REPORT_DIR = "exports"


def scan_broken_links(url: str, max_links: int = 50):
    max_links = _clamp(max_links, 1, MAX_LINKS)
    started_at = _now()

    links = _collect_page_links(url, max_links)
    results = []

    with ThreadPoolExecutor(max_workers=min(12, max_links)) as executor:
        futures = [
            executor.submit(_probe_url, link["url"], link["source"])
            for link in links
        ]

        for future in as_completed(futures):
            results.append(future.result())

    broken = [
        result
        for result in results
        if result["status"] in {"broken", "timeout", "error"}
        or (
            result.get("status_code") is not None
            and result["status_code"] >= 400
        )
    ]

    return {
        "type": "broken_link_scan",
        "url": url,
        "started_at": started_at,
        "finished_at": _now(),
        "links_checked": len(results),
        "broken_count": len(broken),
        "passed_count": len(results) - len(broken),
        "broken_links": sorted(
            broken,
            key=lambda item: (
                item.get("status_code") or 999,
                item["url"],
            ),
        ),
        "results": sorted(results, key=lambda item: item["url"]),
    }


def export_excel_report(url: str):
    report = generate_qa_report(url)
    os.makedirs(REPORT_DIR, exist_ok=True)
    filename = os.path.join(
        REPORT_DIR,
        f"testpilot-qa-report-{uuid.uuid4()}.xlsx",
    )

    sheets = {
        "Summary": [
            ["Field", "Value"],
            ["Website", url],
            ["Website Type", report.get("website_type", "Unknown")],
            ["Overall Score", report.get("overall_score", "")],
            ["Grade", report.get("grade", "")],
            ["Created At", _now()],
        ],
        "Performance": _dict_sheet(report.get("performance", {})),
        "Accessibility": _accessibility_sheet(report.get("accessibility", {})),
        "Bugs": _bugs_sheet(report.get("bugs", {})),
    }

    _write_xlsx(filename, sheets)

    return filename


def capture_screenshot_with_history(
    url: str,
    project_id: str | None = None,
    label: str | None = None,
):
    screenshot = capture_screenshot(url)
    record = {
        "url": url,
        "project_id": project_id,
        "label": label or "Manual Capture",
        "screenshot": screenshot.get("screenshot"),
        "path": screenshot.get("path"),
        "created_at": _now(),
        "status": screenshot.get("status", "captured"),
    }

    doc_ref = db.collection("screenshot_history").document()
    doc_ref.set(record)
    record["id"] = doc_ref.id

    return record


def get_screenshot_history(
    project_id: str | None = None,
    url: str | None = None,
    limit: int = 20,
):
    limit = _clamp(limit, 1, 100)
    docs = db.collection("screenshot_history").stream()
    history = []

    for doc in docs:
        item = doc.to_dict()
        item["id"] = doc.id

        if project_id and item.get("project_id") != project_id:
            continue

        if url and item.get("url") != url:
            continue

        history.append(item)

    history.sort(
        key=lambda item: item.get("created_at", ""),
        reverse=True,
    )

    return {
        "items": history[:limit],
        "total": len(history),
    }


def run_load_test(
    url: str,
    virtual_users: int = 5,
    requests_per_user: int = 5,
):
    virtual_users = _clamp(virtual_users, 1, MAX_WORKERS)
    requests_per_user = _clamp(requests_per_user, 1, 20)
    total_requests = min(
        virtual_users * requests_per_user,
        MAX_LOAD_REQUESTS,
    )

    return _run_http_probe(
        url=url,
        mode="load",
        total_requests=total_requests,
        concurrency=virtual_users,
    )


def run_stress_test(
    url: str,
    start_users: int = 5,
    step_users: int = 5,
    steps: int = 4,
):
    start_users = _clamp(start_users, 1, MAX_WORKERS)
    step_users = _clamp(step_users, 1, MAX_WORKERS)
    steps = _clamp(steps, 1, 6)
    phases = []

    for step in range(steps):
        users = min(start_users + step * step_users, MAX_WORKERS)
        phase = _run_http_probe(
            url=url,
            mode="stress",
            total_requests=users * 3,
            concurrency=users,
        )
        phase["phase"] = step + 1
        phase["virtual_users"] = users
        phases.append(phase)

    failed_phases = [
        phase
        for phase in phases
        if phase["error_rate"] > 5 or phase["p95_ms"] > 3000
    ]

    return {
        "type": "stress_test",
        "url": url,
        "started_at": phases[0]["started_at"] if phases else _now(),
        "finished_at": _now(),
        "phases": phases,
        "breaking_point": failed_phases[0]["virtual_users"]
        if failed_phases
        else None,
        "status": "degraded" if failed_phases else "stable",
    }


def save_test_schedule(
    project_id: str,
    url: str,
    frequency: str,
    test_types: list[str],
    time_of_day: str = "09:00",
    timezone_name: str = "UTC",
    enabled: bool = True,
):
    allowed_frequencies = {
        "hourly",
        "daily",
        "weekly",
        "monthly",
    }

    if frequency not in allowed_frequencies:
        raise ValueError(
            "frequency must be one of hourly, daily, weekly, monthly"
        )

    schedule = {
        "project_id": project_id,
        "url": url,
        "frequency": frequency,
        "test_types": test_types,
        "time_of_day": time_of_day,
        "timezone": timezone_name,
        "enabled": enabled,
        "updated_at": _now(),
    }

    doc_ref = db.collection("test_schedules").document(project_id)
    existing = doc_ref.get()

    if not existing.exists:
        schedule["created_at"] = _now()

    doc_ref.set(schedule, merge=True)
    schedule["id"] = project_id

    return schedule


def get_test_schedules(project_id: str | None = None):
    if project_id:
        doc = db.collection("test_schedules").document(project_id).get()

        if not doc.exists:
            return {
                "items": [],
                "total": 0,
            }

        item = doc.to_dict()
        item["id"] = doc.id

        return {
            "items": [item],
            "total": 1,
        }

    items = []
    for doc in db.collection("test_schedules").stream():
        item = doc.to_dict()
        item["id"] = doc.id
        items.append(item)

    items.sort(
        key=lambda item: item.get("updated_at", ""),
        reverse=True,
    )

    return {
        "items": items,
        "total": len(items),
    }


def _collect_page_links(url: str, max_links: int):
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=60000)
        raw_links = page.evaluate(
            """
            () => {
              const items = [];
              const push = (source, value) => {
                if (value) items.push({ source, url: value });
              };
              document.querySelectorAll('a[href]').forEach((node) => push('anchor', node.href));
              document.querySelectorAll('img[src]').forEach((node) => push('image', node.src));
              document.querySelectorAll('script[src]').forEach((node) => push('script', node.src));
              document.querySelectorAll('link[href]').forEach((node) => push('asset', node.href));
              return items;
            }
            """
        )
        browser.close()

    seen = set()
    links = []

    for item in raw_links:
        absolute = urljoin(url, item.get("url", ""))
        parsed = urlparse(absolute)

        if parsed.scheme not in {"http", "https"}:
            continue

        normalized = absolute.split("#")[0]

        if normalized in seen:
            continue

        seen.add(normalized)
        links.append(
            {
                "source": item.get("source", "link"),
                "url": normalized,
            }
        )

        if len(links) >= max_links:
            break

    return links


def _probe_url(url: str, source: str = "request"):
    started = time.perf_counter()

    try:
        request = Request(
            url,
            method="GET",
            headers={
                "User-Agent": "TestPilotAI/1.0",
            },
        )

        with urlopen(request, timeout=10) as response:
            status_code = response.getcode()
            elapsed_ms = round((time.perf_counter() - started) * 1000)

            return {
                "url": url,
                "source": source,
                "status": "passed" if status_code < 400 else "broken",
                "status_code": status_code,
                "response_time_ms": elapsed_ms,
                "content_type": response.headers.get("content-type", ""),
            }

    except HTTPError as error:
        return {
            "url": url,
            "source": source,
            "status": "broken",
            "status_code": error.code,
            "response_time_ms": round(
                (time.perf_counter() - started) * 1000
            ),
            "error": str(error),
        }
    except TimeoutError:
        return {
            "url": url,
            "source": source,
            "status": "timeout",
            "status_code": None,
            "response_time_ms": round(
                (time.perf_counter() - started) * 1000
            ),
            "error": "Request timed out",
        }
    except URLError as error:
        return {
            "url": url,
            "source": source,
            "status": "error",
            "status_code": None,
            "response_time_ms": round(
                (time.perf_counter() - started) * 1000
            ),
            "error": str(error.reason),
        }
    except Exception as error:
        return {
            "url": url,
            "source": source,
            "status": "error",
            "status_code": None,
            "response_time_ms": round(
                (time.perf_counter() - started) * 1000
            ),
            "error": str(error),
        }


def _run_http_probe(
    url: str,
    mode: str,
    total_requests: int,
    concurrency: int,
):
    started_at = _now()
    started = time.perf_counter()
    results = []

    with ThreadPoolExecutor(max_workers=concurrency) as executor:
        futures = [
            executor.submit(_probe_url, url, mode)
            for _ in range(total_requests)
        ]

        for future in as_completed(futures):
            results.append(future.result())

    duration_ms = round((time.perf_counter() - started) * 1000)
    response_times = sorted(
        result["response_time_ms"]
        for result in results
    )
    failures = [
        result
        for result in results
        if result["status"] != "passed"
    ]

    return {
        "type": f"{mode}_test",
        "url": url,
        "started_at": started_at,
        "finished_at": _now(),
        "virtual_users": concurrency,
        "total_requests": len(results),
        "passed": len(results) - len(failures),
        "failed": len(failures),
        "error_rate": round((len(failures) / max(len(results), 1)) * 100, 2),
        "average_ms": round(
            sum(response_times) / max(len(response_times), 1)
        ),
        "p95_ms": _percentile(response_times, 95),
        "requests_per_second": round(
            len(results) / max(duration_ms / 1000, 0.001),
            2,
        ),
        "duration_ms": duration_ms,
        "status": "passed" if not failures else "failed",
        "sample_failures": failures[:5],
    }


def _percentile(values: list[int], percentile: int):
    if not values:
        return 0

    index = min(
        len(values) - 1,
        round((percentile / 100) * (len(values) - 1)),
    )

    return values[index]


def _dict_sheet(data: dict):
    rows = [["Metric", "Value"]]

    for key, value in data.items():
        rows.append([key, json.dumps(value) if isinstance(value, dict) else value])

    return rows


def _accessibility_sheet(data: dict):
    rows = [["Severity", "Type", "Details"]]

    for issue in data.get("issues", []):
        rows.append(
            [
                issue.get("severity", ""),
                issue.get("type", ""),
                issue.get("details", ""),
            ]
        )

    if len(rows) == 1:
        rows.append(["", "No issues found", ""])

    return rows


def _bugs_sheet(data: dict):
    rows = [["Severity", "Type", "Details", "Expected", "Actual"]]

    for bug in data.get("bugs_found", []):
        rows.append(
            [
                bug.get("severity", ""),
                bug.get("type", ""),
                bug.get("details", ""),
                bug.get("expected_result", ""),
                bug.get("actual_result", ""),
            ]
        )

    if len(rows) == 1:
        rows.append(["", "No bugs found", "", "", ""])

    return rows


def _write_xlsx(path: str, sheets: dict[str, list[list[object]]]):
    shared_strings = []
    shared_index = {}
    sheet_xml = {}

    for sheet_name, rows in sheets.items():
        sheet_xml[sheet_name] = _sheet_xml(
            rows,
            shared_strings,
            shared_index,
        )

    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as workbook:
        workbook.writestr(
            "[Content_Types].xml",
            _content_types(len(sheets)),
        )
        workbook.writestr("_rels/.rels", _root_rels())
        workbook.writestr("xl/workbook.xml", _workbook_xml(list(sheets.keys())))
        workbook.writestr("xl/_rels/workbook.xml.rels", _workbook_rels(len(sheets)))
        workbook.writestr("xl/sharedStrings.xml", _shared_strings_xml(shared_strings))
        workbook.writestr("xl/styles.xml", _styles_xml())

        for index, xml in enumerate(sheet_xml.values(), start=1):
            workbook.writestr(f"xl/worksheets/sheet{index}.xml", xml)


def _sheet_xml(rows, shared_strings, shared_index):
    row_xml = []

    for row_number, row in enumerate(rows, start=1):
        cells = []

        for column_index, value in enumerate(row, start=1):
            reference = f"{_column_name(column_index)}{row_number}"

            if isinstance(value, (int, float)) and not isinstance(value, bool):
                cells.append(f'<c r="{reference}"><v>{value}</v></c>')
            else:
                text = "" if value is None else str(value)

                if text not in shared_index:
                    shared_index[text] = len(shared_strings)
                    shared_strings.append(text)

                cells.append(
                    f'<c r="{reference}" t="s"><v>{shared_index[text]}</v></c>'
                )

        row_xml.append(f'<row r="{row_number}">{"".join(cells)}</row>')

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<sheetData>'
        f'{"".join(row_xml)}'
        '</sheetData>'
        '</worksheet>'
    )


def _content_types(sheet_count: int):
    sheets = "".join(
        f'<Override PartName="/xl/worksheets/sheet{index}.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        for index in range(1, sheet_count + 1)
    )

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>'
        f"{sheets}"
        '</Types>'
    )


def _root_rels():
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        '</Relationships>'
    )


def _workbook_xml(sheet_names):
    sheets = "".join(
        f'<sheet name="{html.escape(name)}" sheetId="{index}" r:id="rId{index}"/>'
        for index, name in enumerate(sheet_names, start=1)
    )

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        f"<sheets>{sheets}</sheets>"
        '</workbook>'
    )


def _workbook_rels(sheet_count: int):
    sheets = "".join(
        f'<Relationship Id="rId{index}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{index}.xml"/>'
        for index in range(1, sheet_count + 1)
    )
    shared_strings_id = sheet_count + 1
    styles_id = sheet_count + 2

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f"{sheets}"
        f'<Relationship Id="rId{shared_strings_id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>'
        f'<Relationship Id="rId{styles_id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        '</Relationships>'
    )


def _shared_strings_xml(strings):
    items = "".join(
        f"<si><t>{html.escape(value)}</t></si>"
        for value in strings
    )

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="{len(strings)}" uniqueCount="{len(strings)}">'
        f"{items}"
        '</sst>'
    )


def _styles_xml():
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>'
        '<fills count="1"><fill><patternFill patternType="none"/></fill></fills>'
        '<borders count="1"><border/></borders>'
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        '<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellXfs>'
        '</styleSheet>'
    )


def _column_name(index: int):
    name = ""

    while index:
        index, remainder = divmod(index - 1, 26)
        name = chr(65 + remainder) + name

    return name


def _clamp(value: int, minimum: int, maximum: int):
    return max(minimum, min(maximum, int(value)))


def _now():
    return datetime.now(timezone.utc).isoformat()
