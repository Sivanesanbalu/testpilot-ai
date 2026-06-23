import base64
import json
import os
import uuid
from urllib.error import HTTPError
from urllib.parse import quote, urljoin
from urllib.request import Request, urlopen

from app.services.integration_service import get_integration_data


def create_bug_ticket(
    user_id,
    provider,
    bug,
    base_url="http://127.0.0.1:8000",
    repository=None,
    jira_project_key=None
):
    integration = get_integration_data(
        user_id
    )
    provider = provider.lower()
    prepared = _prepare_bug_payload(
        bug,
        base_url
    )

    if provider == "github":
        return _create_github_issue(
            integration,
            prepared,
            repository
        )

    if provider == "jira":
        return _create_jira_issue(
            integration,
            prepared,
            jira_project_key
        )

    raise ValueError(
        "provider must be github or jira"
    )


def _create_github_issue(
    integration,
    bug,
    repository=None
):
    token = integration.get(
        "github_token"
    )
    repo = (
        repository
        or integration.get("github_repository")
    )

    if not token:
        raise ValueError(
            "GitHub token is not configured"
        )

    if not repo:
        raise ValueError(
            "GitHub repository is required, for example owner/repo"
        )

    payload = {
        "title": _ticket_title(bug),
        "body": _markdown_body(bug),
        "labels": [
            "testpilot-ai",
            f"severity:{bug['severity'].lower()}",
        ],
    }
    url = f"https://api.github.com/repos/{repo}/issues"
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        "User-Agent": "TestPilot-AI",
    }

    try:
        data = _post_json(
            url,
            payload,
            headers
        )
    except HTTPError as e:
        if e.code != 422:
            raise

        payload.pop(
            "labels",
            None
        )
        data = _post_json(
            url,
            payload,
            headers
        )

    return {
        "status": "created",
        "provider": "github",
        "ticket_id": data.get("number"),
        "ticket_key": f"#{data.get('number')}",
        "ticket_url": data.get("html_url"),
        "severity": bug["severity"],
        "screenshot_url": bug.get("screenshot_url"),
        "screenshot_attached": bool(bug.get("screenshot_url")),
        "rca_attached": bool(bug.get("rca")),
        "attachments": {
            "mode": "embedded",
            "screenshot_attached": bool(bug.get("screenshot_url")),
            "rca_attached": bool(bug.get("rca")),
        },
    }


def _create_jira_issue(
    integration,
    bug,
    project_key=None
):
    email = integration.get(
        "jira_email"
    )
    token = integration.get(
        "jira_token"
    )
    domain = integration.get(
        "jira_domain"
    )
    project = (
        project_key
        or integration.get("jira_project_key")
    )

    if not email or not token or not domain:
        raise ValueError(
            "Jira email, API token, and domain are not configured"
        )

    if not project:
        raise ValueError(
            "Jira project key is required"
        )

    if not domain.startswith("http"):
        domain = f"https://{domain}"

    payload = {
        "fields": {
            "project": {
                "key": project
            },
            "summary": _ticket_title(bug),
            "description": _jira_description(bug),
            "issuetype": {
                "name": "Bug"
            },
            "priority": {
                "name": _jira_priority(bug["severity"])
            },
            "labels": [
                "testpilot-ai",
                f"severity-{bug['severity'].lower()}",
            ],
        }
    }
    headers = {
        "Authorization": "Basic "
        + base64.b64encode(
            f"{email}:{token}".encode("utf-8")
        ).decode("utf-8"),
        "Accept": "application/json",
        "Content-Type": "application/json",
    }

    try:
        data = _post_json(
            urljoin(domain, "/rest/api/3/issue"),
            payload,
            headers
        )
    except HTTPError as e:
        if e.code != 400:
            raise

        payload["fields"].pop(
            "priority",
            None
        )
        data = _post_json(
            urljoin(domain, "/rest/api/3/issue"),
            payload,
            headers
        )

    ticket_url = (
        f"{domain.rstrip('/')}/browse/{data.get('key')}"
        if data.get("key")
        else None
    )

    attachments = _attach_jira_evidence(
        domain,
        data.get("key"),
        bug,
        headers["Authorization"]
    )

    return {
        "status": "created",
        "provider": "jira",
        "ticket_id": data.get("id"),
        "ticket_key": data.get("key"),
        "ticket_url": ticket_url,
        "severity": bug["severity"],
        "screenshot_url": bug.get("screenshot_url"),
        "screenshot_attached": attachments.get("screenshot_attached", False),
        "rca_attached": attachments.get("rca_attached", False),
        "attachments": attachments,
    }


def _prepare_bug_payload(
    bug,
    base_url
):
    screenshot = (
        bug.get("screenshot_after")
        or bug.get("screenshot")
        or bug.get("screenshot_before")
    )
    screenshot_url = (
        urljoin(
            f"{base_url.rstrip('/')}/",
            quote(screenshot)
        )
        if screenshot
        else None
    )

    return {
        **bug,
        "severity": _normalize_severity(
            bug.get("severity")
        ),
        "screenshot_path": screenshot,
        "screenshot_url": screenshot_url,
    }


def _ticket_title(
    bug
):
    bug_id = bug.get(
        "id",
        "BUG"
    )
    title = bug.get(
        "title",
        "TestPilot AI bug"
    )

    return f"[{bug['severity']}] {bug_id}: {title}"


