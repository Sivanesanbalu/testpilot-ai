# QA/Test Engineering Complete Framework and 2026 Roadmap

This guide is built as a practical knowledge base for moving from fresher QA engineer to senior QA architect. Use it as interview preparation, daily work reference, and portfolio project checklist.

References to keep current:
- ISTQB Glossary: https://glossary.istqb.org/
- OWASP Top 10 current project: https://owasp.org/www-project-top-ten/
- Jira Cloud docs: https://support.atlassian.com/jira-software-cloud/
- Postman and Newman docs: https://learning.postman.com/docs/reference/newman-cli/command-line-integration-with-newman/
- Playwright docs: https://playwright.dev/
- Selenium docs: https://www.selenium.dev/documentation/
- Cypress docs: https://docs.cypress.io/
- Apache JMeter docs: https://jmeter.apache.org/usermanual/

## 1. Software Testing Fundamentals

Software testing is the process of evaluating software to find defects, reduce risk, confirm requirements, and provide confidence before release. Testing does not prove software is defect-free; it gives evidence about quality and risk.

Why testing is important:
- Prevents production defects, revenue loss, security issues, compliance failures, and poor user experience.
- Protects brand trust.
- Gives release confidence to product, engineering, support, and business teams.
- Helps teams learn whether the product actually solves user needs.

SDLC:

```text
Requirement -> Design -> Development -> Testing -> Deployment -> Maintenance
```

STLC:

```text
Requirement Analysis -> Test Planning -> Test Design -> Environment Setup
-> Test Execution -> Defect Reporting -> Closure
```

Defect life cycle:

```text
New -> Assigned -> Open -> Fixed -> Retest -> Verified -> Closed
                 -> Rejected / Duplicate / Deferred / Cannot Reproduce
```

QA vs QC:
- QA is process-oriented: prevents defects by improving process, standards, reviews, and test strategy.
- QC is product-oriented: detects defects through test execution, inspections, and validation.

Verification vs validation:
- Verification: Are we building the product right? Example: review requirements, design, code.
- Validation: Are we building the right product? Example: run application and confirm user workflow.

Severity vs priority:
- Severity is technical/business impact. Example: payment fails is critical severity.
- Priority is urgency/order of fixing. Example: typo on homepage may be high priority before demo.

Exercise:
- Pick a login page. Write one verification activity, one validation activity, one high-severity bug, and one high-priority bug.

Interview Q&A:
- Q: Can testing prove no bugs exist? A: No. Testing reduces risk and reveals defects; exhaustive testing is impossible.
- Q: What is exit criteria? A: The conditions required to stop testing, such as zero critical defects, 95% pass rate, completed regression, and stakeholder approval.

Common mistakes:
- Testing only happy paths.
- Starting test design after development is complete.
- Confusing severity with priority.
- Closing bugs without retesting exact build/version.

## 2. Types of Testing

Functional testing checks what the system does. Example: login with valid credentials navigates to dashboard.

Non-functional testing checks how the system behaves. Example: login response time is under 2 seconds.

Manual testing uses human judgment to execute tests, explore workflows, verify UX, and catch unexpected behavior.

Automation testing uses scripts/tools to repeatedly validate stable flows, APIs, regressions, and cross-browser behavior.

Smoke testing verifies critical build stability. Example: app opens, login works, dashboard loads.

Sanity testing verifies a specific change. Example: password reset fix works after deployment.

Regression testing checks old features after new changes.

Retesting verifies that a fixed defect is actually fixed.

Integration testing validates module-to-module communication. Example: order service updates inventory service.

System testing validates the full application against requirements.

UAT confirms business/user acceptance. Example: business owner approves invoice generation flow.

End-to-end testing validates complete user journeys. Example: search product -> add to cart -> pay -> receive order confirmation.

Performance testing checks speed, stability, scalability, and resource usage.

Load testing checks expected traffic. Stress testing checks beyond expected limits.

Security testing finds vulnerabilities such as broken access control, injection, weak auth, and sensitive data exposure.

Compatibility testing checks browsers, OS, devices, screen sizes, and versions.

