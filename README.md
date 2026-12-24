# TestPilot AI

An AI test engineer for websites.

## Use it with Claude (quickest)

[`mcp-server/`](mcp-server/README.md) connects to Claude Code or Claude Desktop. Give Claude a website
address and it explores the site, writes test cases, runs them in a real browser and reports the
results with graphs.

## Web app

`backend/` (FastAPI) and `testpilot-ui/` (Next.js) are the dashboard version. It needs its own
Firebase and Groq configuration.

## License

MIT
