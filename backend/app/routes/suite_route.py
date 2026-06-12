from fastapi import APIRouter
from app.services.test_suite import run_login_suite

router = APIRouter()

@router.get("/run-suite")
def run_suite():
    return run_login_suite()