Accessibility testing checks WCAG-friendly behavior: keyboard navigation, labels, contrast, alt text, focus state.

Mobile testing checks Android/iOS, orientation, network changes, gestures, push notifications, permissions, and device fragmentation.

API testing validates endpoints, payloads, status codes, schema, auth, rate limits, and error handling.

Database testing validates data integrity, migrations, constraints, joins, stored procedures, and business rules.

Best practice:
- Use a test pyramid: many unit/API tests, fewer UI tests, selective E2E tests.

```text
        E2E UI
      Integration
    API/Service Tests
  Unit and Component Tests
```

## 3. Test Design Techniques

Equivalence partitioning: divide inputs into valid/invalid groups. Example: age 18-60 valid, below 18 invalid, above 60 invalid.

Boundary value analysis: test edges. Example: 17, 18, 60, 61.

Decision tables: use combinations of conditions. Example: coupon valid, cart total eligible, user logged in.

State transition testing: test valid/invalid movement between states. Example: order states: Created -> Paid -> Shipped -> Delivered.

Use case testing: test business journeys from actor perspective.

Pairwise testing: reduce combinations while covering every pair. Example: browser, OS, language, payment type.

Exercise:
- For password length 8-16, write BVA values: 7, 8, 9, 15, 16, 17.

Interview Q&A:
- Q: When do you use decision tables? A: When rules depend on multiple condition combinations.

## 4. Requirement Analysis

BRD: business requirement document. Explains business goals.

FRD: functional requirement document. Explains system behavior.

User story: As a user, I want to reset my password, so that I can regain account access.

Acceptance criteria:
- Given registered email, when user requests reset, then reset email is sent.
- Given invalid email, when user requests reset, then safe generic message appears.

Traceability matrix:

| Requirement ID | User Story | Test Case IDs | Defect IDs | Status |
|---|---|---|---|---|
| REQ-LOGIN-01 | User login | TC-001, TC-002 | BUG-014 | Partial |

Common mistakes:
- Testing from assumptions instead of acceptance criteria.
- Not asking about negative scenarios, roles, data, and audit requirements.

## 5. Test Planning

Test strategy is high-level approach across project/product.

Test plan is execution-specific: scope, schedule, resources, environment, risks, deliverables, entry/exit criteria.

Risk assessment:

| Risk | Probability | Impact | Mitigation |
|---|---:|---:|---|
| Payment gateway unstable | High | Critical | Mock gateway, run contract tests, schedule early testing |

Test estimation methods:
- Requirement-based estimation.
- Test case point estimation.
- Three-point estimation: optimistic, most likely, pessimistic.
- Historical velocity.

Formula:

```text
Estimated effort = (Optimistic + 4 * Most likely + Pessimistic) / 6
```

## 6. Test Case Design

Effective test case format:

| Field | Example |
|---|---|
| Test ID | TC-LOGIN-001 |
| Title | Login with valid credentials |
| Preconditions | User exists and account is active |
| Steps | Open login, enter email/password, click Login |
| Test Data | qa.user@example.com / valid password |
| Expected Result | Dashboard opens and user session is created |
| Actual Result | Fill during execution |
| Status | Pass/Fail/Blocked |

Positive case: valid login succeeds.

Negative case: wrong password shows error.

Edge case: maximum email length, expired password, locked user.

Exploratory testing:
- Charter: Explore checkout payment failures to find data, validation, and recovery issues.
- Timebox: 60 minutes.
- Notes: What was tested, what was found, risks, follow-up tests.

Test data creation:
- Valid users, inactive users, locked users, boundary data, special characters, large files, duplicate records.

Best practices:
- One expected result per core behavior.
- Make tests independent.
- Use clear data and environment.
- Avoid vague steps like "check if working".

## 7. Bug Reporting

Good defect template:

```text
Title: Payment fails when user applies valid coupon and pays by UPI
Environment: Staging, Chrome 125, Windows 11
Build: 2026.06.12.1
Severity: Critical
Priority: P1
Preconditions: User has product in cart and valid coupon TEST20
Steps:
1. Login as standard user.
2. Add product SKU-1001 to cart.
3. Apply coupon TEST20.
4. Select UPI payment.
5. Click Pay.
Expected: Payment should process or redirect to UPI provider.
Actual: 500 error appears and order remains pending.
Evidence: Screenshot, video, console log, API response, request ID.
```

