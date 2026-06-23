from fastapi import APIRouter, HTTPException

from app.services.api_testing_service import run_api_tests
from app.services.automation_testing_service import run_automation_tests
from app.services.advanced_testing_service import (
    run_chaos_tests,
    run_contract_tests,
    run_graphql_tests,
    run_production_monitoring,
    run_rum_tests,
    run_synthetic_monitoring,
    run_websocket_tests,
)
from app.services.cross_browser_testing_service import run_cross_browser_tests
from app.services.database_testing_service import run_database_tests
from app.services.functional_testing_service import run_functional_tests
from app.services.mobile_testing_service import run_mobile_tests
from app.services.regression_testing_service import run_regression_test
from app.services.security_testing_service import run_security_tests
from app.services.ui_testing_service import run_ui_tests


router = APIRouter()


@router.get("/functional-test")
def functional_test(url: str):
    try:
        return run_functional_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/api-test")
def api_test(url: str, max_endpoints: int = 20):
    try:
        return run_api_tests(
            url,
            max_endpoints=max_endpoints
        )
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


@router.get("/security-test")
def security_test(
    url: str,
    active_scan: bool = True
):
    try:
        return run_security_tests(
            url,
            active_scan=active_scan
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/database-test")
def database_test(url: str, max_endpoints: int = 20):
    try:
        return run_database_tests(
            url,
            max_endpoints=max_endpoints
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/graphql-test")
def graphql_test(url: str):
    try:
        return run_graphql_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/websocket-test")
def websocket_test(url: str):
    try:
        return run_websocket_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/contract-test")
def contract_test(url: str, max_endpoints: int = 12):
    try:
        return run_contract_tests(
            url,
            max_endpoints=max_endpoints
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/chaos-test")
def chaos_test(url: str, samples: int = 5):
    try:
        return run_chaos_tests(
            url,
            samples=samples
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/production-monitoring")
def production_monitoring(url: str):
    try:
        return run_production_monitoring(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/synthetic-monitoring")
def synthetic_monitoring(url: str):
    try:
        return run_synthetic_monitoring(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/rum-test")
def rum_test(url: str):
    try:
        return run_rum_tests(url)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
