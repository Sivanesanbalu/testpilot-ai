from fastapi import APIRouter
from app.services.test_executor import test_login

router = APIRouter()

@router.get("/execute-login")
def execute_login():

    return test_login()