Defect prioritization:
- P0: Production outage, security breach, payment down.
- P1: Critical workflow blocked.
- P2: Important but workaround exists.
- P3: Cosmetic or low-impact.

Root cause analysis methods:
- 5 Whys.
- Fishbone diagram.
- Defect clustering by module, cause, environment, and release.

Real example:
- Bug: User can access another user's invoice by changing URL ID.
- Root cause: Missing authorization check.
- Impact: Data privacy/security issue.
- Fix validation: Try own invoice, other user's invoice, unauthenticated request, API direct request.

## 8. Agile Testing

Scrum events:
- Sprint planning: QA clarifies acceptance criteria, dependencies, test scope, risks.
- Daily standup: Share testing progress, blockers, defect trends.
- Sprint review: Demonstrate tested features and release confidence.
- Retrospective: Improve process, automation, environments, test data, defect leakage.

QA role in agile:
- Shift left with requirement reviews.
- Define acceptance criteria.
- Create test scenarios before development completes.
- Pair with developers on automation and testability.
- Validate stories continuously.

Definition of Done example:
- Code reviewed.
- Unit tests passed.
- API/UI tests updated.
- Acceptance criteria passed.
- No open critical/high defects.
- Regression impact checked.

## 9. Jira Complete Guide

Common work item types:
- Story: user/business requirement.
- Task: technical or operational work.
- Bug: defect.
- Epic: larger business capability.
- Sub-task: smaller child work.

Bug fields:
- Summary, description, steps, expected, actual, environment, build, severity, priority, assignee, labels, component, sprint, attachments.

Story fields:
- User story, acceptance criteria, design link, dependencies, test notes.

Test cycles:
- Use Zephyr/Xray/other test management app when available.
- Group tests by release, sprint, module, browser, device, or risk.

Dashboards:
- Open defects by severity.
- Test execution progress.
- Defect aging.
- Reopen rate.
- Escaped defects.
- Automation pass/fail trend.

Common mistakes:
- Creating duplicate bugs without searching.
- Missing build/environment.
- Adding unclear titles.
- Not linking bug to story/test case.

## 10. API Testing

REST APIs use resources and HTTP methods.

HTTP methods:
- GET: read.
- POST: create.
- PUT: replace.
- PATCH: partial update.
- DELETE: remove.

Common status codes:
- 200 OK, 201 Created, 204 No Content.
- 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Validation Error.
- 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable.

Authentication proves identity. Authorization checks permissions.

Postman checks:
- Status code.
- Response schema.
- Required fields.
- Auth.
- Error messages.
- Response time.

Newman CI command:

```bash
newman run ecommerce.postman_collection.json -e staging.postman_environment.json
```

API automation example with Playwright:

```ts
import { test, expect } from "@playwright/test";

test("create order API", async ({ request }) => {
  const response = await request.post("/api/orders", {
    data: { productId: "SKU-1001", quantity: 1 }
  });
  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body).toHaveProperty("orderId");
});
```

## 11. Database Testing

SQL basics:

```sql
SELECT id, email FROM users WHERE status = 'ACTIVE';
```

Joins:

```sql
SELECT o.id, u.email, o.total
FROM orders o
JOIN users u ON u.id = o.user_id;
```

Subquery:

```sql
SELECT * FROM users
WHERE id IN (SELECT user_id FROM orders WHERE total > 1000);
```

Data validation:
- UI amount equals DB amount.
- Order status changes correctly.
- Audit table has entry.
- Deleted records follow soft-delete policy.
- Constraints prevent invalid data.

Optimization basics:
- Use indexes on search/filter columns.
- Avoid SELECT * for heavy tables.
- Check execution plans for slow queries.

## 12. Web Application Testing

Browser compatibility:
- Chrome, Firefox, Edge, Safari when required.

Responsive testing:
- 320px, 375px, 390px, 768px, 1024px, 1440px.

Cookies:
- Secure, HttpOnly, SameSite.
- Session expiry.
- Logout clears session.

