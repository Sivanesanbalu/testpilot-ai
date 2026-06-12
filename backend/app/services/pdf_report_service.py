from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer
)

from reportlab.lib.styles import getSampleStyleSheet

from app.services.qa_report_service import (
    generate_qa_report
)


def export_pdf_report(url):

    report = generate_qa_report(url)

    filename = "qa_report.pdf"

    doc = SimpleDocTemplate(filename)

    styles = getSampleStyleSheet()

    content = []

    content.append(
        Paragraph(
            "TestPilot AI QA Report",
            styles["Title"]
        )
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            f"Website Type: {report['website_type']}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Overall Score: {report['overall_score']}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Grade: {report['grade']}",
            styles["Normal"]
        )
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            "Features",
            styles["Heading2"]
        )
    )

    for feature in report["features"]:
        content.append(
            Paragraph(
                f"• {feature}",
                styles["Normal"]
            )
        )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            "Performance",
            styles["Heading2"]
        )
    )

    content.append(
        Paragraph(
            str(report["performance"]),
            styles["Normal"]
        )
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            "Accessibility",
            styles["Heading2"]
        )
    )

    content.append(
        Paragraph(
            f"Total Issues: {report['accessibility']['total_issues']}",
            styles["Normal"]
        )
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            "Bug Summary",
            styles["Heading2"]
        )
    )

    content.append(
        Paragraph(
            str(report["bugs"]["summary"]),
            styles["Normal"]
        )
    )

    bugs_found = report.get(
        "bugs",
        {}
    ).get(
        "bugs_found",
        []
    )

    if bugs_found:
        content.append(Spacer(1, 12))

        for bug in bugs_found:
            details = str(
                bug.get("details", "No details")
            )
            steps = bug.get(
                "steps_to_reproduce",
                []
            )

            content.append(
                Paragraph(
                    (
                        f"{bug.get('severity', 'Unknown')} - "
                        f"{bug.get('type', 'Bug')}: {details}"
                    ),
                    styles["Normal"]
                )
            )

            if steps:
                content.append(
                    Paragraph(
                        "Steps to reproduce:",
                        styles["Normal"]
                    )
                )

                for step_index, step in enumerate(
                    steps,
                    start=1,
                ):
                    content.append(
                        Paragraph(
                            f"{step_index}. {step}",
                            styles["Normal"]
                        )
                    )

            content.append(
                Paragraph(
                    (
                        "Expected result: "
                        f"{bug.get('expected_result', 'Not specified')}"
                    ),
                    styles["Normal"]
                )
            )

            content.append(
                Paragraph(
                    (
                        "Actual result: "
                        f"{bug.get('actual_result', details)}"
                    ),
                    styles["Normal"]
                )
            )

            if bug.get("screenshot"):
                content.append(
                    Paragraph(
                        f"Screenshot: {bug['screenshot']}",
                        styles["Normal"]
                    )
                )

            if bug.get("video"):
                content.append(
                    Paragraph(
                        f"Video: {bug['video']}",
                        styles["Normal"]
                    )
                )
            content.append(Spacer(1, 10))

    doc.build(content)

    return filename
