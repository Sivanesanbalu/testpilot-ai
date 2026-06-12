from fastapi import APIRouter, HTTPException

from app.services.api_testing_service import run_api_tests
from app.services.automation_testing_service import run_automation_tests
from app.services.cross_browser_testing_service import run_cross_browser_tests
from app.services.functional_testing_service import run_functional_tests
from app.services.mobile_testing_service import run_mobile_tests
from app.services.regression_testing_service import run_regression_test
from app.services.ui_testing_service import run_ui_tests


router = APIRouter()


@router.get("/functional-test")
def functional_test(url: str):
    try:
        return run_functional_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/api-test")
def api_test(url: str):
    try:
        return run_api_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/cross-browser-test")
def cross_browser_test(url: str):
    try:
        return run_cross_browser_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/mobile-test")
def mobile_test(url: str):
    try:
        return run_mobile_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/automation-test")
def automation_test(url: str):
    try:
        return run_automation_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/ui-test")
def ui_test(url: str):
    try:
        return run_ui_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/regression-test")
def regression_test(url: str, update_baseline: bool = False):
    try:
        return run_regression_test(url, update_baseline)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
