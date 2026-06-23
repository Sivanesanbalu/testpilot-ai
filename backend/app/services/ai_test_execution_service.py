import asyncio
import os
import re
import time
from urllib.parse import urlparse

from app.services.detailed_test_case_generator import (
    DetailedTestCaseGeneratorAgent
)
from app.services.website_understanding import WebsiteUnderstandingAgent


class AITestExecutionAgent:

    async def execute(
        self,
        url,
        max_tests=8
    ):
        website_context = await WebsiteUnderstandingAgent().analyze(
            url,
            include_generated_code=False,
            persist=False
        )

        detailed = await DetailedTestCaseGeneratorAgent().generate(
            website_context
        )

        return await asyncio.to_thread(
            self._execute_sync,
            url,
            website_context,
            detailed.get(
                "modules",
                []
            ),
            detailed.get(
                "execution_feasibility",
                {}
            ),
            max_tests
        )

    def _execute_sync(
        self,
        url,
        website_context,
        modules,
        execution_feasibility,
        max_tests
    ):
        from playwright.sync_api import sync_playwright

        os.makedirs(
            "screenshots/ai-test-execution",
            exist_ok=True
        )

        flattened = self._flatten_cases(
            modules
        )[:max_tests]

        results = []
        bugs = []
        console_errors = []
        failed_requests = []

        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                headless=True
            )

            for test_case in flattened:
                page = browser.new_page()

                local_console_errors = []
                local_failed_requests = []

                page.on(
                    "console",
                    lambda message:
                    local_console_errors.append(message.text)
                    if message.type == "error"
                    else None
                )
                page.on(
                    "requestfailed",
                    lambda request:
                    local_failed_requests.append(request.url)
                )
                page.on(
                    "response",
                    lambda response:
                    local_failed_requests.append(
                        f"{response.status} {response.url}"
                    )
                    if response.status >= 400
                    else None
                )

                result = self._run_case(
                    page,
                    url,
                    test_case,
                    local_console_errors,
                    local_failed_requests
                )

                console_errors.extend(
                    local_console_errors
                )
                failed_requests.extend(
                    local_failed_requests
                )

                result["console_errors"] = local_console_errors[:10]
                result["failed_requests"] = local_failed_requests[:10]

                if local_console_errors and result["status"] == "PASSED":
                    result["status"] = "WARNING"
                    result["reason"] = "Console errors were captured during execution"

                if local_failed_requests and result["status"] == "PASSED":
                    result["status"] = "WARNING"
                    result["reason"] = "Network request failures were captured during execution"

                results.append(
                    result
                )

                if result["status"] in [
                    "FAILED",
                    "WARNING",
                ]:
                    bugs.append(
                        self._bug_from_result(
                            result,
                            local_console_errors,
                            local_failed_requests
                        )
                    )

                page.close()

            browser.close()

        summary = self._summary(
            results,
            bugs
        )
        self_healing = self._self_healing_summary(
            results
        )

        return {
            "url": url,
            "website_type": website_context.get(
                "website_type",
                "Unknown"
            ),
            "found_elements": website_context.get(
                "metadata",
                {}
            ).get(
                "element_inventory",
                []
            ),
            "workflow": [
                "Generate",
                "Execute",
                "Inspect DOM",
                "Inspect Selector",
                "Self-Heal Selector",
                "Continue Test",
                "Inspect Console",
                "Inspect Network",
                "Explain Cause",
                "Verify",
                "Capture Evidence",
                "Create Bug",
            ],
            "execution_feasibility": execution_feasibility,
            "tests_run": len(results),
            "summary": summary,
            "self_healing": self_healing,
            "results": results,
            "bugs": bugs,
            "console_errors": console_errors[:30],
            "failed_requests": failed_requests[:30],
        }

    def _run_case(
        self,
        page,
        url,
        test_case,
        console_errors=None,
        failed_requests=None
    ):
        console_errors = console_errors if console_errors is not None else []
        failed_requests = failed_requests if failed_requests is not None else []
        evidence_id = self._safe_name(
            f"{test_case.get('id')}_{test_case.get('title')}"
        )
        screenshot_path = (
            "screenshots/ai-test-execution/"
            f"{evidence_id}_{int(time.time() * 1000)}.png"
        )

        executed_steps = []
        matched_elements = []

        try:
            response = page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=60000
            )
            page.wait_for_timeout(1000)

            if response and response.status >= 400:
                raise RuntimeError(
                    f"Page returned HTTP {response.status}"
                )

            for step in test_case.get(
                "steps",
                []
            ):
                before_screenshot_path = (
                    "screenshots/ai-test-execution/"
                    f"{evidence_id}_before_{len(executed_steps) + 1}_{int(time.time() * 1000)}.png"
                )
                try:
                    page.screenshot(
                        path=before_screenshot_path,
                        full_page=True
                    )
                except Exception:
                    before_screenshot_path = None

                step_result = self._execute_step(
                    page,
                    step,
                    test_case
                )
                executed_steps.append(
                    step_result
                )

                if step_result.get(
                    "selector"
                ):
                    matched_elements.append(
                        step_result["selector"]
                    )

                if step_result["status"] == "FAILED":
                    rca = self._root_cause_analysis(
                        page,
                        step,
                        step_result,
                        executed_steps,
                        matched_elements,
                        console_errors,
                        failed_requests
                    )
                    page.screenshot(
                        path=screenshot_path,
                        full_page=True
                    )

                    return {
                        **self._result_base(
                            test_case,
                            executed_steps,
                            matched_elements,
                            screenshot_path
                        ),
                        "status": "FAILED",
                        "failed_step": step,
                        "reason": step_result.get(
                            "reason",
                            "Step execution failed"
                        ),
                        "rca": rca,
                        "screenshot_before": before_screenshot_path,
                        "screenshot_after": screenshot_path,
                    }

            page.wait_for_timeout(500)
            page.screenshot(
                path=screenshot_path,
                full_page=True
            )

            return {
                **self._result_base(
                    test_case,
                    executed_steps,
                    matched_elements,
                    screenshot_path
                ),
                "status": "PASSED",
                "failed_step": None,
                "reason": "All executable steps completed",
            }

        except Exception as e:
            try:
                page.screenshot(
                    path=screenshot_path,
                    full_page=True
                )
            except Exception:
                screenshot_path = None

            return {
                **self._result_base(
                    test_case,
                    executed_steps,
                    matched_elements,
                    screenshot_path
                ),
                "status": "FAILED",
                "failed_step": (
                    executed_steps[-1]["step"]
                    if executed_steps
                    else "Open website"
                ),
                "reason": str(e)[:500],
                "rca": self._root_cause_analysis(
                    page,
                    (
                        executed_steps[-1]["step"]
                        if executed_steps
                        else "Open website"
                    ),
                    {
                        "reason": str(e)[:500]
                    },
                    executed_steps,
                    matched_elements,
                    console_errors,
                    failed_requests
                ),
            }

    def _execute_step(
        self,
        page,
        step,
        test_case
    ):
        step_key = step.lower()
        explicit_selector = self._explicit_selector_from_step(
            step
        )

        try:
            if "open" in step_key or "navigate" in step_key:
                target = (
                    self._locator_from_selector(
                        page,
                        explicit_selector
                    )
                    if explicit_selector
                    else self._target_from_step(
                        page,
                        step_key,
                        test_case
                    )
                )

                if target:
                    target.click(
                        timeout=5000
                    )
                    page.wait_for_timeout(1000)
                    return self._step_pass(
                        step,
                        self._selector_label(target)
                    )

                if explicit_selector:
                    diagnostics = self._element_diagnostics(
                        page,
                        explicit_selector
                    )
                    healed_target = self._self_heal_locator(
                        page,
                        step,
                        explicit_selector,
                        "clickable"
                    )

                    if healed_target:
                        healed_target["locator"].click(
                            timeout=5000
                        )
                        page.wait_for_timeout(1000)
                        return self._step_pass(
                            step,
                            healed_target["selector"],
                            healed=healed_target
                        )

                    return self._step_fail(
                        step,
                        "Explicit selector was not found on page",
                        diagnostics
                    )

                return self._step_pass(
                    step,
                    "current page"
                )

            if any(
                word in step_key
                for word in [
                    "enter",
                    "fill",
                    "type",
                ]
            ):
                field = self._field_for_step(
                    page,
                    step_key,
                    test_case,
                    explicit_selector
                )

                if not field:
                    diagnostics = self._element_diagnostics(
                        page,
                        explicit_selector
                    )
                    healed_field = self._self_heal_locator(
                        page,
                        step,
                        explicit_selector,
                        "input"
                    )

                    if healed_field:
                        value = self._value_for_step(
                            step_key,
                            test_case
                        )
                        healed_field["locator"].fill(
                            value,
                            timeout=5000
                        )
                        return self._step_pass(
                            step,
                            healed_field["selector"],
                            healed=healed_field
                        )

                    return self._step_fail(
                        step,
                        "No matching input field found on page",
                        diagnostics
                    )

                if not self._locator_matches_expected_type(
                    field,
                    "input"
                ):
                    diagnostics = self._locator_diagnostics(
                        field,
                        explicit_selector or self._selector_label(field)
                    )
                    healed_field = self._self_heal_locator(
                        page,
                        step,
                        explicit_selector or diagnostics.get("selector"),
                        "input"
                    )

                    if healed_field:
                        value = self._value_for_step(
                            step_key,
                            test_case
                        )
                        healed_field["locator"].fill(
                            value,
                            timeout=5000
                        )
                        return self._step_pass(
                            step,
                            healed_field["selector"],
                            healed=healed_field
                        )

                    return self._step_fail(
                        step,
                        "Wrong element selected for fill action",
                        diagnostics
                    )

                value = self._value_for_step(
                    step_key,
                    test_case
                )
                field.fill(
                    value,
                    timeout=5000
                )

                return self._step_pass(
                    step,
                    self._selector_label(field)
                )

            if any(
                word in step_key
                for word in [
                    "click",
                    "submit",
                    "place order",
                    "add to cart",
                ]
            ):
                button = self._button_for_step(
                    page,
                    step_key,
                    explicit_selector
                )

                if not button:
                    diagnostics = self._element_diagnostics(
                        page,
                        explicit_selector
                    )
                    healed_button = self._self_heal_locator(
                        page,
                        step,
                        explicit_selector,
                        "clickable"
                    )

                    if healed_button:
                        healed_button["locator"].click(
                            timeout=5000
                        )
                        page.wait_for_timeout(1000)
                        return self._step_pass(
                            step,
                            healed_button["selector"],
                            healed=healed_button
                        )

                    return self._step_fail(
                        step,
                        "No matching clickable element found on page",
                        diagnostics
                    )

                if not button.is_enabled(
                    timeout=3000
                ):
                    return self._step_fail(
                        step,
                        "Matched element is disabled",
                        self._locator_diagnostics(button)
                    )

                if not self._locator_matches_expected_type(
                    button,
                    "clickable"
                ):
                    diagnostics = self._locator_diagnostics(
                        button,
                        explicit_selector or self._selector_label(button)
                    )
                    healed_button = self._self_heal_locator(
                        page,
                        step,
                        explicit_selector or diagnostics.get("selector"),
                        "clickable"
                    )

                    if healed_button:
                        healed_button["locator"].click(
                            timeout=5000
                        )
                        page.wait_for_timeout(1000)
                        return self._step_pass(
                            step,
                            healed_button["selector"],
                            healed=healed_button
                        )

                    return self._step_fail(
                        step,
                        "Wrong element selected for click action",
                        diagnostics
                    )

                button.click(
                    timeout=5000
                )
                page.wait_for_timeout(1000)

                return self._step_pass(
                    step,
                    self._selector_label(button)
                )

            if "wait" in step_key:
                page.wait_for_timeout(1500)
                return self._step_pass(
                    step,
                    "timeout"
                )

            return self._step_pass(
                step,
                "non-executable assertion"
            )

        except Exception as e:
            diagnostics = self._element_diagnostics(
                page,
                explicit_selector
            )
            expected_type = self._expected_element_type(
                step
            )
            healed = self._self_heal_locator(
                page,
                step,
                explicit_selector,
                expected_type
            )

            if healed:
                try:
                    if expected_type == "input":
                        healed["locator"].fill(
                            self._value_for_step(
                                step_key,
                                test_case
                            ),
                            timeout=5000
                        )
                    elif expected_type == "clickable":
                        healed["locator"].click(
                            timeout=5000
                        )
                        page.wait_for_timeout(1000)
                    else:
                        raise RuntimeError(
                            "Self-healing is not available for this step type"
                        )

                    return self._step_pass(
                        step,
                        healed["selector"],
                        healed=healed
                    )
                except Exception as healing_error:
                    diagnostics["self_healing_error"] = str(
                        healing_error
                    )[:200]

            return self._step_fail(
                step,
                str(e)[:300],
                diagnostics
            )

    def _target_from_step(
        self,
        page,
        step_key,
        test_case
    ):
        module = test_case.get(
            "module",
            ""
        ).lower()

        keywords = []

        if "login" in step_key or "login" in module:
            keywords = [
                "sign in",
                "login",
                "log in",
                "account",
            ]
        elif "cart" in step_key or "cart" in module:
            keywords = [
                "cart",
                "basket",
            ]
        elif "checkout" in step_key or "checkout" in module:
            keywords = [
                "checkout",
                "buy now",
                "proceed",
            ]

        return self._first_clickable_by_keywords(
            page,
            keywords
        )

    def _field_for_step(
        self,
        page,
        step_key,
        test_case,
        explicit_selector=None
    ):
        if explicit_selector:
            explicit = self._locator_from_selector(
                page,
                explicit_selector
            )

            if explicit:
                return explicit

            return None

        if any(
            word in step_key
            for word in [
                "password",
            ]
        ):
            return self._first_locator(
                page,
                [
                    "input[type='password']:visible",
                    "input[name*='pass' i]:visible",
                    "input[id*='pass' i]:visible",
                ]
            )

        if any(
            word in step_key
            for word in [
                "email",
                "username",
                "user",
            ]
        ):
            return self._first_locator(
                page,
                [
                    "input[type='email']:visible",
                    "input[name*='email' i]:visible",
                    "input[id*='email' i]:visible",
                    "input[name*='user' i]:visible",
                    "input[id*='user' i]:visible",
                    "input[type='text']:visible",
                ]
            )

        if any(
            word in step_key
            for word in [
                "search",
                "keyword",
                "query",
                "product",
            ]
        ):
            return self._first_locator(
                page,
                [
                    "input[type='search']:visible",
                    "input[name*='search' i]:visible",
                    "input[id*='search' i]:visible",
                    "input[placeholder*='search' i]:visible",
                    "input[type='text']:visible",
                ]
            )

        return self._first_locator(
            page,
            [
                "input:visible",
                "textarea:visible",
            ]
        )

    def _button_for_step(
        self,
        page,
        step_key,
        explicit_selector=None
    ):
        if explicit_selector:
            explicit = self._locator_from_selector(
                page,
                explicit_selector
            )

            if explicit:
                return explicit

            return None

        keyword_groups = [
            [
                "continue",
                "next",
            ],
            [
                "login",
                "log in",
                "sign in",
            ],
            [
                "add to cart",
                "add",
            ],
            [
                "checkout",
                "proceed",
            ],
            [
                "place order",
                "buy now",
                "pay",
            ],
            [
                "submit",
                "search",
            ],
            [
                "remove",
                "delete",
            ],
        ]

        for keywords in keyword_groups:
            if any(
                keyword in step_key
                for keyword in keywords
            ):
                match = self._first_clickable_by_keywords(
                    page,
                    keywords
                )

                if match:
                    return match

        return self._first_locator(
            page,
            [
                "button:visible",
                "input[type='submit']:visible",
                "[role='button']:visible",
            ]
        )

    def _locator_from_selector(
        self,
        page,
        selector
    ):
        if not selector:
            return None

        try:
            locator = page.locator(
                selector
            )

            if locator.count() > 0:
                first = locator.first

                if first.is_visible(
                    timeout=1500
                ):
                    return first
        except Exception:
            return None

        return None

    def _raw_locator_from_selector(
        self,
        page,
        selector
    ):
        if not selector:
            return None

        try:
            locator = page.locator(
                selector
            )

            if locator.count() > 0:
                return locator.first
        except Exception:
            return None

        return None

    def _element_diagnostics(
        self,
        page,
        selector
    ):
        if not selector:
            return {
                "selector": None,
                "found": False,
                "note": "No explicit selector was available for this step",
            }

        try:
            selector_count = page.locator(
                selector
            ).count()
        except Exception as e:
            return {
                "selector": selector,
                "selector_valid": False,
                "match_count": 0,
                "found": False,
                "attached": False,
                "visible": False,
                "enabled": False,
                "covered_by": None,
                "selector_error": str(e)[:200],
            }

        locator = self._raw_locator_from_selector(
            page,
            selector
        )

        if not locator:
            return {
                "selector": selector,
                "selector_valid": True,
                "match_count": selector_count,
                "found": False,
                "attached": False,
                "visible": False,
                "enabled": False,
                "covered_by": None,
            }

        return self._locator_diagnostics(
            locator,
            selector
        )

    def _locator_diagnostics(
        self,
        locator,
        selector=None
    ):
        try:
            return locator.evaluate(
                """
                (el, selector) => {
                    const rect = el.getBoundingClientRect();
                    const style = window.getComputedStyle(el);
                    const x = rect.left + rect.width / 2;
                    const y = rect.top + rect.height / 2;
                    const top = document.elementFromPoint(x, y);
                    const covered = top && top !== el && !el.contains(top);

                    const labelFor = (node) => {
                        if (!node) return null;
                        if (node.id) return `#${node.id}`;
                        if (node.getAttribute && node.getAttribute('aria-label')) {
                            return `${node.tagName.toLowerCase()}[aria-label="${node.getAttribute('aria-label')}"]`;
                        }
                        if (node.className && typeof node.className === 'string') {
                            return `${node.tagName.toLowerCase()}.${node.className.trim().split(/\\s+/).slice(0, 2).join('.')}`;
                        }
                        return node.tagName ? node.tagName.toLowerCase() : null;
                    };

                    return {
                        selector,
                        selector_valid: true,
                        match_count: document.querySelectorAll(selector).length,
                        found: true,
                        attached: document.documentElement.contains(el),
                        visible: Boolean(rect.width && rect.height) &&
                            style.visibility !== 'hidden' &&
                            style.display !== 'none' &&
                            Number(style.opacity || 1) > 0,
                        enabled: !el.disabled && el.getAttribute('aria-disabled') !== 'true',
                        bounding_box: {
                            x: Math.round(rect.x),
                            y: Math.round(rect.y),
                            width: Math.round(rect.width),
                            height: Math.round(rect.height)
                        },
                        covered_by: covered ? labelFor(top) : null,
                        pointer_events: style.pointerEvents,
                        z_index: style.zIndex,
                        text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 120)
                        ,
                        tag_name: el.tagName.toLowerCase(),
                        input_type: el.getAttribute('type') || null,
                        role: el.getAttribute('role') || null,
                        href: el.getAttribute('href') || null
                    };
                }
                """,
                selector
            )
        except Exception as e:
            return {
                "selector": selector,
                "found": True,
                "diagnostic_error": str(e)[:200],
            }

    def _explicit_selector_from_step(
        self,
        step
    ):
        selectors = re.findall(
            r"(#[A-Za-z0-9_-]+|[a-zA-Z]+\[[^\]]+\])",
            step
        )

        return selectors[0] if selectors else None

    def _selector_candidates(
        self,
        page,
        step,
        limit=6
    ):
        intent_keywords = self._intent_keywords(
            step
        )

        try:
            candidates = page.evaluate(
                """
                ({ keywords, limit }) => {
                    const nodes = Array.from(document.querySelectorAll(
                        'a,button,input,textarea,select,[role="button"],[role="link"],[aria-label],[data-testid],[data-test],[data-cy]'
                    ));

                    const cssEscape = (value) => {
                        if (window.CSS && CSS.escape) return CSS.escape(value);
                        return String(value).replace(/["\\\\#.;?+*~':!^$[\\]()=>|/@]/g, '\\\\$&');
                    };

                    const selectorFor = (el) => {
                        const tag = el.tagName.toLowerCase();
                        if (el.id) return `#${cssEscape(el.id)}`;
                        for (const attr of ['data-testid', 'data-test', 'data-cy', 'name', 'aria-label', 'placeholder', 'type']) {
                            const value = el.getAttribute(attr);
                            if (value) return `${tag}[${attr}="${String(value).replace(/"/g, '\\\\"')}"]`;
                        }
                        return tag;
                    };

                    const textFor = (el) => (
                        el.innerText ||
                        el.value ||
                        el.getAttribute('aria-label') ||
                        el.getAttribute('placeholder') ||
                        el.getAttribute('name') ||
                        el.id ||
                        ''
                    ).trim();

                    const visible = (el) => {
                        const rect = el.getBoundingClientRect();
                        const style = window.getComputedStyle(el);
                        return Boolean(rect.width && rect.height) &&
                            style.visibility !== 'hidden' &&
                            style.display !== 'none' &&
                            Number(style.opacity || 1) > 0;
                    };

                    return nodes.map((el) => {
                        const selector = selectorFor(el);
                        const text = textFor(el);
                        const haystack = `${selector} ${text}`.toLowerCase();
                        const score = keywords.reduce(
                            (total, keyword) => total + (haystack.includes(keyword) ? 10 : 0),
                            0
                        ) + (visible(el) ? 3 : 0) + (!el.disabled ? 2 : 0);

                        return {
                            selector,
                            text: text.slice(0, 100),
                            tag: el.tagName.toLowerCase(),
                            actual_type: el.tagName.toLowerCase(),
                            input_type: el.getAttribute('type') || null,
                            role: el.getAttribute('role') || null,
                            visible: visible(el),
                            enabled: !el.disabled && el.getAttribute('aria-disabled') !== 'true',
                            score
                        };
                    })
                    .filter((item) => item.selector && item.score > 0)
                    .sort((a, b) => b.score - a.score)
                    .slice(0, limit);
                }
                """,
                {
                    "keywords": intent_keywords,
                    "limit": limit,
                }
            )
        except Exception:
            return []

        deduped = []
        seen = set()

        for candidate in candidates:
            selector = candidate.get(
                "selector"
            )

            if selector in seen:
                continue

            seen.add(selector)
            deduped.append(candidate)

        return deduped

    def _self_heal_locator(
        self,
        page,
        step,
        failed_selector,
        expected_type
    ):
        if expected_type not in [
            "input",
            "clickable",
        ]:
            return None

        candidates = self._selector_candidates(
            page,
            step,
            limit=10
        )

        for candidate in candidates:
            selector = candidate.get(
                "selector"
            )

            if (
                not selector
                or selector == failed_selector
                or not candidate.get("visible")
                or not candidate.get("enabled")
            ):
                continue

            actual_type = self._candidate_actual_type(
                candidate
            )

            if not self._type_matches_expectation(
                actual_type,
                expected_type
            ):
                continue

            locator = self._locator_from_selector(
                page,
                selector
            )

            if not locator:
                continue

            return {
                "status": "HEALED",
                "failed_selector": failed_selector,
                "selector": selector,
                "actual_type": actual_type,
                "expected_type": expected_type,
                "confidence": self._healing_confidence(
                    candidate,
                    expected_type
                ),
                "reason": (
                    "Original selector failed or resolved to the wrong element; "
                    "a similar compatible element was found in the current DOM"
                ),
                "locator": locator,
                "candidate": {
                    key: value
                    for key, value in candidate.items()
                    if key != "locator"
                },
            }

        return None

    def _candidate_actual_type(
        self,
        candidate
    ):
        tag = (
            candidate.get("actual_type")
            or candidate.get("tag")
        )

        if not tag:
            return None

        if candidate.get("input_type"):
            return f"{tag}[type='{candidate.get('input_type')}']"

        if candidate.get("role"):
            return f"{tag}[role='{candidate.get('role')}']"

        return tag

    def _healing_confidence(
        self,
        candidate,
        expected_type
    ):
        score = candidate.get(
            "score",
            0
        )
        confidence = 78 + min(
            int(score),
            18
        )

        if self._type_matches_expectation(
            self._candidate_actual_type(candidate),
            expected_type
        ):
            confidence += 4

        return min(
            confidence,
            98
        )

    def _intent_keywords(
        self,
        step
    ):
        step_key = step.lower()
        keyword_groups = {
            "login": ["login", "log in", "sign in", "account"],
            "continue": ["continue", "next"],
            "email": ["email", "username", "user", "ap_email"],
            "password": ["password", "pass"],
            "search": ["search", "query", "keyword"],
            "cart": ["cart", "basket"],
            "checkout": ["checkout", "proceed"],
            "payment": ["payment", "pay", "place order", "buy now"],
            "remove": ["remove", "delete"],
        }

        keywords = []

        for trigger, values in keyword_groups.items():
            if trigger in step_key or any(value in step_key for value in values):
                keywords.extend(values)

        words = [
            word
            for word in re.findall(r"[a-zA-Z0-9_-]+", step_key)
            if len(word) > 2
            and word not in [
                "click",
                "fill",
                "enter",
                "with",
                "open",
                "page",
                "the",
                "and",
            ]
        ]
        keywords.extend(words)

        return list(dict.fromkeys(keywords))[:12]

    def _first_clickable_by_keywords(
        self,
        page,
        keywords
    ):
        if not keywords:
            return None

        for keyword in keywords:
            escaped = re.escape(
                keyword
            )
            locators = [
                page.get_by_role(
                    "button",
                    name=re.compile(
                        escaped,
                        re.IGNORECASE
                    )
                ),
                page.get_by_role(
                    "link",
                    name=re.compile(
                        escaped,
                        re.IGNORECASE
                    )
                ),
            ]

            if "'" not in keyword and '"' not in keyword:
                locators.extend(
                    [
                        page.locator(
                            f"a:visible:has-text('{keyword}')"
                        ),
                        page.locator(
                            f"button:visible:has-text('{keyword}')"
                        ),
                        page.locator(
                            f"[aria-label*='{keyword}' i]:visible"
                        ),
                        page.locator(
                            f"[id*='{keyword.replace(' ', '')}' i]:visible"
                        ),
                    ]
                )

            for locator in locators:
                try:
                    if locator.count() > 0:
                        first = locator.first
                        if first.is_visible(
                            timeout=1000
                        ):
                            return first
                except Exception:
                    continue

        return None

    def _first_locator(
        self,
        page,
        selectors
    ):
        for selector in selectors:
            try:
                locator = page.locator(
                    selector
                )

                if locator.count() > 0:
                    first = locator.first
                    if first.is_visible(
                        timeout=1000
                    ):
                        return first
            except Exception:
                continue

        return None

    def _value_for_step(
        self,
        step_key,
        test_case
    ):
        test_data = test_case.get(
            "test_data",
            {}
        )
        with_match = re.search(
            r"\bwith\s+(.+)$",
            step_key,
            re.IGNORECASE
        )

        if with_match:
            return with_match.group(1).strip()

        if "invalid" in step_key or "wrong" in step_key:
            return (
                test_data.get("password")
                or test_data.get("username")
                or "invalid-test-value"
            )

        if "sql" in step_key or "injection" in step_key:
            return "' OR '1'='1"

        if "password" in step_key:
            return test_data.get(
                "password",
                "TestPassword123!"
            )

        if "email" in step_key:
            return test_data.get(
                "email",
                "test@example.com"
            )

        if "username" in step_key or "user" in step_key:
            return test_data.get(
                "username",
                "test@example.com"
            )

        if "search" in step_key or "product" in step_key:
            return test_data.get(
                "query",
                "test product"
            )

        return "test"

    def _result_base(
        self,
        test_case,
        executed_steps,
        matched_elements,
        screenshot_path
    ):
        return {
            "id": test_case.get(
                "id"
            ),
            "module": test_case.get(
                "module"
            ),
            "title": test_case.get(
                "title"
            ),
            "priority": test_case.get(
                "priority",
                "Medium"
            ),
            "expected": test_case.get(
                "expected",
                ""
            ),
            "steps": executed_steps,
            "matched_elements": list(
                dict.fromkeys(matched_elements)
            ),
            "screenshot": screenshot_path,
        }

    def _bug_from_result(
        self,
        result,
        console_errors,
        failed_requests
    ):
        severity = self._severity(
            result
        )
        rca = self._merge_runtime_signals(
            result.get("rca", {}),
            console_errors,
            failed_requests
        )
        possible_cause = self._possible_cause(
            result,
            console_errors,
            failed_requests,
            rca
        )
        suggested_fix = self._suggested_fix(
            possible_cause,
            rca
        )
        ai_fix_recommendation = self._ai_fix_recommendation(
            result,
            possible_cause,
            suggested_fix,
            rca
        )

        return {
            "id": f"BUG-{result.get('id')}",
            "title": result.get(
                "title",
                "AI test failure"
            ),
            "severity": severity,
            "status": result.get(
                "status"
            ),
            "failed_step": result.get(
                "failed_step"
            ),
            "reason": result.get(
                "reason"
            ),
            "screenshot": result.get(
                "screenshot"
            ),
            "screenshot_before": result.get(
                "screenshot_before"
            ),
            "screenshot_after": result.get(
                "screenshot_after"
            ),
            "matched_elements": result.get(
                "matched_elements",
                []
            ),
            "rca": rca,
            "possible_cause": possible_cause,
            "suggested_fix": suggested_fix,
            "ai_fix_recommendation": ai_fix_recommendation,
            "confidence": rca.get(
                "confidence",
                60
            ),
        }

    def _possible_cause(
        self,
        result,
        console_errors,
        failed_requests,
        rca=None
    ):
        rca = rca or {}
        reason = (
            result.get("reason")
            or ""
        ).lower()
        element_state = rca.get(
            "element_state",
            {}
        )

        if element_state.get("covered_by"):
            return (
                "Target element is covered by "
                f"{element_state.get('covered_by')}, so the click cannot reach it"
            )
        if element_state.get("found") and not element_state.get("visible"):
            return "Target element exists in the DOM but is hidden or has no visible layout box"
        if element_state.get("found") and not element_state.get("enabled"):
            return "Target element is disabled by client-side state or validation"
        if element_state.get("attached") is False:
            return "Target element is detached from the DOM or the selector no longer matches after navigation"

        if failed_requests:
            return "A network request failed during the user flow and may have blocked the UI transition"
        if console_errors:
            return "A browser JavaScript error occurred during interaction"
        if "disabled" in reason:
            return "Client-side validation or disabled button state blocked the action"
        if "no matching input" in reason:
            return "The expected form field was not found or not visible"
        if "no matching clickable" in reason:
            return "The expected button or link was not found or not visible"
        if "timeout" in reason:
            return "The page or element did not become ready before timeout"

        return "The UI did not support the expected test action"

    def _suggested_fix(
        self,
        possible_cause,
        rca=None
    ):
        rca = rca or {}
        cause = possible_cause.lower()

        if rca.get("element_state", {}).get("covered_by"):
            return "Inspect overlay/modal/menu z-index and close conditions; ensure the target CTA is not intercepted"
        if "hidden" in cause:
            return "Verify responsive/layout conditions and render guards that hide this control"
        if "detached" in cause:
            return "Re-query the element after navigation or fix UI re-render that removes the target before interaction"
        if "network" in cause:
            return "Inspect failing API/resource request, status code, and backend logs"
        if "javascript" in cause:
            return "Check browser console stack trace and recent frontend validation changes"
        if "disabled" in cause:
            return "Review form validation logic and button enabled conditions"
        if "field" in cause:
            return "Verify field labels, accessible names, selectors, and render conditions"
        if "button" in cause or "link" in cause:
            return "Verify CTA text, accessible role, visibility, and click handler binding"

        return "Replay the captured steps with screenshot evidence and inspect UI state"

    def _ai_fix_recommendation(
        self,
        result,
        possible_cause,
        suggested_fix,
        rca
    ):
        diagnosis = (
            rca.get("ai_diagnosis")
            or rca.get("debugging_agent", {}).get("ai_diagnosis")
            or {}
        )
        recommended_selector = (
            diagnosis.get("recommended_selector")
            or rca.get("suggested_selector")
        )
        selected_selector = (
            diagnosis.get("selected")
            or rca.get("selector")
        )
        expected_type = diagnosis.get(
            "expected_type"
        )
        issue = (
            diagnosis.get("issue")
            or possible_cause
        )
        playwright_fix = self._playwright_fix(
            result.get("failed_step"),
            recommended_selector,
            expected_type
        )
        code_fix = self._code_fix(
            issue,
            selected_selector,
            recommended_selector,
            expected_type,
            possible_cause
        )

        return {
            "title": "AI Fix Recommendation",
            "issue": issue,
            "priority": self._fix_priority(
                result,
                rca
            ),
            "code_fix": code_fix,
            "playwright_fix": playwright_fix,
            "developer_notes": self._developer_notes(
                possible_cause,
                selected_selector,
                recommended_selector,
                expected_type
            ),
            "validation_steps": self._validation_steps(
                result,
                recommended_selector
            ),
        }

    def _playwright_fix(
        self,
        failed_step,
        recommended_selector,
        expected_type
    ):
        if not recommended_selector:
            return (
                "// Re-run with trace enabled and add a stable data-testid "
                "to the intended element."
            )
        selector_literal = self._js_string_literal(
            recommended_selector
        )

        step_key = (
            failed_step or ""
        ).lower()

        if expected_type == "input" or any(
            word in step_key
            for word in [
                "fill",
                "enter",
                "type",
                "search",
            ]
        ):
            return (
                f"await page.locator({selector_literal}).fill('test value');"
            )

        if expected_type == "clickable" or any(
            word in step_key
            for word in [
                "click",
                "submit",
                "checkout",
                "add to cart",
            ]
        ):
            return (
                f"await page.locator({selector_literal}).click();"
            )

        return (
            f"await expect(page.locator({selector_literal})).toBeVisible();"
        )

    def _code_fix(
        self,
        issue,
        selected_selector,
        recommended_selector,
        expected_type,
        possible_cause
    ):
        issue_key = (
            issue or ""
        ).lower()
        cause = (
            possible_cause or ""
        ).lower()

        if "wrong element" in issue_key and recommended_selector:
            return (
                f"Replace selector {selected_selector or 'current selector'} "
                f"with {recommended_selector}; expected a {expected_type} element."
            )

        if "selector matched no elements" in issue_key and recommended_selector:
            return (
                f"Update the test to use the currently rendered selector "
                f"{recommended_selector}, or add a stable data-testid to the intended element."
            )

        if "covered" in cause:
            return (
                "Close or wait for the overlay before clicking, or fix z-index/pointer-events "
                "so the target control is not intercepted."
            )

        if "hidden" in cause:
            return (
                "Fix responsive/render conditions so the target element is visible before interaction."
            )

        if "disabled" in cause:
            return (
                "Set required form state before clicking, or fix validation logic that keeps the control disabled."
            )

        if "network" in cause:
            return (
                "Fix the failed API/resource request, then wait for the successful response before asserting UI state."
            )

        if "javascript" in cause:
            return (
                "Fix the browser console error first; runtime exceptions can prevent handlers and UI updates."
            )

        return "Replay the trace, stabilize the selector, and add an assertion before the action."

    def _js_string_literal(
        self,
        value
    ):
        escaped = (
            value.replace("\\", "\\\\")
            .replace("'", "\\'")
        )

        return f"'{escaped}'"

    def _developer_notes(
        self,
        possible_cause,
        selected_selector,
        recommended_selector,
        expected_type
    ):
        notes = [
            possible_cause,
        ]

        if selected_selector and recommended_selector:
            notes.append(
                f"Selector changed from {selected_selector} to {recommended_selector}."
            )

        if expected_type:
            notes.append(
                f"Expected DOM capability: {expected_type}."
            )

        notes.append(
            "Prefer data-testid/data-test selectors for automation-critical controls."
        )

        return notes

    def _validation_steps(
        self,
        result,
        recommended_selector
    ):
        steps = [
            "Re-run the failed test case with Playwright trace enabled.",
            "Verify screenshot evidence before and after the failing step.",
        ]

        if recommended_selector:
            steps.append(
                f"Confirm {recommended_selector} is visible, enabled, and unique."
            )

        steps.append(
            f"Retest {result.get('id')} after applying the selector or UI fix."
        )

        return steps

    def _fix_priority(
        self,
        result,
        rca
    ):
        if self._severity(result) == "Critical":
            return "P0"

        if rca.get("confidence", 0) >= 90:
            return "P1"

        return "P2"

    def _severity(
        self,
        result
    ):
        priority = (
            result.get("priority")
            or ""
        ).lower()
        module = (
            result.get("module")
            or ""
        ).lower()

        if "checkout" in module or "payment" in module:
            return "Critical"
        if priority == "high":
            return "Major"
        if result.get("status") == "WARNING":
            return "Minor"

        return "Major"

    def _summary(
        self,
        results,
        bugs
    ):
        passed = len([
            item for item in results
            if item["status"] == "PASSED"
        ])
        failed = len([
            item for item in results
            if item["status"] == "FAILED"
        ])
        warnings = len([
            item for item in results
            if item["status"] == "WARNING"
        ])

        return {
            "passed": passed,
            "failed": failed,
            "warnings": warnings,
            "total_bugs": len(bugs),
            "critical": len([
                bug for bug in bugs
                if bug["severity"] == "Critical"
            ]),
            "major": len([
                bug for bug in bugs
                if bug["severity"] == "Major"
            ]),
            "minor": len([
                bug for bug in bugs
                if bug["severity"] == "Minor"
            ]),
        }

    def _self_healing_summary(
        self,
        results
    ):
        events = []

        for result in results:
            for step in result.get(
                "steps",
                []
            ):
                healing = step.get(
                    "healing"
                )

                if not healing:
                    continue

                events.append(
                    {
                        "test_id": result.get("id"),
                        "test_title": result.get("title"),
                        "step": step.get("step"),
                        "failed_selector": healing.get("failed_selector"),
                        "healed_selector": healing.get("selector"),
                        "actual_type": healing.get("actual_type"),
                        "expected_type": healing.get("expected_type"),
                        "confidence": healing.get("confidence"),
                        "reason": healing.get("reason"),
                    }
                )

        return {
            "enabled": True,
            "mode": "selector_recovery",
            "strategy": (
                "When an explicit selector is missing or resolves to the "
                "wrong element type, inspect the live DOM, rank compatible "
                "controls by intent, execute the best match, and record the "
                "replacement selector."
            ),
            "total_healed": len(events),
            "events": events,
        }

    def _flatten_cases(
        self,
        modules
    ):
        cases = []

        for module in modules:
            module_name = module.get(
                "module",
                "General"
            )

            for test_case in module.get(
                "test_cases",
                []
            ):
                cases.append(
                    {
                        **test_case,
                        "module": module_name,
                    }
                )

        return cases

    def _step_pass(
        self,
        step,
        selector,
        healed=None
    ):
        result = {
            "step": step,
            "status": "PASSED",
            "selector": selector,
        }

        if healed:
            result["self_healed"] = True
            result["healing"] = {
                key: value
                for key, value in healed.items()
                if key != "locator"
            }
            result["reason"] = (
                "Selector self-healed and execution continued"
            )

        return result

    def _step_fail(
        self,
        step,
        reason,
        diagnostics=None
    ):
        result = {
            "step": step,
            "status": "FAILED",
            "reason": reason,
        }

        if diagnostics:
            result["diagnostics"] = diagnostics

        return result

    def _root_cause_analysis(
        self,
        page,
        step,
        step_result,
        executed_steps,
        matched_elements,
        console_errors,
        failed_requests
    ):
        diagnostics = step_result.get(
            "diagnostics",
            {}
        )
        selector = (
            diagnostics.get("selector")
            or self._explicit_selector_from_step(step)
        )

        if selector and not diagnostics:
            diagnostics = self._element_diagnostics(
                page,
                selector
            )

        selector_candidates = self._selector_candidates(
            page,
            step
        )
        suggested_selector = self._suggest_selector(
            selector,
            diagnostics,
            selector_candidates
        )
        expected_type = self._expected_element_type(
            step
        )
        recommended_candidate = self._candidate_for_selector(
            suggested_selector,
            selector_candidates
        )
        hypothesis = self._rca_hypothesis(
            step_result,
            diagnostics,
            console_errors,
            failed_requests,
            expected_type
        )
        exact_cause = self._exact_cause(
            step_result,
            diagnostics,
            selector,
            suggested_selector,
            console_errors,
            failed_requests,
            expected_type
        )
        ai_diagnosis = self._ai_diagnosis(
            step_result,
            selector,
            diagnostics,
            expected_type,
            suggested_selector,
            recommended_candidate,
            exact_cause,
            hypothesis["confidence"]
        )

        return {
            "failed_step": step,
            "selector": selector,
            "element_state": diagnostics,
            "ai_diagnosis": ai_diagnosis,
            "suggested_selector": suggested_selector,
            "selector_candidates": selector_candidates,
            "hypothesis": hypothesis["hypothesis"],
            "exact_cause": exact_cause,
            "confidence": hypothesis["confidence"],
            "debugging_agent": self._debugging_agent_report(
                selector,
                diagnostics,
                selector_candidates,
                console_errors,
                failed_requests,
                exact_cause,
                suggested_selector,
                self._dom_snapshot(page, selector_candidates),
                ai_diagnosis
            ),
            "investigation": [
                {
                    "check": "Element found",
                    "result": diagnostics.get("found"),
                },
                {
                    "check": "Element attached to DOM",
                    "result": diagnostics.get("attached"),
                },
                {
                    "check": "Element visible",
                    "result": diagnostics.get("visible"),
                },
                {
                    "check": "Element enabled",
                    "result": diagnostics.get("enabled"),
                },
                {
                    "check": "Element covered by overlay",
                    "result": diagnostics.get("covered_by"),
                },
                {
                    "check": "Console errors",
                    "result": console_errors[:3],
                },
                {
                    "check": "Failed network requests",
                    "result": failed_requests[:3],
                },
                {
                    "check": "Suggested selector",
                    "result": suggested_selector,
                },
                {
                    "check": "Expected element type",
                    "result": expected_type,
                },
                {
                    "check": "Actual element type",
                    "result": ai_diagnosis.get("actual_type"),
                },
            ],
            "matched_elements_before_failure": list(
                dict.fromkeys(matched_elements)
            ),
            "steps_completed": len([
                step
                for step in executed_steps
                if step.get("status") == "PASSED"
            ]),
        }

    def _suggest_selector(
        self,
        current_selector,
        diagnostics,
        candidates
    ):
        if (
            current_selector
            and diagnostics.get("found")
            and diagnostics.get("visible")
            and diagnostics.get("enabled")
            and not diagnostics.get("covered_by")
        ):
            return current_selector

        for candidate in candidates:
            if (
                candidate.get("selector") != current_selector
                and candidate.get("visible")
                and candidate.get("enabled")
            ):
                return candidate.get("selector")

        return candidates[0].get("selector") if candidates else None

    def _expected_element_type(
        self,
        step
    ):
        step_key = (
            step or ""
        ).lower()

        if any(
            word in step_key
            for word in [
                "enter",
                "fill",
                "type",
                "search",
                "email",
                "password",
            ]
        ):
            return "input"

        if any(
            word in step_key
            for word in [
                "click",
                "submit",
                "open",
                "navigate",
                "add to cart",
                "checkout",
                "place order",
            ]
        ):
            return "clickable"

        return "page_state"

    def _actual_element_type(
        self,
        diagnostics
    ):
        tag_name = diagnostics.get(
            "tag_name"
        )
        input_type = diagnostics.get(
            "input_type"
        )
        role = diagnostics.get(
            "role"
        )

        if not tag_name:
            return None

        if input_type:
            return f"{tag_name}[type='{input_type}']"

        if role:
            return f"{tag_name}[role='{role}']"

        return tag_name

    def _candidate_for_selector(
        self,
        selector,
        candidates
    ):
        if not selector:
            return {}

        for candidate in candidates:
            if candidate.get("selector") == selector:
                return candidate

        return {}

    def _type_matches_expectation(
        self,
        actual_type,
        expected_type
    ):
        if not actual_type or not expected_type:
            return None

        actual = actual_type.lower()

        if expected_type == "input":
            return any(
                item in actual
                for item in [
                    "input",
                    "textarea",
                    "select",
                ]
            )

        if expected_type == "clickable":
            return any(
                item in actual
                for item in [
                    "button",
                    "a",
                    "role='button'",
                    "input[type='button']",
                    "input[type='submit']",
                ]
            )

        return True

    def _locator_matches_expected_type(
        self,
        locator,
        expected_type
    ):
        try:
            actual = locator.evaluate(
                """
                el => {
                    const tag = el.tagName.toLowerCase();
                    const type = el.getAttribute('type');
                    const role = el.getAttribute('role');
                    if (type) return `${tag}[type='${type}']`;
                    if (role) return `${tag}[role='${role}']`;
                    return tag;
                }
                """
            )
        except Exception:
            return True

        return self._type_matches_expectation(
            actual,
            expected_type
        )

    def _ai_diagnosis(
        self,
        step_result,
        selected_selector,
        diagnostics,
        expected_type,
        recommended_selector,
        recommended_candidate,
        exact_cause,
        base_confidence
    ):
        actual_type = self._actual_element_type(
            diagnostics
        )
        type_matches = self._type_matches_expectation(
            actual_type,
            expected_type
        )
        reason = (
            step_result.get("reason")
            or ""
        ).lower()
        issue = "Current page state did not satisfy the generated test step"
        confidence = base_confidence

        if type_matches is False:
            issue = "Wrong element selected"
            confidence = max(
                confidence,
                98
            )
        elif diagnostics.get("selector_valid") is False:
            issue = "Invalid selector"
            confidence = max(
                confidence,
                96
            )
        elif selected_selector and diagnostics.get("match_count") == 0:
            issue = "Selector matched no elements"
            confidence = max(
                confidence,
                94
            )
        elif diagnostics.get("covered_by"):
            issue = "Element is covered by another element"
            confidence = max(
                confidence,
                92
            )
        elif diagnostics.get("found") and not diagnostics.get("visible"):
            issue = "Element is hidden"
            confidence = max(
                confidence,
                90
            )
        elif diagnostics.get("found") and not diagnostics.get("enabled"):
            issue = "Element is disabled"
            confidence = max(
                confidence,
                88
            )
        elif "wrong element selected" in reason:
            issue = "Wrong element selected"
            confidence = max(
                confidence,
                95
            )

        recommended_type = None

        if recommended_candidate:
            recommended_type = (
                recommended_candidate.get("actual_type")
                or recommended_candidate.get("tag")
            )

            if recommended_candidate.get("input_type"):
                recommended_type = (
                    f"{recommended_type}[type='{recommended_candidate.get('input_type')}']"
                )

        return {
            "issue": issue,
            "selected": selected_selector,
            "actual_type": actual_type,
            "expected_type": expected_type,
            "recommended_selector": recommended_selector,
            "recommended_type": recommended_type,
            "confidence": min(confidence, 99),
            "explanation": exact_cause,
        }

    def _exact_cause(
        self,
        step_result,
        diagnostics,
        selector,
        suggested_selector,
        console_errors,
        failed_requests,
        expected_type=None
    ):
        reason = (
            step_result.get("reason")
            or ""
        )
        actual_type = self._actual_element_type(
            diagnostics
        )
        type_matches = self._type_matches_expectation(
            actual_type,
            expected_type
        )

        if type_matches is False:
            return (
                f"Wrong element selected. Selector {selector} resolved to "
                f"{actual_type}, but the step expected {expected_type}."
            )

        if diagnostics.get("selector_valid") is False:
            return f"Selector {selector} is not valid CSS: {diagnostics.get('selector_error')}"
        if selector and diagnostics.get("match_count") == 0:
            if suggested_selector:
                return f"Selector {selector} matched 0 elements. A likely matching element exists at {suggested_selector}."

            return f"Selector {selector} matched 0 elements in the current DOM."
        if diagnostics.get("covered_by"):
            return f"Selector {selector} resolves, but the click target is covered by {diagnostics.get('covered_by')}."
        if diagnostics.get("found") and not diagnostics.get("visible"):
            return f"Selector {selector} resolves, but the element is hidden or has zero layout size."
        if diagnostics.get("found") and not diagnostics.get("enabled"):
            return f"Selector {selector} resolves, but the element is disabled."
        if failed_requests:
            return f"The UI did not reach the expected state after network failures: {', '.join(failed_requests[:2])}."
        if console_errors:
            return f"JavaScript errors were captured during the failed step: {console_errors[0][:160]}"

        return reason or "The current page state does not satisfy the generated test step."

    def _debugging_agent_report(
        self,
        selector,
        diagnostics,
        selector_candidates,
        console_errors,
        failed_requests,
        exact_cause,
        suggested_selector,
        dom_snapshot,
        ai_diagnosis
    ):
        return {
            "status": "ANALYZED",
            "ai_diagnosis": ai_diagnosis,
            "issue": ai_diagnosis.get("issue"),
            "selected": ai_diagnosis.get("selected"),
            "actual_type": ai_diagnosis.get("actual_type"),
            "expected_type": ai_diagnosis.get("expected_type"),
            "confidence": ai_diagnosis.get("confidence"),
            "exact_cause": exact_cause,
            "dom_inspection": dom_snapshot,
            "selector_inspection": {
                "current_selector": selector,
                "selector_valid": diagnostics.get("selector_valid"),
                "match_count": diagnostics.get("match_count"),
                "found": diagnostics.get("found"),
                "visible": diagnostics.get("visible"),
                "enabled": diagnostics.get("enabled"),
                "covered_by": diagnostics.get("covered_by"),
            },
            "console_inspection": {
                "errors_found": len(console_errors),
                "sample": console_errors[:3],
            },
            "network_inspection": {
                "failures_found": len(failed_requests),
                "sample": failed_requests[:3],
            },
            "recommended_selector": (
                suggested_selector
            ),
            "selector_candidates": selector_candidates,
        }

    def _dom_snapshot(
        self,
        page,
        selector_candidates
    ):
        try:
            snapshot = page.evaluate(
                """
                (candidateSelectors) => {
                    const visible = (el) => {
                        const rect = el.getBoundingClientRect();
                        const style = window.getComputedStyle(el);
                        return Boolean(rect.width && rect.height) &&
                            style.visibility !== 'hidden' &&
                            style.display !== 'none' &&
                            Number(style.opacity || 1) > 0;
                    };

                    const cssEscape = (value) => {
                        if (window.CSS && CSS.escape) return CSS.escape(value);
                        return String(value).replace(/["\\\\#.;?+*~':!^$[\\]()=>|/@]/g, '\\\\$&');
                    };

                    const selectorFor = (el) => {
                        const tag = el.tagName.toLowerCase();
                        if (el.id) return `#${cssEscape(el.id)}`;
                        for (const attr of ['data-testid', 'data-test', 'data-cy', 'name', 'aria-label', 'placeholder', 'type']) {
                            const value = el.getAttribute(attr);
                            if (value) return `${tag}[${attr}="${String(value).replace(/"/g, '\\\\"')}"]`;
                        }
                        return tag;
                    };

                    const textFor = (el) => (
                        el.innerText ||
                        el.value ||
                        el.getAttribute('aria-label') ||
                        el.getAttribute('placeholder') ||
                        el.getAttribute('name') ||
                        ''
                    ).trim();

                    const controls = Array.from(document.querySelectorAll(
                        'a,button,input,textarea,select,[role="button"],[role="link"],[aria-label],[data-testid],[data-test],[data-cy]'
                    ));
                    const visibleControls = controls.filter(visible);
                    const visibleControlSample = visibleControls
                        .slice(0, 20)
                        .map((el) => ({
                            selector: selectorFor(el),
                            text: textFor(el).slice(0, 100),
                            tag: el.tagName.toLowerCase(),
                            enabled: !el.disabled && el.getAttribute('aria-disabled') !== 'true'
                        }));

                    return {
                        title: document.title,
                        url: window.location.href,
                        total_controls: controls.length,
                        visible_controls: visibleControls.length,
                        visible_control_sample: visibleControlSample,
                        candidate_selectors_present: candidateSelectors.map((selector) => ({
                            selector,
                            match_count: document.querySelectorAll(selector).length
                        }))
                    };
                }
                """,
                [
                    candidate.get("selector")
                    for candidate in selector_candidates
                    if candidate.get("selector")
                ][:8]
            )
        except Exception as e:
            return {
                "error": str(e)[:200],
                "visible_control_sample": [],
            }

        return snapshot

    def _rca_hypothesis(
        self,
        step_result,
        diagnostics,
        console_errors,
        failed_requests,
        expected_type=None
    ):
        reason = (
            step_result.get("reason")
            or ""
        ).lower()
        actual_type = self._actual_element_type(
            diagnostics
        )

        if self._type_matches_expectation(
            actual_type,
            expected_type
        ) is False:
            return {
                "hypothesis": (
                    f"Wrong element selected: expected {expected_type}, "
                    f"but selector resolved to {actual_type}"
                ),
                "confidence": 98,
            }

        if diagnostics.get("covered_by"):
            return {
                "hypothesis": (
                    "An overlay, modal, sticky header, or open menu is intercepting the target element"
                ),
                "confidence": 92,
            }
        if diagnostics.get("found") and not diagnostics.get("visible"):
            return {
                "hypothesis": "The target element is present but hidden by layout, responsive rules, or conditional rendering",
                "confidence": 88,
            }
        if diagnostics.get("attached") is False:
            return {
                "hypothesis": "The target selector no longer matches because the DOM changed after navigation or render",
                "confidence": 86,
            }
        if diagnostics.get("found") and not diagnostics.get("enabled"):
            return {
                "hypothesis": "Client-side validation or disabled state is preventing the action",
                "confidence": 84,
            }
        if failed_requests:
            return {
                "hypothesis": "A failed API/resource request likely prevented the page from reaching the expected state",
                "confidence": 78,
            }
        if console_errors:
            return {
                "hypothesis": "A JavaScript runtime error likely interrupted the interaction flow",
                "confidence": 76,
            }
        if "timeout" in reason:
            return {
                "hypothesis": "The element or page state did not become actionable before timeout",
                "confidence": 70,
            }

        return {
            "hypothesis": "The current page state does not satisfy the generated test preconditions",
            "confidence": 62,
        }

    def _merge_runtime_signals(
        self,
        rca,
        console_errors,
        failed_requests
    ):
        merged = {
            **(rca or {})
        }
        merged["console_errors"] = console_errors[:5]
        merged["failed_requests"] = failed_requests[:5]

        if (
            not merged.get("hypothesis")
            or merged.get("hypothesis") == "The current page state does not satisfy the generated test preconditions"
        ):
            hypothesis = self._rca_hypothesis(
                {
                    "reason": ""
                },
                merged.get("element_state", {}),
                console_errors,
                failed_requests
            )
            merged["hypothesis"] = hypothesis["hypothesis"]
            merged["confidence"] = hypothesis["confidence"]

        return merged

    def _selector_label(
        self,
        locator
    ):
        try:
            return locator.evaluate(
                """
                el => {
                    if (el.id) return `#${el.id}`;
                    if (el.name) return `${el.tagName.toLowerCase()}[name="${el.name}"]`;
                    if (el.placeholder) return `${el.tagName.toLowerCase()}[placeholder="${el.placeholder}"]`;
                    if (el.getAttribute('aria-label')) return `${el.tagName.toLowerCase()}[aria-label="${el.getAttribute('aria-label')}"]`;
                    return el.tagName.toLowerCase();
                }
                """
            )
        except Exception:
            return "matched element"

    def _safe_name(
        self,
        value
    ):
        parsed = urlparse(
            value
        )
        cleaned = parsed.path or value

        return re.sub(
            r"[^a-zA-Z0-9_-]+",
            "_",
            cleaned
        ).strip("_")[:80] or "ai_test"
