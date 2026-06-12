from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routes.test_route import router
from app.routes.ai_route import router as ai_router
from app.routes.execution_route import router as execution_router
from app.routes.suite_route import router as suite_router
from app.routes.explorer_route import router as explorer_router
from app.routes.feature_route import router as feature_router
from app.routes.plan_route import router as plan_router
from app.routes.deep_explorer_route import router as deep_explorer_router
from app.routes.behaviour_route import router as behaviour_router
from app.routes.interaction_route import router as interaction_router
from app.routes.bug_report_route import router as bug_router
from app.routes.performance_route import router as performance_router
from app.routes.accessibility_route import router as accessibility_router
from app.routes.qa_report_route import router as qa_router
from app.routes.pdf_report_route import router as pdf_router
from app.routes.screenshot_route import router as screenshot_router
from app.routes.video_route import router as video_router
from app.routes.autonomous_qa_route import router as autonomous_router
from app.routes.ai_analysis_route import router as ai_analysis_router
from app.routes.history_route import router as history_router
from app.routes.delete_report_route import router as delete_router
from app.routes.billing_route import router as billing_router
from app.routes.integration_route import router as integration_router
from app.routes.report_detail_route import (
    router as report_detail_router
)
from app.routes.reset_reports_route import (
    router as reset_reports_router
)
from app.routes.settings_route import (
    router as settings_router
)
from app.routes.testing_route import (
    router as testing_router
)
app = FastAPI(
    title="TestPilot AI",
    version="1.0.0"
)
from app.routes.project_route import (
    router as project_router
)

# CORS

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static Files

app.mount(
    "/screenshots",
    StaticFiles(directory="screenshots"),
    name="screenshots"
)

app.mount(
    "/videos",
    StaticFiles(directory="videos"),
    name="videos"
)

# Core Routes

app.include_router(router)

app.include_router(ai_router)

app.include_router(execution_router)

app.include_router(suite_router)

app.include_router(explorer_router)

app.include_router(feature_router)

app.include_router(plan_router)

app.include_router(deep_explorer_router)

app.include_router(behaviour_router)

app.include_router(interaction_router)

app.include_router(bug_router)

app.include_router(performance_router)

app.include_router(accessibility_router)

app.include_router(qa_router)

app.include_router(pdf_router)

app.include_router(screenshot_router)

app.include_router(video_router)

app.include_router(autonomous_router)

app.include_router(ai_analysis_router)

app.include_router(history_router)

app.include_router(delete_router)

# Billing

app.include_router(
    billing_router
)

# Integrations

app.include_router(
    integration_router
)

app.include_router(
    report_detail_router
)
app.include_router(
    settings_router
)
app.include_router(
    reset_reports_router
)
app.include_router(
    testing_router
)
# Home
app.include_router(
    project_router
)
@app.get("/")
def home():

    return {
        "message":
            "TestPilot AI Running 🚀",
        "version":
            "1.0.0",
        "status":
            "online"
    }


@app.get("/health")
def health():

    return {
        "status":
            "healthy",
        "service":
            "TestPilot AI"
    }
