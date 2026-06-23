class TestGeneratorAgent:

    async def generate(
        self,
        url,
        metadata,
        analysis,
        journeys
    ):
        suggested_tests = analysis.get(
            "suggested_tests",
            []
        )

        if not suggested_tests:
            suggested_tests = self._infer_tests(
                analysis,
                journeys
            )

        test_cases = [
            {
                "flow": self._match_flow(
                    test_name,
                    journeys
                ),
                "test": test_name,
                "priority": self._priority_for(test_name),
            }
            for test_name in suggested_tests
        ]

        return {
            "test_cases": test_cases,
            "playwright_tests": [
                self._to_playwright_test(
                    url,
                    test_case,
                    metadata
                )
                for test_case in test_cases
            ],
        }

    def _infer_tests(
        self,
        analysis,
        journeys
    ):
        flows = analysis.get(
            "critical_flows",
            []
        ) or [
            journey.get("name", "")
            for journey in journeys
        ]

        tests = []

        for flow in flows:
            flow_key = flow.lower()

            if "login" in flow_key:
                tests.extend(
                    [
                        "Valid Login",
                        "Invalid Login",
                        "Empty Username",
                    ]
                )
            elif "search" in flow_key:
                tests.extend(
                    [
                        "Search Product",
                        "No Results Search",
                    ]
                )
            elif "cart" in flow_key:
                tests.extend(
                    [
                        "Add To Cart",
                        "Remove From Cart",
                    ]
                )
            elif "checkout" in flow_key:
                tests.extend(
                    [
                        "Valid Checkout",
                        "Checkout Failure",
                    ]
                )
            elif "contact" in flow_key or "lead" in flow_key:
                tests.extend(
                    [
                        "Submit Valid Form",
                        "Validate Required Fields",
                    ]
                )
            else:
                tests.append(
                    f"{flow} Happy Path"
                )

        return list(dict.fromkeys(tests))

    def _match_flow(
        self,
        test_name,
        journeys
    ):
        test_key = test_name.lower()

        for journey in journeys:
            name = journey.get(
                "name",
                ""
            )

            if name.lower() in test_key:
                return name

        if "checkout" in test_key:
            return "Checkout"
        if "cart" in test_key:
            return "Add To Cart"
        if "search" in test_key:
            return "Search"
        if "login" in test_key:
            return "Login"

        return journeys[0].get(
            "name",
            "General"
        ) if journeys else "General"

    def _priority_for(
        self,
        test_name
    ):
        high_risk_words = [
            "login",
            "checkout",
            "payment",
            "cart",
            "failure",
        ]

        if any(
            word in test_name.lower()
            for word in high_risk_words
        ):
            return "High"

        return "Medium"

    def _to_playwright_test(
        self,
        url,
        test_case,
        metadata
    ):
        name = test_case.get(
            "test",
            "generated test"
        )

        primary_input = next(
            (
                item
                for item in metadata.get("inputs", [])
                if item.get("type") in [
                    "search",
                    "text",
                    "",
                ]
            ),
            {}
        )

        placeholder = primary_input.get(
            "placeholder",
            ""
        )

        if "search" in name.lower() and placeholder:
            safe_placeholder = self._js_string(
                placeholder
            )

            action = (
                f"  await page.getByPlaceholder("
                f"'{safe_placeholder}').fill('test');\n"
                "  await page.keyboard.press('Enter');"
            )
        else:
            action = "  await page.waitForLoadState('domcontentloaded');"

        return (
            f"test('{name.lower()}', async ({{ page }}) => {{\n"
            f"  await page.goto('{url}');\n"
            f"{action}\n"
            "});"
        )

    def _js_string(
        self,
        value
    ):
        return (
            value.replace("\\", "\\\\")
            .replace("'", "\\'")
        )
