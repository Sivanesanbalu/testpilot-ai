from app.services.qa_report_service import generate_qa_report
from app.services.explorer import explore_website
from app.services.feature_detector import detect_features


def ai_analysis(url):

    # Website Structure
    website_data = explore_website(url)

    # AI Feature Detection
    feature_data = detect_features(
        website_data
    )

    # QA Report
    report = generate_qa_report(
        url,
        include_evidence=False,
    )

    recommendations = []
    risks = []

    # Accessibility
    if report["accessibility"]["total_issues"] > 0:

        risks.append(
            "Accessibility compliance issues found"
        )

        recommendations.append(
            "Add alt text, labels and improve accessibility compliance"
        )

    # Bugs
    if report["bugs"]["summary"]["total_bugs"] > 0:

        risks.append(
            "Application bugs detected"
        )

        recommendations.append(
            "Investigate failed requests and UI interaction failures"
        )

    # Performance
    if (
        report["performance"]["page_load_time"]
        > 5
    ):

        risks.append(
            "Slow page performance"
        )

        recommendations.append(
            "Optimize assets and reduce page load time"
        )

    return {

        "website": url,

        "website_type":
            feature_data.get(
                "website_type",
                "Unknown"
            ),

        "features":
            feature_data.get(
                "features",
                []
            ),

        "test_cases":
            feature_data.get(
                "test_cases",
                []
            ),

        "overall_score":
            report["overall_score"],

        "grade":
            report["grade"],

        "performance":
            report["performance"],

        "bugs":
            report["bugs"],

        "accessibility":
            report["accessibility"],

        "risks":
            risks,

        "recommendations":
            recommendations,

        "status":
            "analyzed"
    }
