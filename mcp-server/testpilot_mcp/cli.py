"""Use TestPilot without Claude, for example in CI."""
from __future__ import annotations

import argparse
import asyncio
import json
import sys
from pathlib import Path

from . import browser
from .report import write_report


def main() -> None:
    parser = argparse.ArgumentParser(prog="testpilot")
    sub = parser.add_subparsers(dest="command", required=True)
    audit = sub.add_parser("audit", help="automatic checks")
    audit.add_argument("url")
    audit.add_argument("--pages", type=int, default=3)
    run = sub.add_parser("run", help="run test cases from a JSON file")
    run.add_argument("url")
    run.add_argument("cases", type=Path)
    args = parser.parse_args()

    if args.command == "audit":
        result = asyncio.run(browser.audit(args.url, args.pages))
    else:
        result = asyncio.run(browser.run_cases(args.url, json.loads(args.cases.read_text())))
    report = write_report(result)
    print(json.dumps(report, indent=2))
    sys.exit(0 if report["summary"]["passed"] == report["summary"]["total"] else 1)


if __name__ == "__main__":
    main()
