"""Turn a run into an HTML report with graphs, plus JSON and JUnit XML. No JavaScript, no CDN."""
from __future__ import annotations

import json
import math
import re
from collections import Counter
from datetime import datetime
from html import escape
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree

from .browser import output_dir

COLORS = {"passed": "#2e9e5b", "failed": "#d64545", "blocked": "#d99a1e"}
SEVERITY = {"critical": 0, "high": 1, "medium": 2, "low": 3}


def rows(run: dict) -> list[dict]:
    """Audit checks and test results in one shape: group, name, status."""
    if run["kind"] == "audit":
        return [{"group": c["category"], "name": c["name"], "status": c["status"]} for c in run["checks"]]
    return [{"group": r["type"], "name": r["title"], "status": r["status"]} for r in run["results"]]


def summarize(run: dict) -> dict:
    counts = Counter(row["status"] for row in rows(run))
    total = sum(counts.values())
    return {"total": total, **{k: counts.get(k, 0) for k in COLORS},
            "pass_rate": round(100 * counts.get("passed", 0) / total, 1) if total else 0.0}


def donut(summary: dict) -> str:
    radius, length, offset, arcs = 60, 2 * math.pi * 60, 0.0, []
    for status, color in COLORS.items():
        share = summary[status] / summary["total"] if summary["total"] else 0
        if share:
            arcs.append(f'<circle r="{radius}" cx="80" cy="80" fill="none" stroke="{color}" stroke-width="24" '
                        f'stroke-dasharray="{share * length} {length}" stroke-dashoffset="{-offset * length}" '
                        f'transform="rotate(-90 80 80)"><title>{status}: {summary[status]}</title></circle>')
            offset += share
    return (f'<svg viewBox="0 0 160 160" width="180" role="img" aria-label="Results">{"".join(arcs)}'
            f'<text x="80" y="87" text-anchor="middle" font-size="22" fill="currentColor">{summary["pass_rate"]:.0f}%</text></svg>')


def bars(run: dict) -> str:
    groups: dict[str, Counter] = {}
    for row in rows(run):
        groups.setdefault(row["group"], Counter())[row["status"]] += 1
    widest = max((sum(c.values()) for c in groups.values()), default=1)
    out = []
    for name, counts in sorted(groups.items()):
        parts = "".join(f'<span style="width:{100 * counts[s] / widest}%;background:{c}" title="{s}: {counts[s]}"></span>'
                        for s, c in COLORS.items() if counts[s])
        out.append(f'<div class="bar"><label>{escape(name)}</label><div>{parts}</div>'
                   f'<small>{counts["passed"]}/{sum(counts.values())}</small></div>')
    return "".join(out)


def trend(history: list[dict]) -> str:
    if len(history) < 2:
        return "<p>Run this again later to see the pass rate over time.</p>"
    points = [(20 + i * 560 / (len(history) - 1), 120 - h["pass_rate"]) for i, h in enumerate(history)]
    line = " ".join(f"{x:.1f},{y:.1f}" for x, y in points)
    dots = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4"><title>{escape(h["when"])}: {h["pass_rate"]}%</title></circle>'
                   for (x, y), h in zip(points, history))
    return (f'<svg viewBox="0 0 600 140" width="100%" fill="#4a78d0" role="img" aria-label="Pass rate over time">'
            f'<path d="M20 20H580M20 70H580M20 120H580" stroke="#8884" fill="none"/>'
            f'<text x="0" y="14" font-size="10">100%</text><text x="0" y="134" font-size="10">0%</text>'
            f'<text x="580" y="{points[-1][1] - 8:.1f}" font-size="11" text-anchor="end">latest {history[-1]["pass_rate"]:.0f}%</text>'
            f'<polyline points="{line}" fill="none" stroke="#4a78d0" stroke-width="2"/>{dots}</svg>')


def describe(step: dict) -> str:
    return " ".join(str(step[k]) for k in ("action", "target", "value") if step.get(k) not in (None, ""))


