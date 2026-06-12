from app.services.groq_service import client
import json


def detect_features(scan_data):

    prompt = f"""
You are a Senior QA Test Architect.

Analyze the website data below and identify:

1. Website Type
2. Features available
3. QA Test Cases

Website Data:

{json.dumps(scan_data, indent=2)}

Return ONLY valid JSON.

Format:

{{
    "website_type": "",
    "features": [],
    "test_cases": [
        {{
            "id": "",
            "name": "",
            "priority": "High",
            "test_data": {{}},
            "steps": [],
            "expected_result": "",
            "expected_url": ""
        }}
    ]
}}

Rules:
- Return only JSON
- No markdown
- No explanations
- No code blocks
- Detect realistic website type
- Detect realistic features
- Generate realistic QA test cases
- Always include test_data
- Always include expected_url
"""

    try:

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": """
You are a Senior QA Automation Architect.

Return ONLY valid JSON.

Always provide:
- website_type
- features
- test_cases

Each test case must contain:
- id
- name
- priority
- test_data
- steps
- expected_result
- expected_url
"""
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0
        )

        result = response.choices[0].message.content

        print("\n========== AI RESPONSE ==========")
        print(result)
        print("=================================\n")

        result = (
            result.replace("```json", "")
            .replace("```", "")
            .strip()
        )

        parsed = json.loads(result)

        return {
            "website_type": parsed.get(
                "website_type",
                "Unknown"
            ),

            "features": parsed.get(
                "features",
                []
            ),

            "test_cases": parsed.get(
                "test_cases",
                []
            )
        }

    except Exception as e:

        print(
            f"Feature Detection Error: {e}"
        )

        return {
            "website_type": "Unknown",
            "features": [],
            "test_cases": [],
            "error": str(e)
        }