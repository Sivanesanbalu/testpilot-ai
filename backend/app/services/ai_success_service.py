import json
import os
from groq import Groq

api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key else None


def analyze_success_with_ai(
    url: str,
    duration_ms: int,
    failed_requests: list | None = None,
):
    """
    Analyzes a successful synthetic test execution run using AI to score 
    application health, evaluate performance latencies, and output optimization details.
    """
    # Deterministic preprocessing: Fixed thresholds to prevent high score assignment for Fair/Poor runs
    if duration_ms < 2000:
        default_score = 100
        default_rating = "Excellent"
    elif duration_ms < 5000:
        default_score = 95
        default_rating = "Good"
    elif duration_ms < 8000:
        default_score = 85
        default_rating = "Fair"
    else:
        default_score = 70
        default_rating = "Poor"

    # Safe fallback if API keys are missing in the runtime environment
    if not client:
        return {
            "health_score": str(default_score),
            "performance_rating": default_rating,
            "summary": "AI analytics module bypassed. Service unavailable.",
            "recommendation": "Configure GROQ_API_KEY environment variable.",
        }

    failed_reqs_list = failed_requests or []

    try:
        system_instruction = (
            "You are an expert site reliability engineering (SRE) analytics engine. "
            "Analyze successful synthetic check profiles and score them. "
            "You must return a valid JSON object matching the requested schema exactly. "
            "Do not wrap your output in markdown code blocks or provide any conversational prose."
        )

        user_prompt = f"""
Analyze this successful synthetic test execution telemetry trace.

Target URL: {url}
Duration: {duration_ms} ms
Failed Requests: {failed_reqs_list}
Suggested Health Score: {default_score}

Scoring Rules:
1. If the page loaded successfully and synthetic status is PASS, base health score should be between 90 and 100.
2. If status is PASS, never return a health score below 80 unless critical functionality is affected.
3. Do NOT heavily penalize:
   - analytics requests
   - tracking scripts
   - video assets
   - background media downloads
   - third-party optional resources
4. Only reduce health score significantly if:
   - page load failed
   - navigation failed
   - critical API calls failed
   - user-visible functionality is broken
5. Performance Rating Guidelines:
   - Excellent: < 2000 ms
   - Good: 2000-5000 ms
   - Fair: 5000-8000 ms
   - Poor: > 8000 ms

Return ONLY JSON structured precisely matching this layout:
{{
  "health_score": "",
  "performance_rating": "",
  "summary": "",
  "recommendation": ""
}}
"""

        # Groq native json_object mode configuration ensures raw programmatic access safety
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": user_prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.2,
        )

        content = response.choices[0].message.content.strip()
        
        # Clean parsing directly without fallback slicing, protected by native JSON constraint enforcement
        parsed = json.loads(content)

        return {
            "health_score": str(parsed.get("health_score", default_score)),
            "performance_rating": parsed.get("performance_rating", default_rating),
            "summary": parsed.get("summary", "Application synthetic load execution completed successfully."),
            "recommendation": parsed.get("recommendation", "No immediate optimization action required."),
        }

    except Exception as exc:
        print(f"[AI SERVICE ERROR] Failed to query or parse analytics engine: {exc}")
        return {
            "health_score": str(default_score),
            "performance_rating": default_rating,
            "summary": "Application executed successfully (Engine metric evaluation fallback applied).",
            "recommendation": "Verify raw execution telemetry log trace latency profiles manually.",
        }