Authentication:
- Login, logout, password reset, MFA, account lockout.

Authorization:
- Role-based access.
- Direct URL access.
- API-level permission checks.

## 13. Mobile Application Testing

Android:
- Back button, permissions, APK installs, OS versions, device sizes.

iOS:
- App permissions, push notifications, Face ID/Touch ID, App Store build behavior.

Device testing:
- Real devices for camera, GPS, biometric, network, battery, performance.
- Emulators for broad early coverage.

Network testing:
- 2G/3G/4G/5G, offline, reconnect, airplane mode, packet loss.

## 14. Automation Testing

Selenium:
- Strong for broad browser automation and legacy enterprise stacks.

Playwright:
- Strong for modern web E2E, auto-waiting, tracing, API testing, parallel runs.

Cypress:
- Strong developer-friendly browser testing for frontend apps.

TestNG:
- Java test orchestration, suites, groups, parallel runs.

Pytest:
- Python test framework with fixtures, parametrization, plugins.

Page Object Model:

```ts
export class LoginPage {
  constructor(private page) {}
  async login(email: string, password: string) {
    await this.page.fill("#email", email);
    await this.page.fill("#password", password);
    await this.page.click("button[type=submit]");
  }
}
```

Framework types:
- Data driven: same test with multiple data sets.
- Keyword driven: actions represented as keywords.
- Hybrid: combines page objects, data, keywords, fixtures, reporting.

Best practices:
- Automate stable, repeatable, high-value tests.
- Avoid automating unclear or frequently changing UI too early.
- Keep tests independent and deterministic.
- Run API setup instead of slow UI setup where possible.

## 15. Performance Testing

JMeter:
- Test plan, thread group, sampler, listener, assertions, timers, CSV data.

LoadRunner:
- Enterprise performance testing with scripting, controller, analysis.

Metrics:
- Response time p50/p90/p95/p99.
- Throughput.
- Error rate.
- CPU, memory, DB connections, queue length.
- Apdex.

Bottleneck analysis:
- Slow DB queries.
- Missing indexes.
- External API latency.
- Thread pool saturation.
- Memory leak.
- CDN/cache issues.

Performance exercise:
- Simulate 100 users searching products for 10 minutes. Pass if p95 response time < 2s and error rate < 1%.

## 16. Security Testing

Use OWASP Top 10 2025 as current web app security awareness baseline.

Core checks:
- Broken access control.
- Injection.
- Authentication/session weaknesses.
- Cryptographic failures.
- Security misconfiguration.
- Vulnerable dependencies.
- Logging/monitoring gaps.

Penetration testing basics:
- Recon, threat modeling, vulnerability testing, exploitation proof, reporting, retesting.

Important:
- Do security testing only on systems you are authorized to test.

## 17. CI/CD for QA

Git:
- Branching, pull requests, code review, tags, revert, merge conflict basics.

Jenkins/GitHub Actions/GitLab/Azure DevOps:
- Run lint, unit, API, smoke, regression, and report publishing.

Example GitHub Actions:

```yaml
name: qa
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
```

## 18. Cloud Testing

AWS/Azure/GCP:
- Test deployments, logs, monitoring, storage, IAM, database, queues, secrets.

BrowserStack/Sauce Labs:
- Cross-browser and real-device cloud execution.

Cloud QA checks:
- Environment parity.
- Secrets not exposed.
- Autoscaling behavior.
- Region latency.
- Backup/restore.

## 19. AI in Testing

AI test automation:
- Generate test ideas, test data, scripts, and edge cases.

Self-healing tests:
- Locators adapt when UI changes. Use carefully; review healed locators.

AI-based bug prediction:
- Analyze defect history, code churn, risky modules, and incident trends.

Generative AI for QA:
- Requirement analysis.
- Test scenario generation.
- Bug report cleanup.
- Synthetic test data.
- SQL/API test generation.

Best practices:
- Never trust AI output blindly.
- Review generated tests against requirements.
- Do not paste secrets or sensitive production data into AI tools.

## 20. Real-Time Projects

### E-commerce Website

