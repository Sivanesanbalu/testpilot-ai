from fastapi import APIRouter
from app.services.groq_service import generate_test_cases

router = APIRouter()

@router.get("/test-ai")
def test_ai():

    fields = [
        {
            "name": "login",
            "type": "text"
        },
        {
            "name": "password",
            "type": "password"
        }
    ]

    result = generate_test_cases(fields)

    return {
        "result": result
    }