def table(run: dict) -> str:
    if run["kind"] == "audit":
        ordered = sorted(run["checks"], key=lambda c: (c["status"] == "passed", SEVERITY[c["severity"]]))
        body = "".join(
            f'<tr><td class="{c["status"]}">{c["status"]}</td><td>{escape(c["severity"])}</td><td>{escape(c["category"])}</td>'
            f'<td>{escape(c["name"])}<br><small>{escape(str(c["detail"]))}</small></td><td><small>{escape(c["page"])}</small></td></tr>'
            for c in ordered)
        return f"<table><tr><th>Result</th><th>Severity</th><th>Area</th><th>Check</th><th>Page</th></tr>{body}</table>"
    body = []
    for r in sorted(run["results"], key=lambda r: r["status"] == "passed"):
        steps = "".join(f"<li>{escape(describe(s))}</li>" for s in r["steps"])
        extra = f'<p class="{r["status"]}">{escape(r["error"])}</p>' if r.get("error") else ""
        if r.get("console_errors"):
            extra += f'<p><small>Console: {escape("; ".join(r["console_errors"]))}</small></p>'
        if r.get("screenshot"):
            extra += f'<a href="{escape(r["screenshot"])}"><img src="{escape(r["screenshot"])}" alt="screenshot at failure"></a>'
        body.append(f'<tr><td class="{r["status"]}">{r["status"]}</td><td>{escape(str(r["priority"]))}</td><td>{escape(str(r["type"]))}</td>'
                    f'<td><details><summary>{escape(str(r["id"]))} {escape(r["title"])}</summary><ol>{steps}</ol></details>{extra}</td>'
                    f'<td>{r["seconds"]}s<br><small>{r["device"]}</small></td></tr>')
    return f"<table><tr><th>Result</th><th>Priority</th><th>Type</th><th>Test case</th><th>Time</th></tr>{''.join(body)}</table>"


def junit(run: dict, path: Path) -> None:
    summary = summarize(run)
    suite = ElementTree.Element("testsuite", name=run["url"], tests=str(summary["total"]),
                                failures=str(summary["failed"]), errors=str(summary["blocked"]))
    items = run["checks"] if run["kind"] == "audit" else run["results"]
    for row, item in zip(rows(run), items):
        case = ElementTree.SubElement(suite, "testcase", classname=row["group"], name=row["name"])
        if row["status"] != "passed":
            tag = "failure" if row["status"] == "failed" else "error"
            ElementTree.SubElement(case, tag, message=str(item.get("error") or item.get("detail", "")))
    ElementTree.ElementTree(suite).write(path, encoding="utf-8", xml_declaration=True)


def write_report(run: dict) -> dict:
    folder = output_dir()
    now = datetime.now()
    host = re.sub(r"[^A-Za-z0-9.-]", "_", urlparse(run["url"]).netloc)
    name = f"{host}-{run['kind']}-{now:%Y%m%d-%H%M%S-%f}"
    summary = summarize(run)

    history_file = folder / f"history-{host}-{run['kind']}.json"
    history = json.loads(history_file.read_text()) if history_file.exists() else []
    history = (history + [{"when": now.isoformat(timespec="seconds"), **summary}])[-30:]
    history_file.write_text(json.dumps(history, indent=1))

    html = f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>TestPilot report: {escape(host)}</title><style>
:root{{color-scheme:light dark}}body{{font:15px system-ui;max-width:1000px;margin:2rem auto;padding:0 1rem}}
.cards{{display:flex;gap:2rem;flex-wrap:wrap;align-items:center}}.cards b{{display:block;font-size:2rem}}
.bar{{display:flex;gap:.7rem;align-items:center;margin:.3rem 0}}.bar label{{width:9rem}}.bar div{{flex:1;display:flex;height:16px}}
table{{border-collapse:collapse;width:100%}}td,th{{border-bottom:1px solid #8884;padding:.4rem;text-align:left;vertical-align:top}}
img{{max-width:320px;border:1px solid #8886}}.passed{{color:{COLORS['passed']}}}.failed{{color:{COLORS['failed']}}}.blocked{{color:{COLORS['blocked']}}}
</style><h1>{'Site audit' if run['kind'] == 'audit' else 'Test run'}</h1><p>{escape(run['url'])} · {now:%d %b %Y %H:%M}</p>
<div class="cards">{donut(summary)}<div><b>{summary['total']}</b>total</div><div class="passed"><b>{summary['passed']}</b>passed</div>
<div class="failed"><b>{summary['failed']}</b>failed</div><div class="blocked"><b>{summary['blocked']}</b>blocked</div></div>
<h2>By area</h2>{bars(run)}<h2>Pass rate over time</h2>{trend(history)}<h2>Details</h2>{table(run)}</html>"""

    paths = {kind: folder / f"{name}.{kind}" for kind in ("html", "json", "xml")}
    paths["html"].write_text(html, encoding="utf-8")
    paths["json"].write_text(json.dumps(run, indent=1), encoding="utf-8")
    junit(run, paths["xml"])
    return {"summary": summary, "report_html": str(paths["html"]),
            "report_json": str(paths["json"]), "report_junit": str(paths["xml"])}
