# TestPilot MCP: Claude as your test engineer

Connect this to Claude, give it a website address, and it explores the site, writes test cases,
runs them in a real browser and gives you a report with graphs. No extra API key, no database.

## Install

You need Python 3.11 or newer. This downloads only the connector, not the whole repository:

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/Sivanesanbalu/testpilot-ai.git
cd testpilot-ai && git sparse-checkout set mcp-server && cd mcp-server
python3 -m venv .venv && .venv/bin/pip install . && .venv/bin/playwright install chromium
```

Connect to **Claude Code**:

```bash
claude mcp add testpilot -e TESTPILOT_OUTPUT="$HOME/testpilot-reports" -- "$PWD/.venv/bin/testpilot-mcp"
```

Connect to **Claude Desktop** (Settings, Developer, Edit Config):

```json
{"mcpServers": {"testpilot": {
  "command": "/full/path/to/mcp-server/.venv/bin/testpilot-mcp",
  "env": {"TESTPILOT_OUTPUT": "/full/path/for/reports"}}}}
```

## Use

Ask Claude:

> Test https://my-site.example like a test engineer. Cover sign up and search, and give me the bugs.

## What you get

| Tool | What it does |
| --- | --- |
| `explore_site` | Finds pages, form fields, buttons and errors |
| `audit_site` | Load time and weight, accessibility basics, SEO, security headers, cookies, broken links, console errors, phone layout |
| `run_tests` | Functional, negative, boundary, UI and mobile test cases, each in a fresh browser |

Every run writes an HTML report (pass/fail donut, results by area, pass rate over time, steps and
screenshots of failures), plus JSON and JUnit XML for CI.

**failed** means the site did not do what the test expected. **blocked** means the test could not
run, usually a wrong selector.

## Without Claude

```bash
.venv/bin/testpilot audit https://my-site.example
.venv/bin/testpilot run https://my-site.example cases.json
```

The exit code is 1 when anything does not pass. See `demo_site/cases.json` for the case format.

## Logins

Do not paste passwords into the chat. Set `TESTPILOT_SECRET_PASSWORD` in the connector's `env`, and
tests use `${PASSWORD}`. Only variables with that prefix can be read, and only typed on the site
under test. Screenshots and reports can still show data from the page, so use test accounts.

## Settings

| Variable | Meaning |
| --- | --- |
| `TESTPILOT_OUTPUT` | Report folder (default `./testpilot-reports`) |
| `TESTPILOT_HEADED=1` | Show the browser while it works |

## Limits

These are quick checks, not a full audit. There is no load testing, penetration testing, full WCAG
review, or Firefox and Safari runs. Test only sites you own or have permission to test.

## Develop

```bash
.venv/bin/python -m unittest -v tests.test_e2e
```

MIT licensed.
