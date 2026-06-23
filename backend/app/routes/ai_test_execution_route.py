from fastapi import APIRouter

from app.services.ai_test_execution_service import AITestExecutionAgent

router = APIRouter()


@router.get("/ai-test-execution")
async def ai_test_execution(
    url: str,
    max_tests: int = 8
):
    return await AITestExecutionAgent().execute(
        url,
        max_tests=max_tests
    )