def _markdown_body(
    bug
):
    sections = [
        "## TestPilot AI Bug",
        f"**Severity:** {bug['severity']}",
        f"**Status:** {bug.get('status', 'New')}",
        f"**Failed Step:** {bug.get('failed_step') or 'N/A'}",
        f"**Reason:** {bug.get('reason') or 'N/A'}",
        "",
        "## Evidence",
        f"**Screenshot:** {bug.get('screenshot_url') or 'Not captured'}",
        "",
        "## Root Cause Analysis",
        _rca_text(bug),
        "",
        "## Suggested Fix",
        bug.get("suggested_fix") or "Review the RCA and replay the captured steps.",
    ]

    fix = bug.get(
        "ai_fix_recommendation",
        {}
    )

    if fix:
        sections.extend(
            [
                "",
                "## AI Fix Recommendation",
                f"**Issue:** {fix.get('issue', 'N/A')}",
                f"**Priority:** {fix.get('priority', 'N/A')}",
                "```",
                fix.get("playwright_fix", "No Playwright fix generated."),
                "```",
            ]
        )

    return "\n".join(sections)


def _jira_description(
    bug
):
    text = _markdown_body(
        bug
    )

    return {
        "type": "doc",
        "version": 1,
        "content": [
            {
                "type": "paragraph",
                "content": [
                    {
                        "type": "text",
                        "text": text,
                    }
                ],
            }
        ],
    }


def _rca_text(
    bug
):
    rca = bug.get(
        "rca",
        {}
    )

    if not rca:
        return "No RCA captured."

    diagnosis = (
        rca.get("ai_diagnosis")
        or rca.get("debugging_agent", {}).get("ai_diagnosis")
        or {}
    )

    details = [
        f"**Hypothesis:** {rca.get('hypothesis', 'N/A')}",
        f"**Exact Cause:** {rca.get('exact_cause', 'N/A')}",
        f"**Confidence:** {rca.get('confidence', 'N/A')}%",
        f"**AI Diagnosis:** {diagnosis.get('explanation') or diagnosis.get('issue') or 'N/A'}",
        f"**Recommended Selector:** {diagnosis.get('recommended_selector') or rca.get('suggested_selector') or 'N/A'}",
    ]

    state = rca.get(
        "element_state",
        {}
    )

    if state:
        details.extend(
            [
                "",
                "### Element State",
                f"- Found: {state.get('found')}",
                f"- Visible: {state.get('visible')}",
                f"- Enabled: {state.get('enabled')}",
                f"- Covered By: {state.get('covered_by') or 'No'}",
            ]
        )

    return "\n".join(details)


def _jira_priority(
    severity
):
    mapping = {
        "Critical": "Highest",
        "High": "High",
        "Major": "High",
        "Medium": "Medium",
        "Minor": "Medium",
        "Low": "Low",
    }

    return mapping.get(
        severity,
        "High"
    )


def _normalize_severity(
    severity
):
    if not severity:
        return "High"

    value = str(
        severity
    ).strip().lower()

    mapping = {
        "blocker": "Critical",
        "critical": "Critical",
        "p0": "Critical",
        "p1": "High",
        "high": "High",
        "major": "High",
        "medium": "Medium",
        "minor": "Medium",
        "p2": "Medium",
        "low": "Low",
        "trivial": "Low",
        "p3": "Low",
    }

    return mapping.get(
        value,
        str(severity).strip() or "High"
    )


def _attach_jira_evidence(
    domain,
    issue_key,
    bug,
    authorization
):
    result = {
        "screenshot_attached": False,
        "rca_attached": False,
        "errors": [],
    }

    if not issue_key:
        result["errors"].append(
            "Jira issue key was not returned"
        )
        return result

    headers = {
        "Authorization": authorization,
        "Accept": "application/json",
        "X-Atlassian-Token": "no-check",
        "User-Agent": "TestPilot-AI",
    }
    attachment_url = urljoin(
        domain,
        f"/rest/api/3/issue/{issue_key}/attachments"
    )

    screenshot_path = bug.get(
        "screenshot_path"
    )
    if screenshot_path:
        try:
            _post_multipart_file(
                attachment_url,
                headers,
                screenshot_path,
                "image/png"
            )
            result["screenshot_attached"] = True
        except Exception as e:
            result["errors"].append(
                f"screenshot: {e}"
            )

    if bug.get("rca"):
        try:
            _post_multipart_bytes(
                attachment_url,
                headers,
                f"{bug.get('id', 'bug')}-rca.md",
                _rca_text(bug).encode("utf-8"),
                "text/markdown"
            )
            result["rca_attached"] = True
        except Exception as e:
            result["errors"].append(
                f"rca: {e}"
            )

    return result


def _post_multipart_file(
    url,
    headers,
    path,
    content_type
):
    if not os.path.exists(path):
        raise FileNotFoundError(
            path
        )

    with open(path, "rb") as file:
        content = file.read()

    _post_multipart_bytes(
        url,
        headers,
        os.path.basename(path),
        content,
        content_type
    )


def _post_multipart_bytes(
    url,
    headers,
    filename,
    content,
    content_type
):
    boundary = f"----TestPilotAI{uuid.uuid4().hex}"
    body = b"".join(
        [
            f"--{boundary}\r\n".encode("utf-8"),
            (
                'Content-Disposition: form-data; name="file"; '
                f'filename="{filename}"\r\n'
            ).encode("utf-8"),
            f"Content-Type: {content_type}\r\n\r\n".encode("utf-8"),
            content,
            b"\r\n",
            f"--{boundary}--\r\n".encode("utf-8"),
        ]
    )
    multipart_headers = {
        **headers,
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "Content-Length": str(len(body)),
    }
    request = Request(
        url,
        data=body,
        headers=multipart_headers,
        method="POST"
    )

    with urlopen(
        request,
        timeout=30
    ) as response:
        response.read()


def _post_json(
    url,
    payload,
    headers
):
    request = Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST"
    )

    with urlopen(
        request,
        timeout=30
    ) as response:
        return json.loads(
            response.read().decode("utf-8")
        )