Scenarios:
- Register, login, search, filter, product details, cart, coupon, checkout, payment, order history, refund.

Sample test cases:
- TC-ECOM-001: Search product by exact name.
- TC-ECOM-002: Add in-stock item to cart.
- TC-ECOM-003: Apply valid coupon.
- TC-ECOM-004: Prevent checkout for out-of-stock item.
- TC-ECOM-005: Verify order confirmation email.

Sample bug:
- Title: Cart total does not update after removing discounted product.
- Expected: Total recalculates immediately.
- Actual: Old discounted total remains until page refresh.

API tests:
- GET /products returns 200 and product list.
- POST /cart rejects quantity greater than stock.
- POST /orders requires authenticated user.

SQL validation:

```sql
SELECT status, total FROM orders WHERE id = 'ORD-1001';
```

### Banking Application

Scenarios:
- Login with MFA, balance, fund transfer, beneficiary, statements, limits, audit.

Critical checks:
- Access control between accounts.
- Decimal precision.
- Duplicate transfer prevention.
- Session timeout.
- Audit logging.

Sample bug:
- User can refresh transfer success page and duplicate transaction.

### Healthcare Application

Scenarios:
- Patient registration, appointment booking, prescription, lab reports, role permissions.

Critical checks:
- Privacy, audit, consent, doctor/patient access boundaries.
- File upload security.

Sample bug:
- Patient A can view Patient B lab report by changing report ID.

### Food Delivery App

Scenarios:
- Restaurant search, menu, cart, offers, location, payment, driver tracking, cancellation.

Critical checks:
- Location accuracy.
- Surge/delivery fee calculation.
- Order state transitions.

### Social Media Platform

Scenarios:
- Signup, post, comment, like, share, follow, notification, privacy, report abuse.

Critical checks:
- Privacy settings.
- Blocked user restrictions.
- Content moderation workflow.

### HRMS System

Scenarios:
- Employee onboarding, leave apply/approve, payroll, attendance, role permissions.

Critical checks:
- Manager approval flow.
- Payroll calculation.
- Employee data privacy.

## 21. Career Roadmap

Fresher QA Engineer:
- Manual testing, SDLC/STLC, test cases, bug reports, SQL basics, Postman basics.

Junior QA Engineer:
- Agile, Jira, API testing, regression, test data, browser/mobile basics.

QA Engineer:
- Own modules, create test plans, automate smoke/API tests, mentor freshers.

Senior QA Engineer:
- Test strategy, risk analysis, automation framework, CI integration, metrics.

QA Lead:
- Team planning, release sign-off, quality dashboards, stakeholder communication.

QA Manager:
- People/process ownership, hiring, quality governance, budgets, delivery risk.

QA Architect:
- Enterprise test architecture, tooling strategy, quality platforms, AI/cloud/security/performance strategy.

## 22. Interview Preparation

Beginner question bank:
1. What is software testing? 2. Why is testing needed? 3. What is SDLC? 4. What is STLC? 5. What is a test case?
6. What is a bug? 7. What is severity? 8. What is priority? 9. QA vs QC? 10. Verification vs validation?
11. Smoke vs sanity? 12. Regression vs retesting? 13. Functional vs non-functional? 14. Positive vs negative test? 15. What is UAT?
16. What is test data? 17. What is expected result? 18. What is actual result? 19. What is defect life cycle? 20. What is exploratory testing?
21. What is boundary testing? 22. What is equivalence partitioning? 23. What is a test plan? 24. What is test strategy? 25. What is traceability matrix?
26. What is build? 27. What is release? 28. What is environment? 29. What is test execution? 30. What is test closure?
31. What is blocker bug? 32. What is duplicate bug? 33. What is invalid bug? 34. What is deferred bug? 35. What is cannot reproduce?
36. What are entry criteria? 37. What are exit criteria? 38. What is browser compatibility? 39. What is responsive testing? 40. What is API testing?
41. What is GET? 42. What is POST? 43. What is 200 status? 44. What is 404? 45. What is 500?
46. What is SQL? 47. What is primary key? 48. What is foreign key? 49. What is join? 50. What is null?
51. What is agile? 52. What is scrum? 53. What is sprint? 54. What is daily standup? 55. What is retrospective?
56. What is Jira? 57. How do you log a bug? 58. What is acceptance criteria? 59. What is user story? 60. What is epic?
61. What is mobile testing? 62. What is performance testing? 63. What is security testing? 64. What is accessibility testing? 65. What is automation testing?
66. Why automate? 67. What should not be automated? 68. What is Selenium? 69. What is Playwright? 70. What is Cypress?
71. What is locator? 72. What is assertion? 73. What is test suite? 74. What is test cycle? 75. What is defect leakage?
76. What is root cause? 77. What is impact analysis? 78. What is risk? 79. What is mitigation? 80. What is production bug?
81. What is hotfix? 82. What is rollback? 83. What is cache? 84. What are cookies? 85. What is session?
86. What is authentication? 87. What is authorization? 88. What is load testing? 89. What is stress testing? 90. What is volume testing?
91. What is alpha testing? 92. What is beta testing? 93. What is monkey testing? 94. What is ad hoc testing? 95. What is compatibility matrix?
96. What is test coverage? 97. What is code coverage? 98. What is requirement coverage? 99. What is release note? 100. Why should we hire you as QA?

