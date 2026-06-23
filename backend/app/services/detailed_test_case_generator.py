import asyncio
import json


class DetailedTestCaseGeneratorAgent:

    async def generate(
        self,
        website_context
    ):
        try:
            return await asyncio.to_thread(
                self.generate_with_ai,
                website_context
            )
        except Exception as e:
            result = self.generate_fallback(
                website_context
            )
            result["ai_error"] = str(e)
            return result

    def generate_with_ai(
        self,
        website_context
    ):
        from app.services.groq_service import client

        prompt = f"""
You are a senior QA engineer.

Generate detailed, execution-ready QA test cases from this website understanding.

Rules:
- Return JSON only.
- Do not return markdown.
- Group cases by business module.
- Include positive, negative, edge, security, session, network, and double-submit cases where relevant.
- Use sequential IDs like TC001, TC002.
- Each test case must include id, title, priority, type, preconditions, test_data, steps, expected, risk.
- Use real selectors from metadata.element_inventory whenever available.
- Steps should be execution-ready, for example "Click #nav-link-accountList", "Fill #ap_email with test@example.com", "Click #continue".
- Avoid impossible generic scenarios. For e-commerce, prefer real risks such as expired coupon, payment timeout, address validation failure, out-of-stock item, cart removal during checkout, and session expiry during payment.

Required JSON shape:
{{
  "modules": [
    {{
      "module": "Login",
      "test_cases": [
        {{
          "id": "TC001",
          "title": "Valid Login",
          "priority": "High",
          "type": "Positive",
          "preconditions": [],
          "test_data": {{}},
          "steps": [],
          "expected": "",
          "risk": ""
        }}
      ]
    }}
  ]
}}

Website context:
{json.dumps(website_context, indent=2)}
"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a senior QA engineer. "
                        "Return only valid JSON."
                    ),
                },
                {
                    "role": "user",
                    "content": prompt,
                },
            ],
            temperature=0,
        )

        content = response.choices[0].message.content
        parsed = json.loads(
            self._clean_json(content)
        )

        return self._normalize(
            parsed,
            website_context
        )

    def generate_fallback(
        self,
        website_context
    ):
        flows = website_context.get(
            "critical_flows",
            []
        )

        if not flows:
            flows = [
                journey.get("name")
                for journey in website_context.get(
                    "main_user_journeys",
                    []
                )
                if journey.get("name")
            ]

        if not flows:
            flows = [
                "Navigation",
                "Primary CTA",
            ]

        modules = []
        counter = 1
        skipped_flows = []

        for flow in flows:
            feasibility = self._flow_feasibility(
                flow,
                website_context
            )

            if not feasibility["executable"]:
                skipped_flows.append(
                    feasibility
                )
                continue

            cases = self._cases_for_flow(
                flow,
                website_context
            )

            normalized_cases = []

            for case in cases:
                normalized_cases.append(
                    {
                        **case,
                        "id": f"TC{counter:03d}",
                    }
                )
                counter += 1

            modules.append(
                {
                    "module": flow,
                    "test_cases": normalized_cases,
                }
            )

        return {
            "modules": modules,
            "execution_feasibility": {
                "skipped_flows": skipped_flows
            },
        }

    def _cases_for_flow(
        self,
        flow,
        website_context=None
    ):
        flow_key = flow.lower()
        selectors = self._selector_map(
            website_context or {}
        )

        if "login" in flow_key or "sign" in flow_key:
            return [
                self._case(
                    "Valid Login",
                    "High",
                    "Positive",
                    ["User account exists"],
                    {
                        "username": "valid_user",
                        "password": "valid_password",
                    },
                    [
                        self._step("Open login page", selectors.get("login_link")),
                        self._fill_step("email", selectors.get("email"), "test@example.com"),
                        *(
                            [
                                self._fill_step(
                                    "password",
                                    selectors.get("password"),
                                    "TestPassword123!"
                                )
                            ]
                            if selectors.get("password")
                            else []
                        ),
                        self._step("Click Login", selectors.get("continue_button") or selectors.get("login_button")),
                    ],
                    "User is redirected to authenticated dashboard or account page",
                    "Authentication failure blocks core user access",
                ),
                self._case(
                    "Invalid Password",
                    "High",
                    "Negative",
                    ["User account exists"],
                    {
                        "username": "valid_user",
                        "password": "wrong_password",
                    },
                    [
                        self._step("Open login page", selectors.get("login_link")),
                        self._fill_step("email", selectors.get("email"), "test@example.com"),
                        *(
                            [
                                self._fill_step(
                                    "password",
                                    selectors.get("password"),
                                    "wrong_password"
                                )
                            ]
                            if selectors.get("password")
                            else []
                        ),
                        self._step("Click Login", selectors.get("continue_button") or selectors.get("login_button")),
                    ],
                    "Error message is shown and user remains unauthenticated",
                    "Weak error handling can confuse users or leak account state",
                ),
                self._case(
                    "Empty Username",
                    "Medium",
                    "Validation",
                    ["Login form is visible"],
                    {
                        "username": "",
                        "password": "valid_password",
                    },
                    [
                        self._step("Open login page", selectors.get("login_link")),
                        "Leave username empty",
                        *(
                            [
                                self._fill_step(
                                    "password",
                                    selectors.get("password"),
                                    "TestPassword123!"
                                )
                            ]
                            if selectors.get("password")
                            else []
                        ),
                        self._step("Click Login", selectors.get("continue_button") or selectors.get("login_button")),
                    ],
                    "Required field validation is displayed for username",
                    "Missing validation creates poor form quality and noisy backend calls",
                ),
                self._case(
                    "SQL Injection Attempt",
                    "High",
                    "Security",
                    ["Login form is visible"],
                    {
                        "username": "' OR '1'='1",
                        "password": "' OR '1'='1",
                    },
                    [
                        self._step("Open login page", selectors.get("login_link")),
                        self._fill_step("email", selectors.get("email"), "' OR '1'='1"),
                        *(
                            [
                                self._fill_step(
                                    "password",
                                    selectors.get("password"),
                                    "' OR '1'='1"
                                )
                            ]
                            if selectors.get("password")
                            else []
                        ),
                        self._step("Click Login", selectors.get("continue_button") or selectors.get("login_button")),
                    ],
                    "Login is rejected safely without server error or unauthorized access",
                    "Authentication endpoints are high-value security targets",
                ),
                self._case(
                    "Session Timeout",
                    "Medium",
                    "Session",
                    ["User is logged in"],
                    {},
                    [
                        "Login with valid user",
                        "Simulate expired session or wait past session timeout",
                        "Navigate to a protected page",
                    ],
                    "User is asked to authenticate again without losing security state",
                    "Expired sessions can expose protected data or break user workflow",
                ),
            ]

        if "checkout" in flow_key or "payment" in flow_key:
            return [
                self._case(
                    "Valid Checkout",
                    "High",
                    "Positive",
                    ["Product is available", "Cart contains at least one item"],
                    {
                        "payment_method": "valid_card",
                    },
                    [
                        self._step("Open cart", selectors.get("cart_link")),
                        self._step("Proceed to checkout", selectors.get("checkout_button")),
                        "Enter valid shipping details",
                        "Enter valid payment details",
                        self._step("Place order", selectors.get("place_order_button")),
                    ],
                    "Order is placed and confirmation is displayed",
                    "Checkout failure directly impacts revenue",
                ),
                self._case(
                    "Payment Failure",
                    "High",
                    "Negative",
                    ["Cart contains at least one item"],
                    {
                        "payment_method": "declined_card",
                    },
                    [
                        self._step("Proceed to checkout", selectors.get("checkout_button")),
                        "Enter valid shipping details",
                        "Enter declined payment details",
                        self._step("Submit payment", selectors.get("payment_button")),
                    ],
                    "Payment is rejected with clear recovery guidance and cart is preserved",
                    "Payment errors can cause abandoned carts and support tickets",
                ),
                self._case(
                    "Network Interruption During Payment",
                    "High",
                    "Resilience",
                    ["Cart contains at least one item"],
                    {},
                    [
                        self._step("Proceed to payment step", selectors.get("checkout_button")),
                        "Simulate network failure before payment response",
                        self._step("Submit payment", selectors.get("payment_button")),
                        "Restore network",
                    ],
                    "Application prevents duplicate charge and shows recoverable status",
                    "Network failures during payment can create duplicate or lost orders",
                ),
                self._case(
                    "Double Click Place Order",
                    "High",
                    "Edge",
                    ["Payment form is complete"],
                    {},
                    [
                        self._step("Proceed to final checkout step", selectors.get("checkout_button")),
                        self._step("Double click Place Order quickly", selectors.get("place_order_button")),
                    ],
                    "Only one order is created and button is disabled while processing",
                    "Double submission can create duplicate orders or charges",
                ),
                self._case(
                    "Empty Required Checkout Fields",
                    "Medium",
                    "Validation",
                    ["Checkout form is visible"],
                    {},
                    [
                        self._step("Proceed to checkout", selectors.get("checkout_button")),
                        "Leave required address or payment fields empty",
                        self._step("Click Continue or Place Order", selectors.get("continue_button") or selectors.get("place_order_button")),
                    ],
                    "Inline validation identifies all missing required fields",
                    "Bad validation blocks conversion and increases user frustration",
                ),
            ]

        if "cart" in flow_key:
            return [
                self._case(
                    "Add Product To Cart",
                    "High",
                    "Positive",
                    ["Product detail page is available"],
                    {},
                    [
                        "Open product detail page",
                        self._step("Click Add To Cart", selectors.get("add_to_cart_button")),
                        self._step("Open cart", selectors.get("cart_link")),
                    ],
                    "Product appears in cart with correct price and quantity",
                    "Cart accuracy is critical before checkout",
                ),
                self._case(
                    "Remove Product",
                    "Medium",
                    "Positive",
                    ["Cart contains at least one item"],
                    {},
                    [
                        self._step("Open cart", selectors.get("cart_link")),
                        self._step("Click remove for cart item", selectors.get("remove_button")),
                    ],
                    "Product is removed and cart total is recalculated",
                    "Incorrect cart updates can block purchase decisions",
                ),
                self._case(
                    "Update Quantity",
                    "Medium",
                    "Edge",
                    ["Cart contains at least one item"],
                    {
                        "quantity": 2,
                    },
                    [
                        self._step("Open cart", selectors.get("cart_link")),
                        "Change item quantity",
                    ],
                    "Line item and cart total update correctly",
                    "Incorrect totals can cause payment and trust issues",
                ),
                self._case(
                    "Cart Persistence After Refresh",
                    "Medium",
                    "Session",
                    ["Cart contains at least one item"],
                    {},
                    [
                        self._step("Add product to cart", selectors.get("add_to_cart_button")),
                        "Refresh page",
                        self._step("Open cart again", selectors.get("cart_link")),
                    ],
                    "Cart item remains available after refresh",
                    "Losing cart state reduces conversion",
                ),
            ]

        if "search" in flow_key:
            return [
                self._case(
                    "Search Valid Product",
                    "High",
                    "Positive",
                    ["Search input is visible"],
                    {
                        "query": "laptop",
                    },
                    [
                        "Open homepage",
                        self._fill_step("search", selectors.get("search"), "laptop"),
                        self._step("Submit search", selectors.get("search_button")),
                    ],
                    "Relevant search results are displayed",
                    "Search quality drives product discovery",
                ),
                self._case(
                    "Search With No Results",
                    "Medium",
                    "Negative",
                    ["Search input is visible"],
                    {
                        "query": "zzzxxy-no-result",
                    },
                    [
                        "Open homepage",
                        self._fill_step("search", selectors.get("search"), "zzzxxy-no-result"),
                        self._step("Submit search", selectors.get("search_button")),
                    ],
                    "No-results state is displayed with useful recovery options",
                    "Dead-end search experiences reduce conversion",
                ),
                self._case(
                    "Empty Search",
                    "Low",
                    "Validation",
                    ["Search input is visible"],
                    {
                        "query": "",
                    },
                    [
                        "Open homepage",
                        self._step("Submit search with empty input", selectors.get("search_button")),
                    ],
                    "Application prevents empty search or handles it predictably",
                    "Empty actions can create noisy analytics and backend calls",
                ),
                self._case(
                    "Search Special Characters",
                    "Medium",
                    "Edge",
                    ["Search input is visible"],
                    {
                        "query": "'\"><script>",
                    },
                    [
                        "Open homepage",
                        self._fill_step("search", selectors.get("search"), "'\"><script>"),
                        self._step("Submit search", selectors.get("search_button")),
                    ],
                    "Input is safely handled without broken UI or script execution",
                    "Search inputs can become injection surfaces",
                ),
            ]

        return [
            self._case(
                f"{flow} Happy Path",
                "Medium",
                "Positive",
                ["Target page is reachable"],
                {},
                [
                    "Open website",
                    f"Navigate to {flow}",
                    "Complete the primary action",
                ],
                "User can complete the flow successfully",
                "Primary flow quality affects user trust",
            ),
            self._case(
                f"{flow} Required Field Validation",
                "Medium",
                "Validation",
                ["Target form or action is available"],
                {},
                [
                    "Open website",
                    f"Navigate to {flow}",
                    "Submit without required data",
                ],
                "Validation messages explain what the user must fix",
                "Missing validation causes failed submissions and support issues",
            ),
            self._case(
                f"{flow} Refresh Recovery",
                "Low",
                "Resilience",
                ["Flow is in progress"],
                {},
                [
                    "Start the flow",
                    "Refresh the page",
                    "Continue the flow",
                ],
                "Application recovers without losing critical state",
                "Unexpected state loss can break user workflows",
            ),
        ]

    def _flow_feasibility(
        self,
        flow,
        website_context
    ):
        selectors = self._selector_map(
            website_context or {}
        )
        flow_key = flow.lower()

        if "checkout" in flow_key or "payment" in flow_key:
            missing = []

            if not selectors.get("cart_link"):
                missing.append("cart entry point")
            if not selectors.get("checkout_button"):
                missing.append("checkout action")

            return {
                "flow": flow,
                "executable": not missing,
                "reason": (
                    "Required checkout controls found"
                    if not missing
                    else "Cannot execute checkout before cart and checkout controls are reachable"
                ),
                "missing": missing,
            }

        if "cart" in flow_key:
            missing = []

            if not selectors.get("cart_link"):
                missing.append("cart entry point")
            if not selectors.get("add_to_cart_button"):
                missing.append("add-to-cart action")

            return {
                "flow": flow,
                "executable": not missing,
                "reason": (
                    "Required cart controls found"
                    if not missing
                    else "Cannot execute cart flow before product/cart controls are reachable"
                ),
                "missing": missing,
            }

        if "login" in flow_key or "sign" in flow_key:
            missing = []

            if not selectors.get("login_link"):
                missing.append("login/account entry point")
            if not selectors.get("email"):
                missing.append("email or username field")

            return {
                "flow": flow,
                "executable": not missing,
                "reason": (
                    "Required login controls found"
                    if not missing
                    else "Cannot execute login before login entry and identity field are reachable"
                ),
                "missing": missing,
            }

        if "search" in flow_key:
            missing = []

            if not selectors.get("search"):
                missing.append("search field")

            return {
                "flow": flow,
                "executable": not missing,
                "reason": (
                    "Required search controls found"
                    if not missing
                    else "Cannot execute search before a search field is reachable"
                ),
                "missing": missing,
            }

        return {
            "flow": flow,
            "executable": True,
            "reason": "Generic flow can be explored from the current page",
            "missing": [],
        }

    def _case(
        self,
        title,
        priority,
        case_type,
        preconditions,
        test_data,
        steps,
        expected,
        risk
    ):
        return {
            "title": title,
            "priority": priority,
            "type": case_type,
            "preconditions": preconditions,
            "test_data": test_data,
            "steps": steps,
            "expected": expected,
            "risk": risk,
        }

    def _step(
        self,
        label,
        selector=None
    ):
        if selector:
            return f"{label} {selector}"

        return label

    def _fill_step(
        self,
        field_name,
        selector=None,
        value="test"
    ):
        if selector:
            return f"Fill {selector} with {value}"

        return f"Enter {value} in {field_name}"

    def _selector_map(
        self,
        website_context
    ):
        inventory = (
            website_context.get("metadata", {})
            .get("element_inventory", [])
        )
        selectors = {}

        for element in inventory:
            selector = element.get("selector")
            label = (
                element.get("label")
                or ""
            ).lower()
            selector_key = (
                selector
                or ""
            ).lower()
            text = f"{label} {selector_key}"

            if not selector:
                continue

            element_type = element.get(
                "type",
                ""
            )

            if any(word in text for word in ["account", "sign in", "login", "log in"]):
                selectors.setdefault("login_link", selector)
                if element_type == "button":
                    selectors.setdefault("login_button", selector)
            if any(word in text for word in ["email", "username", "user", "ap_email"]):
                selectors.setdefault("email", selector)
            if any(word in text for word in ["password", "pass"]):
                selectors.setdefault("password", selector)
            if any(word in text for word in ["continue", "next"]):
                selectors.setdefault("continue_button", selector)
            if "search" in text or "field-keywords" in text:
                selectors.setdefault("search", selector)
                selectors.setdefault("search_button", selector)
            if "cart" in text or "basket" in text:
                selectors.setdefault("cart_link", selector)
            if "add" in text and "cart" in text:
                selectors.setdefault("add_to_cart_button", selector)
            if "checkout" in text or "proceed" in text:
                selectors.setdefault("checkout_button", selector)
            if "place order" in text or "buy now" in text:
                selectors.setdefault("place_order_button", selector)
            if "pay" in text or "payment" in text:
                selectors.setdefault("payment_button", selector)
            if "remove" in text or "delete" in text:
                selectors.setdefault("remove_button", selector)

        return selectors

    def _normalize(
        self,
        parsed,
        website_context
    ):
        modules = parsed.get(
            "modules",
            []
        )

        if not modules:
            return self.generate_fallback(
                website_context
            )

        counter = 1
        normalized_modules = []
        skipped_flows = []

        for module in modules:
            module_name = module.get(
                "module",
                "General"
            )
            feasibility = self._flow_feasibility(
                module_name,
                website_context
            )

            if not feasibility["executable"]:
                skipped_flows.append(
                    feasibility
                )
                continue

            test_cases = []

            for test_case in module.get(
                "test_cases",
                []
            ):
                test_cases.append(
                    {
                        "id": test_case.get(
                            "id"
                        ) or f"TC{counter:03d}",
                        "title": test_case.get(
                            "title",
                            "Untitled Test Case"
                        ),
                        "priority": test_case.get(
                            "priority",
                            "Medium"
                        ),
                        "type": test_case.get(
                            "type",
                            "Functional"
                        ),
                        "preconditions": test_case.get(
                            "preconditions",
                            []
                        ),
                        "test_data": test_case.get(
                            "test_data",
                            {}
                        ),
                        "steps": test_case.get(
                            "steps",
                            []
                        ),
                        "expected": test_case.get(
                            "expected",
                            ""
                        ),
                        "risk": test_case.get(
                            "risk",
                            ""
                        ),
                    }
                )
                counter += 1

            normalized_modules.append(
                {
                    "module": module_name,
                    "test_cases": test_cases,
                    "execution_feasibility": feasibility,
                }
            )

        return {
            "modules": normalized_modules,
            "execution_feasibility": {
                "skipped_flows": skipped_flows
            },
        }

    def _clean_json(
        self,
        content
    ):
        return (
            content.replace("```json", "")
            .replace("```", "")
            .strip()
        )
