"""End to end against the demo site, which has known bugs."""
import asyncio
import json
import os
import tempfile
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from testpilot_mcp import browser
from testpilot_mcp.report import write_report

DEMO = Path(__file__).resolve().parents[1] / "demo_site"


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class EndToEnd(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(DEMO)))
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.url = f"http://127.0.0.1:{cls.server.server_port}/"
        cls.tmp = tempfile.TemporaryDirectory()
        os.environ["TESTPILOT_OUTPUT"] = cls.tmp.name

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.tmp.cleanup()

    def test_explore_finds_the_form(self):
        site = asyncio.run(browser.explore(self.url))
        self.assertIn("#email", [f["selector"] for f in site["pages"][0]["fields"]])

    def test_run_cases_finds_the_planted_bug(self):
        cases = json.loads((DEMO / "cases.json").read_text())
        run = asyncio.run(browser.run_cases(self.url, cases))
        self.assertEqual([r["status"] for r in run["results"]], ["passed", "passed", "failed", "passed"])
        report = write_report(run)
        self.assertTrue((Path(self.tmp.name) / run["results"][2]["screenshot"]).exists())
        self.assertIn("<svg", Path(report["report_html"]).read_text())

    def test_bad_selector_is_blocked_not_failed(self):
        case = {"title": "x", "steps": [{"action": "click", "target": "#nope"}, {"action": "expect_title", "value": "Demo"}]}
        run = asyncio.run(browser.run_cases(self.url, [case]))
        self.assertEqual(run["results"][0]["status"], "blocked")

    def test_audit_finds_planted_problems(self):
        run = asyncio.run(browser.audit(self.url))
        failed = {c["name"] for c in run["checks"] if c["status"] == "failed"}
        for name in ("No broken internal links", "Form fields have labels", "Images have alt text"):
            self.assertIn(name, failed)
        write_report(run)

    def test_guards(self):
        with self.assertRaises(ValueError):
            browser.check_url("file:///etc/passwd")
        os.environ["SOME_OTHER_KEY"] = "secret"
        with self.assertRaises(ValueError):
            browser.resolve_value("${SOME_OTHER_KEY}")
        with self.assertRaises(ValueError):
            browser.validate_cases([{"title": "no assertion", "steps": [{"action": "goto"}]}])


if __name__ == "__main__":
    unittest.main()