Intermediate question bank:
1. How do you estimate testing? 2. How do you handle unclear requirements? 3. How do you prioritize test cases? 4. How do you choose regression scope? 5. How do you test payment?
6. How do you test login security? 7. How do you test file upload? 8. How do you test search? 9. How do you test notifications? 10. How do you test reports?
11. Explain decision table testing. 12. Explain state transition testing. 13. Explain pairwise testing. 14. Explain API schema validation. 15. Explain contract testing.
16. How do you test pagination? 17. How do you test sorting? 18. How do you test filters? 19. How do you test time zones? 20. How do you test localization?
21. How do you validate DB after UI action? 22. How do you test role permissions? 23. How do you test session expiry? 24. How do you test remember me? 25. How do you test OTP?
26. How do you reduce flaky automation? 27. What is Page Object Model? 28. What is data-driven framework? 29. What is CI test pipeline? 30. What is parallel execution?
31. How do you manage test data? 32. How do you handle blocked test cases? 33. How do you report release risk? 34. What metrics do you track? 35. What is defect density?
36. What is defect aging? 37. What is escaped defect? 38. What is reopen rate? 39. What is automation ROI? 40. How do you test microservices?
41. How do you mock external APIs? 42. How do you test retries? 43. How do you test idempotency? 44. How do you test rate limiting? 45. How do you test webhooks?
46. How do you test mobile offline mode? 47. How do you test push notifications? 48. How do you test app upgrade? 49. How do you test permissions? 50. How do you test deep links?
51. How do you design smoke suite? 52. How do you design sanity suite? 53. How do you design regression suite? 54. How do you test analytics events? 55. How do you test A/B experiments?
56. How do you test accessibility? 57. How do you test keyboard navigation? 58. How do you test color contrast? 59. How do you test screen reader labels? 60. How do you test responsive layout?
61. How do you test performance? 62. What is p95? 63. What is throughput? 64. What is error rate? 65. What is bottleneck?
66. How do you test SQL migration? 67. How do you validate stored procedure? 68. How do you test duplicate records? 69. How do you test audit logs? 70. How do you test soft delete?
71. How do you test OAuth? 72. How do you test JWT? 73. How do you test CSRF? 74. How do you test XSS? 75. How do you test SQL injection?
76. How do you work in sprint planning? 77. How do you handle developer disagreement? 78. How do you explain bug impact? 79. How do you handle production issue? 80. How do you do RCA?
81. How do you test cloud deployments? 82. How do you test logs? 83. How do you test monitoring alerts? 84. How do you test backup restore? 85. How do you test feature flags?
86. How do you review user stories? 87. How do you create RTM? 88. How do you handle multiple browsers? 89. How do you test emails? 90. How do you test PDFs?
91. How do you test multi-tab behavior? 92. How do you test concurrent users? 93. How do you test race conditions? 94. How do you test cache invalidation? 95. How do you test data privacy?
96. How do you mentor a fresher? 97. How do you improve QA process? 98. How do you select tools? 99. How do you use AI in QA? 100. Describe your best bug.

