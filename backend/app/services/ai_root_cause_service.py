import json
import os

from dotenv import load_dotenv
from groq import Groq


load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

client = Groq(api_key=api_key) if api_key else None
# Graceful initialization instead of crashing app startup
api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key else None


def analyze_failure_with_ai(
    error_message: str,
    logs: list | None = None,
    failed_requests: list | None = None,
):
    # Short-circuit if API key was missing during initialization
    if not client:
        return {
            "root_cause": "AI Disabled",
            "severity": "Unknown",
            "impact": "GROQ_API_KEY environment variable is missing",
            "confidence": "0%",
            "recommendation": "Configure GROQ_API_KEY to enable automated analysis",
            "summary": "AI analysis unavailable due to missing credentials",
        }

    try:
        # Prompt dynamically surfaces clean messages if lists are missing/empty
        prompt = f"""
Analyze the failure as a senior Site Reliability Engineer.

You MUST return ONLY a valid JSON object.
Do not use markdown.
Do not use code blocks.
Do not explain anything outside JSON.

Severity must be one of: Critical, High, Medium, Low.
Confidence must be a percentage string.

Error:
{error_message}

Logs:
{json.dumps(logs, indent=2) if logs else "No execution logs provided."}

Failed Requests:
{json.dumps(failed_requests, indent=2) if failed_requests else "No failed requests captured."}

Return format:
{{
  "root_cause": "",
  "severity": "",
  "impact": "",
  "confidence": "",
  "recommendation": "",
  "summary": ""
}}
"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )

        content = response.choices[0].message.content.strip()

        # Safer extraction using index boundaries to avoid regex engine edge cases
        start = content.find("{")
        end = content.rfind("}")

        if start == -1 or end == -1 or start > end:
            raise ValueError("No valid JSON structure found in AI response")

        json_string = content[start : end + 1]
        parsed = json.loads(json_string)

        # Build output structure safely with robust fallbacks
        return {
            "root_cause": parsed.get("root_cause", "Unknown"),
            "severity": parsed.get("severity", "Medium"),
            "impact": parsed.get("impact", "Unknown impact"),
            "confidence": parsed.get("confidence", "0%"),
            "recommendation": parsed.get("recommendation", "Review logs"),
            "summary": parsed.get("summary", "No summary available"),
        }

    except Exception as e:
        return {
            "root_cause": "AI Analysis Failed",
            "severity": "Unknown",
            "impact": str(e),
            "confidence": "0%",
            "recommendation": "Review execution logs manually",
            "summary": str(e),
        }