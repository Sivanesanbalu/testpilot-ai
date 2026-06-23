from fastapi import APIRouter

from app.services.detailed_test_case_generator import (
    DetailedTestCaseGeneratorAgent
)
from app.services.website_understanding import WebsiteUnderstandingAgent

router = APIRouter()


@router.get("/detailed-test-cases")
async def detailed_test_cases(
    url: str
):
    website_context = await WebsiteUnderstandingAgent().analyze(
        url,
        include_generated_code=False,
        persist=False
    )

    detailed_cases = await DetailedTestCaseGeneratorAgent().generate(
        website_context
    )

    return {
        "url": url,
        "website_type": website_context.get(
            "website_type",
            "Unknown"
        ),
        "critical_flows": website_context.get(
            "critical_flows",
            []
        ),
        "detailed_test_cases": detailed_cases.get(
            "modules",
            []
        ),
        "execution_feasibility": detailed_cases.get(
            "execution_feasibility",
            {}
        ),
        "ai_error": detailed_cases.get(
            "ai_error"
        ),
    }
