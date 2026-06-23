import asyncio
from datetime import datetime, timezone

from app.services.ai_test_execution_service import AITestExecutionAgent
from app.services.firebase_service import db, save_report


def save_cicd_config(
    user_id: str,
    target_url: str,
    provider: str = "github_actions",
    fail_on_bugs: bool = True,
    max_tests: int = 8
):
    db.collection(
        "integrations"
    ).document(
        user_id
    ).set(
        {
            "cicd": {
                "provider": provider,
                "target_url": target_url,
                "fail_on_bugs": fail_on_bugs,
                "max_tests": max_tests,
                "updated_at": _now(),
            }
        },
        merge=True
    )

    return {
        "status": "connected",
        "provider": provider,
        "target_url": target_url,
        "fail_on_bugs": fail_on_bugs,
        "max_tests": max_tests,
    }


def get_cicd_config(
    user_id: str
):
    doc = db.collection(
        "integrations"
    ).document(
        user_id
    ).get()

    if not doc.exists:
        return None

    return doc.to_dict().get(
        "cicd"
    )


async def run_cicd_tests(
    payload
):
    user_id = payload.get(
        "user_id",
        "ci"
    )
    provider = payload.get(
        "provider",
        "github_actions"
    )
    config = get_cicd_config(
        user_id
    ) or {}
    target_url = (
        payload.get("url")
        or payload.get("target_url")
        or config.get("target_url")
    )

    if not target_url:
        raise ValueError(
            "target_url is required for CI/CD test execution"
        )

    max_tests_value = payload.get("max_tests")
    if max_tests_value is None:
        max_tests_value = config.get("max_tests", 8)

    fail_on_bugs_value = payload.get("fail_on_bugs")
    if fail_on_bugs_value is None:
        fail_on_bugs_value = config.get("fail_on_bugs", True)

    max_tests = int(max_tests_value)
    fail_on_bugs = bool(fail_on_bugs_value)

    started_at = _now()
    result = await AITestExecutionAgent().execute(
        target_url,
        max_tests=max_tests
    )
    summary = result.get(
        "summary",
        {}
    )
    failed = summary.get(
        "failed",
        0
    )
    bugs = len(
        result.get(
            "bugs",
            []
        )
    )
    healed = result.get(
        "self_healing",
        {}
    ).get(
        "total_healed",
        0
    )
    conclusion = (
        "failed"
        if fail_on_bugs and (failed > 0 or bugs > 0)
        else "passed"
    )

    ci_report = {
        "source": "ci_cd",
        "provider": provider,
        "repository": payload.get("repository"),
        "branch": payload.get("branch"),
        "commit_sha": payload.get("commit_sha"),
        "run_id": payload.get("run_id"),
        "workflow": payload.get("workflow"),
        "target_url": target_url,
        "started_at": started_at,
        "finished_at": _now(),
        "conclusion": conclusion,
        "fail_on_bugs": fail_on_bugs,
        "tests_run": result.get("tests_run", 0),
        "passed": summary.get("passed", 0),
        "failed": failed,
        "warnings": summary.get("warnings", 0),
        "bugs_found": bugs,
        "self_healed": healed,
        "testpilot_report": result,
    }
    saved = await asyncio.to_thread(
        save_report,
        ci_report
    )

    return {
        "status": "completed",
        "conclusion": conclusion,
        "report_id": saved.get("report_id"),
        "provider": provider,
        "target_url": target_url,
        "summary": {
            "tests_run": ci_report["tests_run"],
            "passed": ci_report["passed"],
            "failed": ci_report["failed"],
            "warnings": ci_report["warnings"],
            "bugs_found": bugs,
            "self_healed": healed,
        },
        "should_fail_pipeline": conclusion == "failed",
    }


def github_actions_workflow(
    api_base_url: str,
    target_url: str,
    user_id: str = "ci"
):
    return f"""name: TestPilot AI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  testpilot-ai:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger TestPilot AI
        run: |
          curl -sS -X POST "{api_base_url.rstrip('/')}/cicd/trigger" \\
            -H "Content-Type: application/json" \\
            -d '{{
              "provider": "github_actions",
              "user_id": "{user_id}",
              "url": "{target_url}",
              "repository": "${{{{ github.repository }}}}",
              "branch": "${{{{ github.ref_name }}}}",
              "commit_sha": "${{{{ github.sha }}}}",
              "run_id": "${{{{ github.run_id }}}}",
              "workflow": "${{{{ github.workflow }}}}"
            }}' | tee testpilot-result.json

      - name: Fail on TestPilot bugs
        run: |
          python -c "import json,sys; data=json.load(open('testpilot-result.json')); sys.exit(1 if data.get('should_fail_pipeline') else 0)"
"""


def jenkinsfile(
    api_base_url: str,
    target_url: str,
    user_id: str = "ci"
):
    return f"""pipeline {{
  agent any

  stages {{
    stage('TestPilot AI') {{
      steps {{
        sh '''
          curl -sS -X POST "{api_base_url.rstrip('/')}/cicd/trigger" \\
            -H "Content-Type: application/json" \\
            -d '{{
              "provider": "jenkins",
              "user_id": "{user_id}",
              "url": "{target_url}",
              "repository": "'$JOB_NAME'",
              "branch": "'$BRANCH_NAME'",
              "commit_sha": "'$GIT_COMMIT'",
              "run_id": "'$BUILD_NUMBER'",
              "workflow": "Jenkins"
            }}' | tee testpilot-result.json
        '''
        sh '''
          python -c "import json,sys; data=json.load(open('testpilot-result.json')); sys.exit(1 if data.get('should_fail_pipeline') else 0)"
        '''
      }}
    }}
  }}

  post {{
    always {{
      archiveArtifacts artifacts: 'testpilot-result.json', allowEmptyArchive: true
    }}
  }}
}}
"""


def _now():
    return datetime.now(
        timezone.utc
    ).isoformat()