Advanced question bank:
1. Design QA strategy for banking app. 2. Design automation framework for SaaS. 3. Build CI quality gate. 4. Define quality metrics for leadership. 5. Reduce escaped defects.
6. Handle flaky suite at scale. 7. Build test data platform. 8. Design API contract strategy. 9. Design performance strategy. 10. Design security testing model.
11. Shift-left adoption plan. 12. Shift-right monitoring plan. 13. Canary release validation. 14. Blue-green testing. 15. Feature flag testing.
16. Test microservice choreography. 17. Test event-driven architecture. 18. Test Kafka queues. 19. Test eventual consistency. 20. Test distributed transactions.
21. Define risk-based testing framework. 22. Define automation ROI model. 23. Define accessibility governance. 24. Define mobile device strategy. 25. Define browser matrix.
26. Build release readiness dashboard. 27. Build defect prediction model. 28. Apply AI responsibly in QA. 29. Secure test data strategy. 30. Data masking strategy.
31. Test GDPR/PII flows. 32. Test audit/compliance flows. 33. Validate observability. 34. Validate SLO/SLA. 35. Design chaos testing.
36. Performance capacity planning. 37. Root cause recurring regressions. 38. Improve PR quality gates. 39. Build contract tests. 40. Build visual regression tests.
41. Architect Playwright framework. 42. Architect Selenium grid. 43. Architect API test platform. 44. Architect mobile automation. 45. Architect report portal.
46. Handle monorepo testing. 47. Handle multi-tenant SaaS testing. 48. Handle localization scale. 49. Handle payments compliance. 50. Handle healthcare privacy.
51. Lead QA across squads. 52. Coach developers on testability. 53. Negotiate release risk. 54. Present quality to executives. 55. Build hiring rubric.
56. Define QA maturity model. 57. Decide build vs buy tools. 58. Manage vendor device labs. 59. Plan cloud test environments. 60. Reduce environment instability.
61. Test disaster recovery. 62. Test backup restore at scale. 63. Test data migration. 64. Test legacy modernization. 65. Test API versioning.
66. Test zero-downtime deploy. 67. Test rollback. 68. Test observability events. 69. Test fraud detection. 70. Test ML model outputs.
71. Test recommendation system. 72. Test LLM app safety. 73. Test prompt injection. 74. Test AI hallucination risk. 75. Test self-healing automation risk.
76. Design QA OKRs. 77. Define defect taxonomy. 78. Define RCA process. 79. Define production validation. 80. Define incident QA role.
81. Manage audit evidence. 82. Manage SOX/PCI/HIPAA testing. 83. Test identity federation. 84. Test SSO/SAML. 85. Test OAuth scopes.
86. Test rate limits at scale. 87. Test WAF/CDN behavior. 88. Test secrets rotation. 89. Test dependency vulnerabilities. 90. Test supply chain risk.
91. Build quality culture. 92. Handle under-tested release. 93. Handle impossible deadline. 94. Handle high defect leakage. 95. Handle automation backlog.
96. Create 3-year QA roadmap. 97. Create platform engineering partnership. 98. Create quality cost model. 99. Create AI QA assistant governance. 100. Explain your QA architecture.

Scenario-based answer pattern:
- Clarify requirements.
- Identify risks.
- Define scope and test types.
- Create test data/environment.
- Execute functional, negative, API, DB, UI, security, performance checks.
- Report defects with evidence.
- Give release recommendation.

## 23. Hands-On Assignments

Daily tasks:
- Day practice: write 10 test cases, log 2 sample bugs, test one public website, run one Postman collection, write 5 SQL queries.

Weekly tasks:
- Week practice: create test plan, regression suite, RTM, Jira dashboard, API collection, automation smoke suite.

Mini projects:
- Login module test pack.
- E-commerce checkout testing.
- REST API automation.
- SQL validation pack.
- Mobile responsive test matrix.

Portfolio projects:
- Manual QA portfolio with test plan, test cases, bug reports, RTM.
- API testing portfolio using Postman/Newman.
- Playwright/Cypress automation framework with CI.
- JMeter performance report.
- Security checklist using OWASP.

## 24. Resume Preparation

Fresher summary:

```text
QA Engineer trained in manual testing, SDLC/STLC, test case design, bug reporting, Jira, Postman, SQL basics, and web/mobile testing. Built portfolio projects covering e-commerce functional testing, API validation, and regression testing.
```

Experienced summary:

```text
QA Engineer with experience in functional, API, regression, UI, mobile, cross-browser, database, and automation testing. Skilled in Jira, Postman, SQL, Selenium/Playwright, CI pipelines, defect analysis, and release quality reporting.
```

ATS keywords:
- Manual Testing, Automation Testing, Selenium, Playwright, Cypress, Postman, Newman, REST API, SQL, Jira, Agile Scrum, Regression Testing, Smoke Testing, Test Cases, Bug Reporting, Test Plan, RTM, Performance Testing, JMeter, CI/CD, GitHub Actions.

Resume mistakes:
- Writing only theory.
- No project examples.
- No tools.
- No measurable impact.
- Spelling mistakes.

## 25. Salary Growth Guide

Skills by level:
- Fresher: fundamentals, test cases, bugs, Jira, SQL, Postman.
- 1-2 years: API testing, regression ownership, mobile/web, basic automation.
- 3-5 years: framework contribution, CI, performance/security basics, release ownership.
- 5-8 years: strategy, mentoring, metrics, risk-based testing, architecture input.
- 8+ years: QA architecture, org-wide tooling, quality governance, cloud/AI/security/performance leadership.

Promotion criteria:
- Higher ownership.
- Better defect prevention.
- Automation and process impact.
- Stakeholder communication.
- Mentoring.
- Release risk judgment.

Industry expectations in 2026:
- Manual QA alone is less competitive.
- API testing, SQL, automation basics, CI/CD, cloud awareness, accessibility, security basics, and AI-assisted testing improve employability.

## 90-Day Beginner to Job-Ready Plan

Days 1-10:
- Learn SDLC, STLC, testing basics, defect life cycle.
- Write 50 basic test cases.

Days 11-20:
- Learn test design techniques.
- Practice login, signup, search, cart test cases.

Days 21-30:
- Learn Jira workflow and bug reporting.
- Create 20 detailed bug reports from demo websites.

Days 31-40:
- Learn API testing with Postman.
- Build collections for public APIs.

Days 41-50:
- Learn SQL basics, joins, subqueries.
- Validate UI vs database examples locally or with sample DB.

Days 51-60:
- Learn web/mobile testing, compatibility, accessibility basics.
- Create browser/device matrix.

Days 61-70:
- Learn automation basics using Playwright or Selenium.
- Automate login/search/cart smoke flows.

Days 71-80:
- Learn CI basics with GitHub Actions.
- Run automation on push.

Days 81-90:
- Build portfolio:
  - Test plan.
  - 100 test cases.
  - 20 bug reports.
  - Postman collection.
  - SQL validation file.
  - Automation framework.
  - Resume and interview answers.

## 12-Month Roadmap to Senior QA Engineer

Month 1:
- Master manual testing, agile, Jira, test design.

Month 2:
- API testing, Postman, Newman, auth, schemas.

Month 3:
- SQL/database testing, data validation, migrations.

Month 4:
- Web/mobile compatibility, accessibility, session/auth testing.

Month 5:
- Automation with Playwright/Selenium/Cypress.

Month 6:
- Framework design: POM, fixtures, data-driven, reports.

Month 7:
- CI/CD, Docker basics, pipeline quality gates.

Month 8:
- Performance testing with JMeter and bottleneck analysis.

Month 9:
- Security testing with OWASP, auth, access control, API security.

Month 10:
- Cloud testing, BrowserStack/Sauce Labs, environment strategy.

Month 11:
- QA metrics, release dashboards, RCA, defect prevention.

Month 12:
- QA architecture: tool strategy, risk-based testing, mentoring, AI-assisted QA, leadership communication.

Final senior-level outcome:
- You can define test strategy, build frameworks, lead releases, mentor engineers, communicate risk, and improve quality across teams.
