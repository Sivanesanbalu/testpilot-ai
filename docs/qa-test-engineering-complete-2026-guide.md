# Complete QA/Test Engineering Framework and Career Roadmap 2026

Audience: Fresher QA Engineer to Senior QA Architect  
Goal: Build job-ready manual, API, database, automation, performance, security, CI/CD, cloud, and AI testing skills.

## How to Use This Guide

1. Learn concepts in order: fundamentals, test design, planning, execution, automation, CI/CD, specialization.
2. Practice with the six project domains: e-commerce, banking, healthcare, food delivery, social media, HRMS.
3. Build a portfolio: test strategy, test cases, bug reports, API collection, SQL checks, automation framework, CI pipeline.
4. Prepare interviews weekly using the question banks and scenario answers.
5. Revisit metrics, risk, and architecture once you move toward lead/architect roles.

## Reference Baseline for 2026

- ISTQB CTFL v4.0 is a strong baseline for terminology, testing principles, test techniques, SDLC/STLC, risk, metrics, and test management.
- OWASP Top 10 2021 is still the standard web application security risk baseline unless a newer official OWASP Top 10 is adopted by your organization.
- WCAG 2.2 is the current practical accessibility baseline for web testing.
- Playwright, Cypress, Selenium, Pytest, TestNG, JMeter, Postman/Newman, GitHub Actions, Jenkins, BrowserStack, Sauce Labs, and cloud-native CI are industry-relevant in 2026.

Sources checked:
- ISTQB CTFL v4.0 syllabus: https://istqb-main-web-prod.s3.amazonaws.com/media/documents/ISTQB_CTFL_Syllabus-v4.0.pdf
- OWASP Top 10: https://owasp.org/Top10/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Playwright best practices: https://playwright.dev/docs/best-practices

---

# 1. Software Testing Fundamentals

## What Is Software Testing?

Software testing is the process of evaluating software to find defects, reduce product risk, verify requirements, validate business value, and provide quality information to stakeholders.

Testing is not only "finding bugs." A mature QA function answers:
- Does the product solve the correct user problem?
- Does it behave correctly under normal, edge, and failure conditions?
- What risks remain before release?
- Is the team confident enough to ship?

Real example: In an e-commerce checkout, testing validates that users can add items, apply coupons, pay securely, receive an order ID, and recover gracefully if payment fails.

Interview answer:
Q: What is testing?  
A: Testing is a risk-based evaluation activity used to verify and validate software against requirements, user expectations, and quality attributes. It provides confidence and information for release decisions.

Common mistake: Thinking testing starts after development.  
Avoid it: Test from requirements review, design review, API contract review, and story refinement.

## Why Testing Is Important

Testing protects revenue, users, compliance, brand trust, and engineering velocity.

Examples:
- Banking: A rounding defect can cause financial loss.
- Healthcare: A wrong dosage display can risk patient safety.
- HRMS: Incorrect payroll can cause legal issues.
- Social media: Broken privacy settings can expose user data.

Best practices:
- Test high-risk features first.
- Automate repetitive checks.
- Use production-like data safely.
- Report release risk clearly, not emotionally.

Exercise:
Pick any app you use daily. List five business risks, five user risks, and five technical risks.

## SDLC

Software Development Life Cycle describes how software is planned, built, tested, released, and maintained.

Common models:
- Waterfall: Sequential phases; testing often later.
- V-Model: Testing mapped to each development phase.
- Agile/Scrum: Iterative delivery; testing inside every sprint.
- DevOps: Continuous integration, delivery, monitoring, and feedback.

Diagram:

```mermaid
flowchart LR
  A[Requirement] --> B[Design]
  B --> C[Development]
  C --> D[Testing]
  D --> E[Release]
  E --> F[Maintenance]
  F --> A
```

QA contribution:
- Requirement phase: ambiguity review, acceptance criteria.
- Design phase: risk analysis, testability review.
- Development phase: unit/API contracts, test data.
- Testing phase: execution, defect reporting, regression.
- Release phase: sign-off, metrics, known issues.
- Maintenance: production defects, monitoring, RCA.

## STLC

Software Testing Life Cycle:

```mermaid
flowchart LR
  A[Requirement Analysis] --> B[Test Planning]
  B --> C[Test Design]
  C --> D[Test Environment Setup]
  D --> E[Test Execution]
  E --> F[Defect Reporting]
  F --> G[Test Closure]
```

Deliverables:
- Requirement analysis: query log, risk list, RTM draft.
- Test planning: strategy, scope, estimates, resources.
- Test design: test cases, test data, automation candidates.
- Environment setup: builds, accounts, integrations.
- Execution: results, defects, evidence.
- Closure: summary report, metrics, lessons learned.

## Defect Life Cycle

```mermaid
stateDiagram-v2
  [*] --> New
  New --> Triaged
  Triaged --> Assigned
  Assigned --> Fixed
  Fixed --> ReadyForRetest
  ReadyForRetest --> Closed
  ReadyForRetest --> Reopened
  Reopened --> Assigned
  Triaged --> Deferred
  Triaged --> Rejected
  Triaged --> Duplicate
```

Important fields:
- Title
- Environment
- Build/version
- Steps to reproduce
- Expected result
- Actual result
- Severity
- Priority
- Evidence
- Logs/network traces
- Impact

## QA vs QC

QA is process-oriented. It prevents defects by improving ways of working.

QC is product-oriented. It detects defects in the actual product.

Example:
- QA: Define code review checklist, test strategy, Definition of Done.
- QC: Execute checkout regression tests and log bugs.

## Verification vs Validation

Verification asks: Are we building the product right?  
Validation asks: Are we building the right product?

Example:
- Verification: API response matches documented schema.
- Validation: User can successfully complete the business workflow.

## Severity vs Priority

Severity is technical/business impact. Priority is urgency/order of fixing.

Examples:
- High severity, high priority: Payment fails for all users.
- High severity, low priority: Crash in deprecated admin report used yearly.
- Low severity, high priority: Company logo misspelled on launch page before marketing campaign.
- Low severity, low priority: Minor alignment issue in rarely used settings page.

Exercise:
Classify 10 bugs from your favorite app into severity and priority.

---

# 2. Types of Testing

## Functional Testing

Validates what the system does.

Examples:
- Login accepts valid credentials.
- Cart total updates after quantity change.
- HRMS leave request routes to manager.

Exercise: Write 10 functional tests for password reset.

## Non-Functional Testing

Validates how the system behaves.

Examples:
- Performance: Search returns in under 2 seconds.
- Security: Users cannot access another user's order.
- Accessibility: Checkout works with keyboard and screen reader.
- Compatibility: Works on Chrome, Safari, Firefox, Android, iOS.

## Manual Testing

Human-led test execution, exploration, observation, and business validation.

Best for:
- New features
- UX checks
- Exploratory testing
- One-time workflows
- Unstable requirements

Common mistake: Treating manual testing as low skill.  
Reality: Strong manual QA requires domain knowledge, analytical skill, communication, and risk thinking.

## Automation Testing

Uses scripts/tools to execute repeatable checks.

Good automation candidates:
- Stable workflows
- High business value
- Repeated regression
- API contract checks
- Data validations

Bad candidates:
- Highly volatile UI
- Pure visual judgement
- One-time experiments
- Tests with unclear expected results

## Smoke Testing

Quick build acceptance. Checks whether the build is testable.

Example smoke set:
- App launches.
- User can log in.
- Core API is reachable.
- Main dashboard loads.
- Critical transaction works.

## Sanity Testing

Narrow check after a small change.

Example: Developer fixed coupon validation. Sanity tests verify coupon apply/remove/expired coupon behavior without running full regression.

## Regression Testing

Ensures existing functionality still works after changes.

Approach:
- Prioritize by risk.
- Automate core flows.
- Keep smoke suite small.
- Run full regression before major releases.

## Retesting

Confirms a specific defect is fixed.

Difference:
- Retesting: Verify fixed bug.
- Regression: Verify fix did not break existing features.

## Integration Testing

Validates interactions between modules/services.

Example: Order service -> payment gateway -> inventory -> email notification.

## System Testing

End-to-end testing of the integrated system against requirements.

## User Acceptance Testing

Business/user validation before release.

QA role:
- Prepare UAT scenarios.
- Support users.
- Clarify defects vs change requests.
- Track sign-off.

## End-to-End Testing

Validates complete business journeys.

Example: Register -> search product -> add to cart -> checkout -> payment -> invoice -> order tracking.

## Performance, Load, Stress

Performance testing measures speed, stability, scalability.  
Load testing checks expected traffic.  
Stress testing pushes beyond limits to find breaking points.

Metrics:
- Response time
- Throughput
- Error rate
- CPU/memory
- DB queries
- p95/p99 latency

## Security Testing

Finds vulnerabilities in authentication, authorization, input validation, data protection, session handling, and configuration.

Use OWASP Top 10 as baseline:
- Broken access control
- Cryptographic failures
- Injection
- Insecure design
- Security misconfiguration
- Vulnerable/outdated components
- Identification/authentication failures
- Software/data integrity failures
- Logging/monitoring failures
- Server-side request forgery

## Compatibility Testing

Checks OS/browser/device combinations.

Matrix example:
- Chrome latest Windows/macOS
- Safari latest macOS/iOS
- Firefox latest
- Edge latest
- Android Chrome common screen sizes

## Accessibility Testing

Checks inclusive usage for keyboard, screen reader, contrast, labels, focus order, captions, and semantic structure.

WCAG principles:
- Perceivable
- Operable
- Understandable
- Robust

## Mobile Testing

Focus areas:
- Installation/update/uninstall
- Permissions
- Push notifications
- Offline behavior
- Network switching
- Battery/performance
- Device fragmentation
- App store compliance

## API Testing

Checks service behavior without UI.

Validate:
- Status code
- Schema
- Business rules
- Auth
- Error messages
- Idempotency
- Rate limits
- Backward compatibility

## Database Testing

Validates data correctness, integrity, migrations, stored procedures, joins, constraints, and transactions.

---

# 3. Test Design Techniques

## Equivalence Partitioning

Divide inputs into groups that should behave similarly.

Example: Age field accepts 18 to 60.
- Invalid low: <18
- Valid: 18-60
- Invalid high: >60

Test values: 17, 25, 61.

## Boundary Value Analysis

Test edges because defects often exist near boundaries.

For 18 to 60:
- 17, 18, 19
- 59, 60, 61

## Decision Tables

Useful when combinations of rules determine outcomes.

Example coupon:

| Logged In | Coupon Valid | Cart >= 100 | Expected |
|---|---|---|---|
| Yes | Yes | Yes | Discount applied |
| Yes | Yes | No | Minimum cart error |
| Yes | No | Yes | Invalid coupon error |
| No | Yes | Yes | Login required |

## State Transition Testing

Useful when behavior depends on previous state.

Example order states:

```mermaid
stateDiagram-v2
  New --> Paid
  Paid --> Packed
  Packed --> Shipped
  Shipped --> Delivered
  Paid --> Cancelled
  Shipped --> ReturnRequested
```

Test valid and invalid transitions.

## Use Case Testing

Design tests around actor goals.

Example banking use case: User transfers money to saved beneficiary.

Main flow:
1. Login
2. Select beneficiary
3. Enter amount
4. Confirm OTP
5. View receipt

Alternate flows:
- Invalid OTP
- Insufficient balance
- Beneficiary inactive

## Pairwise Testing

Reduces combinations while covering pairs.

Example:
- Browser: Chrome, Firefox, Safari
- OS: Windows, macOS, iOS
- User: Guest, Registered
- Network: Wi-Fi, 4G

Full combinations: 36. Pairwise can reduce significantly while maintaining strong coverage.

---

# 4. Requirement Analysis

## BRD

Business Requirements Document explains business goals and high-level needs.

QA checks:
- Is the business goal measurable?
- Are users identified?
- Are compliance needs listed?
- Are non-functional needs included?

## FRD

Functional Requirements Document details system behavior.

QA checks:
- Inputs/outputs
- Validations
- Error handling
- Roles/permissions
- Integrations
- Audit/logging

## User Stories

Format:
As a [user], I want [capability], so that [benefit].

Good story:
As a registered shopper, I want to save multiple addresses, so that I can quickly checkout.

Weak story:
Address feature should work.

## Acceptance Criteria

Good acceptance criteria are testable.

Example:
- Given a logged-in user has saved addresses, when they open checkout, then the default address is preselected.
- Given no address exists, when checkout opens, then the user is prompted to add an address.

## Traceability Matrix

Maps requirements to test cases and defects.

| Requirement | Test Cases | Automation | Defects | Status |
|---|---|---|---|---|
| REQ-CHECKOUT-01 | TC-001, TC-002 | AUTO-CHK-01 | BUG-122 | At risk |

Best practice:
Use RTM for regulated domains, complex releases, and audit-heavy projects.

---

# 5. Test Planning

## Test Strategy

High-level approach across product/project.

Includes:
- Scope
- Test levels
- Test types
- Automation approach
- Environments
- Tools
- Risk approach
- Metrics
- Entry/exit criteria

## Test Plan

Project/release-specific execution plan.

Includes:
- Features to test/not test
- Schedule
- Resources
- Test data
- Dependencies
- Risks
- Deliverables
- Sign-off criteria

## Risk Assessment

Risk = probability x impact.

Risk table:

| Risk | Probability | Impact | Mitigation |
|---|---:|---:|---|
| Payment gateway unstable | High | High | Mock gateway, early integration test |
| Test data unavailable | Medium | High | Create seeded data scripts |
| Browser matrix too large | High | Medium | Risk-based compatibility coverage |

## Test Estimation

Techniques:
- Work breakdown structure
- Three-point estimation: optimistic, most likely, pessimistic
- Historical data
- Story points
- Test case count with complexity

Formula:
Estimate = (O + 4M + P) / 6

---

# 6. Test Case Design

## Effective Test Case Template

| Field | Description |
|---|---|
| Test Case ID | Unique ID |
| Title | Short behavior |
| Requirement | Linked story/requirement |
| Preconditions | Setup needed |
| Test Data | Inputs/accounts |
| Steps | Numbered actions |
| Expected Result | Clear observable outcome |
| Priority | P0/P1/P2 |
| Type | Functional/API/Regression/etc. |
| Automation Candidate | Yes/No |

## Positive Test Cases

Verify expected valid behavior.

Example: Valid user logs in with correct email/password.

## Negative Test Cases

Verify invalid behavior is handled safely.

Example: Locked user cannot log in and receives a safe error message.

## Edge Cases

Examples:
- Maximum characters
- Empty input
- Special characters
- Time zone boundaries
- Concurrent sessions
- Duplicate submission
- Expired token

## Exploratory Testing

Session-based approach:
- Charter
- Time box
- Test notes
- Risks explored
- Bugs found

Example charter:
Explore checkout coupon behavior for invalid, expired, reused, minimum-cart, and concurrent usage cases for 60 minutes.

## Test Data Creation

Good test data covers:
- Valid data
- Invalid data
- Boundary data
- Role-based data
- Historical data
- Large data
- Privacy-safe masked data

Common mistake: Testing only with one happy-path account.

---

# 7. Bug Reporting

## Defect Logging Template

Title: Coupon discount is applied twice when user refreshes checkout page  
Environment: Staging, Chrome, build 2.8.1  
Severity: High  
Priority: P1  
Steps:
1. Login as registered user.
2. Add product worth 150.
3. Apply coupon SAVE10.
4. Refresh checkout page.
Actual: Discount is applied twice.  
Expected: Coupon should be applied only once.  
Evidence: Screenshot, HAR, console log.  
Impact: Revenue loss and incorrect invoice total.

## Defect Prioritization

Consider:
- Business impact
- Customer impact
- Frequency
- Workaround
- Release timing
- Legal/compliance impact

## Root Cause Analysis

Techniques:
- 5 Whys
- Fishbone diagram
- Defect clustering
- Escape analysis

5 Whys example:
Why was duplicate discount applied? Refresh resubmitted coupon call.  
Why? API was not idempotent.  
Why? No idempotency key in checkout design.  
Why? Requirement missed duplicate submission.  
Why? No negative scenario review.  
Action: Add idempotency, tests, review checklist.

## Best Practices

- Write reproducible steps.
- Attach evidence.
- Avoid blaming developers.
- Include business impact.
- Confirm environment/build.
- Separate multiple bugs.

Common mistakes:
- Vague title: "Checkout not working."
- Missing expected result.
- No evidence.
- Logging duplicate bugs without search.

---

# 8. Agile Testing

## Scrum Events and QA Role

Sprint planning:
- Clarify acceptance criteria.
- Identify test scope and risks.
- Estimate testing effort.

Daily standup:
- Share progress/blockers.
- Highlight environment/build/test data issues.

Sprint review:
- Validate business workflows.
- Present quality status.

Retrospective:
- Discuss escaped defects.
- Improve test data, automation, review process.

QA role in Agile:
- Shift-left quality.
- Pair with developers.
- Review stories.
- Automate regression.
- Support PO/UAT.
- Track quality metrics.

Definition of Done example:
- Code reviewed.
- Unit tests passed.
- Acceptance criteria met.
- API contract updated.
- QA executed risk-based tests.
- Regression impact assessed.
- No open P0/P1 defects.

---

# 9. Jira Complete Guide

## Issue Types

Story: User/business value.  
Task: Work item.  
Bug: Defect.  
Epic: Large feature.  
Sub-task: Smaller linked work.

## Creating Bugs

Fields:
- Summary
- Description
- Environment
- Steps
- Expected/actual
- Severity/priority
- Component
- Fix version
- Attachments

## Creating Stories

Include:
- User story
- Acceptance criteria
- UX/API links
- Dependencies
- Test notes

## Creating Tasks

Examples:
- Prepare test data.
- Create Postman collection.
- Add automation for checkout smoke.

## Test Cycles

If using Xray/Zephyr:
- Create test cases.
- Group into cycle.
- Assign testers.
- Execute pass/fail/blocked.
- Link defects.
- Generate report.

## Dashboards and Reports

Useful widgets:
- Open defects by severity
- Sprint burndown
- Test execution status
- Defect aging
- Reopened defects
- Automation pass rate

---

# 10. API Testing

## REST APIs

Resource-based HTTP APIs.

Example:
- GET /users/123
- POST /orders
- PUT /profile
- DELETE /cart/items/5

## SOAP APIs

XML-based protocol often used in enterprise/legacy systems.

Validate:
- XML structure
- WSDL contract
- SOAP faults
- namespaces

## HTTP Methods

GET: read  
POST: create/action  
PUT: full update  
PATCH: partial update  
DELETE: remove  
HEAD: headers only  
OPTIONS: supported operations

## Status Codes

200 OK  
201 Created  
204 No Content  
400 Bad Request  
401 Unauthorized  
403 Forbidden  
404 Not Found  
409 Conflict  
422 Validation error  
429 Too Many Requests  
500 Server error

## Authentication vs Authorization

Authentication: Who are you?  
Authorization: What can you access?

Example:
Logged-in user is authenticated. Only admin can access salary export, which is authorization.

## Postman

Use for:
- Collections
- Environment variables
- Pre-request scripts
- Tests
- Mock servers
- Documentation

Postman test example:

```js
pm.test("status is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("order id exists", function () {
  const json = pm.response.json();
  pm.expect(json.orderId).to.exist;
});
```

## Newman

Run Postman collections in CI:

```bash
newman run collection.json -e staging.json --reporters cli,junit
```

## API Automation

Pytest example:

```python
import requests

def test_create_order(api_base, auth_token):
    payload = {"sku": "SKU-1", "quantity": 2}
    response = requests.post(
        f"{api_base}/orders",
        json=payload,
        headers={"Authorization": f"Bearer {auth_token}"}
    )
    assert response.status_code == 201
    assert response.json()["status"] == "CREATED"
```

API test checklist:
- Schema
- Required fields
- Optional fields
- Auth
- Role access
- Invalid inputs
- Pagination
- Sorting/filtering
- Rate limits
- Idempotency
- Error contract

---

# 11. Database Testing

## SQL Basics

```sql
SELECT id, email, status
FROM users
WHERE status = 'ACTIVE'
ORDER BY created_at DESC;
```

## Joins

```sql
SELECT o.id, u.email, o.total
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'PAID';
```

## Left Join

Find users without orders:

```sql
SELECT u.id, u.email
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;
```

## Subqueries

```sql
SELECT *
FROM products
WHERE price > (
  SELECT AVG(price) FROM products
);
```

## Stored Procedures

Test:
- Input validation
- Output values
- Transactions
- Error handling
- Permissions

## Data Validation

Examples:
- Order total = sum(item price x quantity) - discounts + tax.
- Deleted user is soft-deleted, not removed.
- Audit record exists after salary update.

## Query Optimization

QA should know:
- Index basics
- Explain plans
- Avoid full table scans in critical reports
- Validate pagination for large data

---

# 12. Web Application Testing

Focus areas:
- Browser compatibility
- Responsive layout
- Cookies
- Sessions
- Authentication
- Authorization
- Forms
- File upload/download
- Caching
- SEO basics
- Error handling

Cookie tests:
- Secure flag for HTTPS
- HttpOnly for session cookies
- SameSite policy
- Expiry

Session tests:
- Logout invalidates token.
- Session expires after inactivity.
- User cannot reuse old token.
- Multiple tabs behave correctly.

Authorization tests:
- User cannot access another user's resource by changing ID.
- Admin screens reject normal users.
- Direct URL access is protected.

---

# 13. Mobile Application Testing

## Android Testing

Focus:
- Device fragmentation
- Back button
- Permissions
- APK/AAB installation
- Battery optimization
- Push notifications

## iOS Testing

Focus:
- App Store rules
- iOS permissions
- Keychain/session behavior
- Background/foreground handling
- Safari/webview behavior

## Device Testing

Use:
- Real devices for camera, GPS, biometrics, network, battery.
- Emulators/simulators for broad coverage.
- Cloud devices for matrix testing.

## Network Testing

Scenarios:
- Offline
- Slow 3G
- Wi-Fi to mobile switch
- Request timeout
- Duplicate request on retry

---

# 14. Automation Testing

## Selenium

Good for:
- Cross-browser web automation
- Large legacy ecosystems
- Java/TestNG frameworks

Java TestNG POM example:

```java
public class LoginPage {
  WebDriver driver;
  By email = By.id("email");
  By password = By.id("password");
  By submit = By.cssSelector("button[type='submit']");

  public LoginPage(WebDriver driver) {
    this.driver = driver;
  }

  public void login(String user, String pass) {
    driver.findElement(email).sendKeys(user);
    driver.findElement(password).sendKeys(pass);
    driver.findElement(submit).click();
  }
}
```

## Playwright

Good for:
- Modern web apps
- Auto-waiting
- Trace viewer
- Multi-browser support
- API + UI workflows

TypeScript example:

```ts
import { test, expect } from "@playwright/test";

test("user can checkout", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("buyer@example.com");
  await page.getByLabel("Password").fill("Password123!");
  await page.getByRole("button", { name: "Login" }).click();
  await page.getByRole("link", { name: "Products" }).click();
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await page.getByRole("link", { name: "Checkout" }).click();
  await expect(page.getByText("Order Summary")).toBeVisible();
});
```

Best practices:
- Prefer user-facing locators.
- Keep tests isolated.
- Avoid hard waits.
- Use trace/screenshots/videos for debugging.
- Test behavior, not implementation details.

## Cypress

Good for:
- Frontend component/e2e testing
- Fast local debugging
- JavaScript teams

## Pytest

Good for:
- API testing
- Data validation
- Backend automation
- Flexible fixtures

## Page Object Model

Encapsulates page interactions.

Use when:
- UI has repeated interactions.
- Tests are becoming hard to maintain.

Avoid over-abstraction. A bad POM hides intent and becomes harder than the test.

## Data Driven Framework

Same test logic with different data.

Example:
- Valid login
- Invalid password
- Locked user
- Expired user

## Hybrid Framework

Combines POM, data-driven, utilities, reporting, CI, environment config.

## Keyword Driven Framework

Tests use keywords like:
- OPEN_BROWSER
- LOGIN
- ADD_TO_CART
- VERIFY_ORDER

Useful for non-programmer test authoring, but can become hard to debug.

---

# 15. Performance Testing

## JMeter

Used for load testing HTTP APIs/web services.

Plan:
- Thread group
- HTTP requests
- Timers
- Assertions
- Listeners
- CSV data

## LoadRunner

Enterprise performance testing suite for complex protocols and large organizations.

## Metrics

- Average response time
- Median
- p90/p95/p99
- Throughput
- Error rate
- Concurrent users
- CPU
- Memory
- DB connections
- Queue length

## Bottleneck Analysis

Symptoms and causes:
- High API latency, low CPU: DB lock or external dependency.
- High CPU: inefficient code, serialization, encryption overhead.
- High memory: leaks, caching issue.
- High DB time: missing index, slow query.

Exercise:
Create a JMeter test for login + product search + add to cart with 100 users over 10 minutes.

---

# 16. Security Testing

## OWASP Top 10 Practical Checks

Broken access control:
- Change URL IDs.
- Try admin endpoint as normal user.

Cryptographic failures:
- Check sensitive data in logs/local storage.
- Verify HTTPS and secure cookies.

Injection:
- Try SQL/meta characters in inputs.
- Validate parameterized queries.

Insecure design:
- Review abuse cases, not only happy paths.

Security misconfiguration:
- Check debug pages, default credentials, exposed headers.

Vulnerable components:
- Run dependency scanning.

Authentication failures:
- Brute force controls, MFA, password policy, reset token expiry.

Integrity failures:
- Validate CI/CD and package trust.

Logging/monitoring failures:
- Ensure security events are logged and alertable.

SSRF:
- URL fetch features must block internal addresses.

## Penetration Testing Basics

QA should know basics but must respect authorization boundaries.

Tools:
- OWASP ZAP
- Burp Suite Community
- Dependency scanners
- Secret scanners

Never test production security without explicit approval.

---

# 17. CI/CD for QA

## Git

Must know:
- clone
- branch
- commit
- pull
- push
- merge
- rebase basics
- pull request flow

## GitHub/GitLab

QA uses:
- PR reviews
- CI status
- artifacts
- test reports
- release notes

## Jenkins

Pipeline stages:
- Checkout
- Install dependencies
- Unit tests
- API tests
- UI smoke
- Publish reports
- Notify Slack/Teams

## GitHub Actions Example

```yaml
name: qa-smoke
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
      - run: npx playwright test --grep @smoke
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report
```

## Azure DevOps

Useful for:
- Boards
- Repos
- Pipelines
- Test Plans
- Release management

---

# 18. Cloud Testing

## AWS/Azure/GCP

QA should understand:
- Environments
- Logs
- Metrics
- Object storage
- Secrets
- IAM basics
- Deployment pipelines
- Feature flags

## BrowserStack/Sauce Labs

Use for:
- Real device/browser coverage
- Cross-browser regression
- Mobile app testing
- Screenshots/videos/logs

Best practice:
Run smoke on every PR locally/cloud-light. Run full browser matrix nightly or before release.

---

# 19. AI in Testing

## AI Test Automation

Use AI for:
- Test idea generation
- Test data generation
- API schema tests
- Code review support
- Bug report drafting
- Log summarization

Do not blindly trust AI-generated tests. Review for correctness, privacy, and maintainability.

## Self-Healing Tests

Self-healing tools adjust locators when UI changes.

Risks:
- Can hide real UI changes.
- May produce false confidence.

Best practice:
Use stable locators and self-healing as support, not replacement for good design.

## Test Generation Using AI

Prompt example:
"Given this user story and acceptance criteria, generate positive, negative, boundary, accessibility, API, and security test cases."

## AI-Based Bug Prediction

Signals:
- Code churn
- Historical defects
- Complexity
- Ownership changes
- Low test coverage

## Generative AI for QA

Portfolio use:
- Generate test ideas.
- Explain logs.
- Draft automation.
- Create synthetic data.
- Summarize test reports.

Common mistake:
Pasting secrets, customer data, or private code into AI tools without approval.

---

# 20. Real-Time Projects

## Project 1: E-Commerce Website

Core scenarios:
- Register/login/logout.
- Search and filter products.
- Add/remove cart items.
- Apply coupon.
- Checkout with address/payment.
- Order history.
- Refund/cancel.

Sample test cases:

| ID | Scenario | Steps | Expected |
|---|---|---|---|
| EC-001 | Add product to cart | Search product, click Add | Cart count increments |
| EC-002 | Apply valid coupon | Add item > minimum, apply coupon | Discount applied once |
| EC-003 | Expired coupon | Apply expired coupon | Error shown, total unchanged |
| EC-004 | Payment failure | Use failed card | Order not placed, payment failure shown |
| EC-005 | Authorization | Open another user's order URL | Access denied |

Bug report:
Title: Cart total does not update after removing discounted item  
Severity: High  
Priority: P1  
Impact: User can see incorrect payable amount.

API tests:
- POST /cart/items
- POST /coupons/apply
- POST /orders
- GET /orders/{id}

SQL validation:

```sql
SELECT o.id, o.total, SUM(oi.price * oi.quantity) AS item_total
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.id = 1001
GROUP BY o.id, o.total;
```

Automation idea:
Automate login, search, add to cart, checkout smoke.

Interview question:
Q: How do you test checkout?  
A: Cover cart calculations, coupon rules, address, payment success/failure, inventory, order creation, invoice, email, authorization, performance, security, and rollback behavior.

## Project 2: Banking Application

Scenarios:
- Login with MFA.
- Balance inquiry.
- Fund transfer.
- Beneficiary management.
- Statement download.
- Session timeout.
- Audit logs.

Critical tests:
- Insufficient balance.
- Daily transfer limit.
- Wrong OTP.
- Duplicate submit.
- Unauthorized account access.
- Transaction rollback on failure.

Security checks:
- No sensitive data in URL/logs.
- Strong session timeout.
- Access control for account IDs.
- Audit trail for transfers.

SQL validation:

```sql
SELECT debit_account, credit_account, amount, status
FROM transactions
WHERE transaction_ref = 'TXN123';
```

## Project 3: Healthcare Application

Scenarios:
- Patient registration.
- Appointment booking.
- Doctor notes.
- Prescription.
- Lab report upload.
- Role access.

Compliance-style checks:
- PHI privacy.
- Audit logs.
- Role-based access.
- Data retention.

Bug example:
Nurse can view billing details without permission.

## Project 4: Food Delivery App

Scenarios:
- Restaurant search.
- Menu availability.
- Cart.
- Promo code.
- Delivery address.
- Live tracking.
- Refund.

Mobile checks:
- GPS permission denied.
- Network switch during payment.
- Push notification.
- Background/foreground tracking.

## Project 5: Social Media Platform

Scenarios:
- Signup/login.
- Create post.
- Like/comment/share.
- Follow/unfollow.
- Privacy settings.
- Report/block user.

Security/privacy tests:
- Private posts are hidden.
- Blocked user cannot message.
- File upload validates type/size.

## Project 6: HRMS System

Scenarios:
- Employee onboarding.
- Attendance.
- Leave request.
- Payroll.
- Performance review.
- Role permissions.

SQL validation:

```sql
SELECT employee_id, leave_balance
FROM leave_balances
WHERE employee_id = 501;
```

Bug example:
Approved leave does not reduce leave balance.

---

# 21. Career Roadmap

## Fresher QA Engineer

Skills:
- SDLC/STLC
- Test cases
- Bug reports
- Basic SQL
- Basic API/Postman
- Jira

Deliverables:
- Manual test cases
- Bug reports
- Test execution status

## Junior QA Engineer

Add:
- Test design techniques
- Regression planning
- API basics
- Database joins
- Agile participation

## QA Engineer

Add:
- Automation basics
- CI awareness
- Risk-based testing
- Cross-browser/mobile testing
- Test data strategy

## Senior QA Engineer

Add:
- Framework design
- Mentoring
- Test strategy
- Metrics
- RCA
- Performance/security basics
- Release sign-off

## QA Lead

Add:
- Team planning
- Estimation
- Stakeholder communication
- Quality dashboards
- Process improvement

## QA Manager

Add:
- Hiring
- Budget/tools
- Vendor management
- Organization-level quality KPIs
- Delivery governance

## QA Architect

Add:
- Automation architecture
- CI/CD quality gates
- Cloud test infrastructure
- Service virtualization
- Test data platforms
- AI testing strategy
- Enterprise quality standards

---

# 22. Interview Preparation

## 100 Beginner Questions

1. What is software testing? A: Evaluating software to find defects, reduce risk, and verify/validate quality.
2. Why is testing needed? A: To protect users, business, compliance, and release confidence.
3. What is SDLC? A: Process for planning, building, testing, releasing, maintaining software.
4. What is STLC? A: Testing phases from requirement analysis to closure.
5. QA vs QC? A: QA prevents defects through process; QC detects defects in product.
6. Verification vs validation? A: Building right vs building right product.
7. Severity vs priority? A: Impact vs urgency.
8. What is a test case? A: Steps and expected results to validate behavior.
9. What is a test scenario? A: High-level condition/workflow to test.
10. What is a defect? A: Deviation from expected behavior.
11. What is smoke testing? A: Quick build stability check.
12. What is sanity testing? A: Narrow check after a small change.
13. What is regression testing? A: Ensuring existing features still work.
14. What is retesting? A: Verifying a specific fix.
15. What is functional testing? A: Testing what system does.
16. What is non-functional testing? A: Testing quality attributes.
17. What is integration testing? A: Testing module/service interactions.
18. What is system testing? A: Testing complete integrated system.
19. What is UAT? A: User/business acceptance validation.
20. What is test data? A: Inputs/accounts/records used for testing.
21. What is a test plan? A: Scope, approach, schedule, resources, risks.
22. What is test strategy? A: High-level organization/project test approach.
23. What is RTM? A: Mapping requirements to tests and defects.
24. What is bug life cycle? A: New to triage, assign, fix, retest, close/reopen.
25. What is a blocker bug? A: Bug preventing further testing/use.
26. What is positive testing? A: Valid input expected success.
27. What is negative testing? A: Invalid input expected safe failure.
28. What is boundary testing? A: Testing edges of valid ranges.
29. What is equivalence partitioning? A: Grouping similar inputs.
30. What is exploratory testing? A: Simultaneous learning, design, execution.
31. What is compatibility testing? A: Testing browsers/devices/OS.
32. What is accessibility testing? A: Testing usability for people with disabilities.
33. What is API testing? A: Testing service endpoints directly.
34. What is database testing? A: Validating data correctness and integrity.
35. What is performance testing? A: Measuring speed/stability/scalability.
36. What is load testing? A: Expected user load.
37. What is stress testing? A: Beyond expected capacity.
38. What is security testing? A: Finding vulnerabilities.
39. What is authentication? A: Verifying identity.
40. What is authorization? A: Verifying access rights.
41. What is HTTP 200? A: OK.
42. What is HTTP 201? A: Created.
43. What is HTTP 400? A: Bad request.
44. What is HTTP 401? A: Not authenticated.
45. What is HTTP 403? A: Not authorized.
46. What is HTTP 404? A: Resource not found.
47. What is HTTP 500? A: Server error.
48. What is GET? A: Retrieve resource.
49. What is POST? A: Create/action.
50. What is PUT? A: Full update.
51. What is PATCH? A: Partial update.
52. What is DELETE? A: Remove resource.
53. What is Jira? A: Work/defect/project tracking tool.
54. What is Agile? A: Iterative delivery approach.
55. What is Scrum? A: Agile framework with roles/events/artifacts.
56. What is sprint planning? A: Decide sprint scope and plan.
57. What is daily standup? A: Short sync on progress/blockers.
58. What is sprint review? A: Demo completed work.
59. What is retrospective? A: Improve team process.
60. What is acceptance criteria? A: Conditions for story acceptance.
61. What is Definition of Done? A: Shared completion checklist.
62. What is a build? A: Deployable software version.
63. What is environment? A: Setup where app runs.
64. What is production? A: Live user environment.
65. What is staging? A: Production-like test environment.
66. What is test execution? A: Running tests and recording results.
67. What is a test suite? A: Group of test cases.
68. What is test cycle? A: Planned execution round.
69. What is defect leakage? A: Bugs escaping to later phase/production.
70. What is defect density? A: Defects per size/module.
71. What is RCA? A: Root cause analysis.
72. What is test closure? A: Final report and sign-off.
73. What is entry criteria? A: Conditions to start testing.
74. What is exit criteria? A: Conditions to stop/sign off.
75. What is risk-based testing? A: Prioritizing high-risk areas.
76. What is black-box testing? A: Testing without code knowledge.
77. What is white-box testing? A: Testing with code knowledge.
78. What is grey-box testing? A: Partial internal knowledge.
79. What is a use case? A: Actor goal and interaction.
80. What is decision table testing? A: Testing rule combinations.
81. What is state transition? A: Testing behavior across states.
82. What is pairwise testing? A: Covering pairs of input combinations.
83. What is test coverage? A: Degree requirements/code/risk are tested.
84. What is automation testing? A: Tools/scripts run repeatable tests.
85. What is Selenium? A: Browser automation tool.
86. What is Playwright? A: Modern browser automation framework.
87. What is Cypress? A: JS web testing framework.
88. What is Postman? A: API development/testing tool.
89. What is SQL? A: Language for relational databases.
90. What is join? A: Combining rows from tables.
91. What is primary key? A: Unique row identifier.
92. What is foreign key? A: Relationship to another table.
93. What is null? A: Missing/unknown value.
94. What is cookie? A: Browser-stored small data.
95. What is session? A: Server/client login state.
96. What is cache? A: Stored data for faster access.
97. What is log? A: Runtime event record.
98. What is rollback? A: Revert transaction/change.
99. What is hotfix? A: Urgent production fix.
100. Why should we hire you as QA? A: I combine analytical thinking, clear communication, business risk awareness, and practical testing skills.

## 100 Intermediate Questions

1. How do you test login? A: Valid/invalid credentials, lockout, MFA, session, security, accessibility, audit.
2. How do you test checkout? A: Cart, coupon, address, payment, inventory, order, rollback, invoice.
3. How do you decide automation candidates? A: Business value, frequency, stability, risk, maintenance cost.
4. What should not be automated? A: Volatile UI, unclear expected result, one-time checks.
5. How do you write good bug reports? A: Repro steps, expected/actual, evidence, impact, environment.
6. How do you handle non-reproducible bugs? A: Collect logs, videos, data, frequency, environment; monitor.
7. How do you estimate testing? A: Scope, complexity, risks, data, environment, history, three-point estimate.
8. How do you test API auth? A: Missing/expired/invalid tokens, roles, scopes, access boundaries.
9. How do you validate API schema? A: JSON schema assertions and contract tests.
10. How do you test pagination? A: first/last page, size limits, sorting, filters, empty results.
11. How do you test file upload? A: type, size, virus, duplicate, filename, permissions, storage.
12. How do you test search? A: exact, partial, typo, filters, sort, no result, performance.
13. How do you test reports? A: filters, totals, permissions, export, data accuracy.
14. How do you test notifications? A: trigger, content, recipient, duplicate, opt-out.
15. How do you test payment failure? A: declined, timeout, duplicate, rollback, retry, receipt.
16. How do you test concurrency? A: simultaneous edits/orders/payments and locking.
17. What is idempotency? A: Repeated request has same effect; critical for payments/orders.
18. What is contract testing? A: Verifying service agreement between consumer and provider.
19. How do you test microservices? A: contract, integration, mocks, observability, E2E critical flows.
20. How do you test feature flags? A: on/off, roles, rollout, rollback, stale flags.
21. How do you manage flaky tests? A: Isolate cause, remove waits, stabilize data/env, quarantine temporarily.
22. How do you review requirements? A: Ambiguity, completeness, testability, edge cases, NFRs.
23. What is shift-left testing? A: Testing earlier via reviews, unit/API/contracts/static checks.
24. What is shift-right testing? A: Testing/observing in production via monitoring and experiments.
25. How do you choose regression scope? A: Change impact, risk, history, dependencies, critical paths.
26. How do you test database migration? A: backup, schema, data, constraints, rollback, performance.
27. How do you test mobile offline mode? A: no network, queued actions, sync conflicts, recovery.
28. How do you test accessibility? A: keyboard, labels, contrast, focus, screen reader, WCAG.
29. How do you test browser compatibility? A: Risk matrix, cloud devices, CSS/JS behavior.
30. How do you test analytics events? A: event trigger, payload, consent, deduplication.
31. What is test pyramid? A: Many unit/API tests, fewer UI E2E tests.
32. What is testing trophy? A: Emphasizes integration tests plus static/unit/E2E balance.
33. What is BDD? A: Behavior-driven examples using Given/When/Then.
34. What is TDD? A: Write failing test, implement, refactor.
35. What is ATDD? A: Acceptance tests guide development.
36. What is CI? A: Frequent integration and automated validation.
37. What is CD? A: Automated delivery/deployment pipeline.
38. How do you add QA to CI? A: Smoke, API, lint, unit, selected E2E, reports.
39. What metrics do you report? A: pass rate, defect severity, leakage, automation, coverage, risks.
40. What is defect aging? A: Time defects remain unresolved.
41. What is escaped defect? A: Defect found after release.
42. How do you reduce escaped defects? A: RCA, risk tests, reviews, automation, monitoring.
43. How do you test role permissions? A: matrix of roles/actions/resources/direct URLs.
44. How do you test session timeout? A: inactivity, absolute timeout, refresh, old token reuse.
45. How do you test password reset? A: valid/invalid email, token expiry, reuse, strength.
46. What is SQL injection? A: Malicious input changing SQL behavior.
47. What is XSS? A: Script injection into page.
48. What is CSRF? A: Unwanted action using authenticated session.
49. What is SSRF? A: Server fetches attacker-controlled internal URL.
50. What is secure cookie? A: Sent only over HTTPS.
51. What is HttpOnly? A: Cookie inaccessible to JavaScript.
52. How do you test logs? A: Required events present, no secrets, correlation IDs.
53. What is HAR file? A: Browser network request/response record.
54. What is test data masking? A: Replace sensitive data with safe values.
55. How do you test localization? A: translations, date/currency, layout, RTL.
56. How do you test time zones? A: boundaries, DST, server/client differences.
57. How do you test email? A: content, recipient, link, deliverability, templates.
58. How do you test SMS OTP? A: expiry, retry, wrong OTP, rate limit.
59. How do you test audit trail? A: action, actor, timestamp, old/new values.
60. How do you test data privacy? A: access, retention, consent, export/delete.
61. What is load testing goal? A: Validate expected traffic performance.
62. What is stress testing goal? A: Find breaking point.
63. What is soak testing? A: Long-duration stability test.
64. What is spike testing? A: Sudden load increase.
65. What is p95 latency? A: 95 percent requests faster than this value.
66. How do you find bottlenecks? A: Correlate app, DB, infra, logs, traces.
67. What is mock? A: Simulated dependency.
68. What is stub? A: Simple fixed-response dependency.
69. What is service virtualization? A: Simulated dependent service behavior.
70. How do you test third-party integration? A: sandbox, contracts, failure modes, retries.
71. How do you test retry logic? A: timeout, transient failure, backoff, duplicates.
72. What is POM? A: Page Object Model.
73. What is data-driven testing? A: Same logic with multiple data sets.
74. What is hybrid framework? A: Combined patterns/tools/reporting.
75. What is keyword framework? A: Tests expressed as action keywords.
76. How do you organize automation? A: layers, fixtures, pages, tests, data, config, reports.
77. How do you handle secrets in CI? A: Secret manager/env vars, never commit.
78. What is Docker use in QA? A: Consistent environments and test dependencies.
79. How do you test APIs in CI? A: Run collection/tests with env config and publish reports.
80. How do you test GraphQL? A: queries, mutations, schema, auth, depth/complexity.
81. How do you test WebSockets? A: connect, messages, auth, reconnect, order.
82. How do you test caching? A: freshness, invalidation, headers, stale data.
83. How do you test rate limits? A: threshold, reset, headers, user/IP scope.
84. How do you test duplicate submission? A: double click, refresh, retry same request.
85. What is blue-green deployment? A: Switch traffic between two environments.
86. What is canary release? A: Gradual release to small users.
87. What is rollback testing? A: Validate safe revert to previous version.
88. How do you test monitoring? A: Alerts trigger, dashboards show errors/latency.
89. How do you test AI feature? A: deterministic checks, safety, bias, hallucination, fallback.
90. How do you test chatbot? A: intents, fallback, safety, PII, escalation.
91. How do you test recommendation system? A: relevance, diversity, cold start, privacy.
92. How do you test data pipeline? A: source-target count, transformations, duplicates, late data.
93. How do you test ETL? A: extract, transform, load, reconciliation.
94. What is flaky environment? A: Environment instability causing unreliable results.
95. How do you communicate risk? A: Facts, impact, options, recommendation.
96. What is release sign-off? A: Quality status decision with known risks.
97. What is test closure report? A: Summary of scope, results, defects, risks, lessons.
98. How do you mentor junior QA? A: Pairing, review, checklists, feedback, examples.
99. How do you improve process? A: Metrics, RCA, retrospectives, automation, standards.
100. What makes a good QA engineer? A: Curiosity, risk thinking, technical skill, communication.

## 100 Advanced Questions

1. Design an automation framework. A: Use layered architecture: tests, pages/apis, fixtures, data, config, reporting, CI, tagging.
2. How do you build quality gates? A: Define pass thresholds for unit/API/UI/security/performance and block risky releases.
3. How do you test microservice resilience? A: timeouts, retries, circuit breakers, dependency failure, chaos tests.
4. How do you test event-driven systems? A: validate publish/consume, ordering, duplication, dead-letter queues.
5. How do you test Kafka consumers? A: schema, offsets, retries, idempotency, poison messages.
6. How do you test distributed transactions? A: saga steps, compensation, partial failure.
7. How do you design test data platform? A: seed, mask, reset, synthetic data, ownership, APIs.
8. How do you reduce UI automation cost? A: move checks to API/unit, stable locators, risk tags.
9. How do you handle multi-tenant testing? A: tenant isolation, permissions, data partitioning, billing.
10. How do you test authorization at scale? A: permission matrix, generated tests, API enforcement.
11. How do you test zero-downtime deployment? A: backward compatibility, migrations, health checks, traffic switch.
12. How do you test backward compatibility APIs? A: consumer contracts, versioning, schema compatibility.
13. How do you test observability? A: logs, metrics, traces, correlation IDs, alert quality.
14. How do you test cloud IAM? A: least privilege, denied access, role boundaries.
15. How do you test serverless apps? A: triggers, cold starts, retries, permissions, observability.
16. How do you test data consistency? A: reconciliation, eventual consistency windows, idempotency.
17. How do you measure automation ROI? A: saved execution time, defect detection, maintenance cost, confidence.
18. How do you handle 10,000 test cases? A: risk tags, ownership, pruning, automation, analytics.
19. How do you improve flaky suite? A: classify, fix root cause, quarantine, track flake rate.
20. How do you select tools? A: tech stack fit, skills, cost, ecosystem, CI, reporting, maintainability.
21. How do you test regulatory systems? A: traceability, audit evidence, approvals, validation, data integrity.
22. How do you create enterprise test strategy? A: define quality model, risks, tools, environments, metrics, governance.
23. How do you test AI/ML model outputs? A: golden datasets, statistical checks, bias, drift, explainability, safety.
24. How do you test LLM app? A: prompt injection, PII leakage, unsafe output, hallucination, tool misuse.
25. How do you test self-healing automation? A: verify healing decisions and prevent false pass.
26. How do you test accessibility programmatically? A: axe scans plus manual keyboard/screen reader.
27. How do you test performance in CI? A: lightweight budgets on PR, full load in scheduled runs.
28. How do you define performance SLO? A: user/business-based latency and availability targets.
29. How do you test database sharding? A: routing, tenant isolation, cross-shard queries, failover.
30. How do you test cache invalidation? A: update/delete scenarios, TTL, stale reads, race conditions.
31. How do you test CDN behavior? A: cache headers, purge, geo, compression, fallback.
32. How do you test payment systems deeply? A: auth/capture/refund/chargeback/idempotency/reconciliation.
33. How do you test reconciliation? A: compare internal ledger with external provider records.
34. How do you test audit compliance? A: actor/action/time/source/old-new values immutable.
35. How do you test encryption? A: data encrypted in transit/at rest, key rotation, no plaintext secrets.
36. How do you run threat modeling as QA? A: identify assets, actors, abuse cases, controls, tests.
37. How do you lead RCA? A: timeline, facts, contributing causes, actions, owners, verification.
38. How do you test disaster recovery? A: backup restore, RTO/RPO, failover, data integrity.
39. How do you test high availability? A: node failure, zone failure, dependency failure.
40. How do you test queue backlog? A: producer burst, consumer delay, recovery, alerts.
41. How do you test observability gaps? A: inject failures and verify signals.
42. How do you manage test environments? A: ownership, versioning, data, monitoring, reset strategy.
43. How do you test configuration changes? A: config matrix, validation, rollback, audit.
44. How do you test feature rollout? A: targeting, percentage, kill switch, metrics.
45. How do you test AB experiments? A: assignment, metrics, tracking, no cross-contamination.
46. How do you test data warehouse reports? A: source-to-target, aggregates, duplicates, latency.
47. How do you handle test debt? A: inventory, prioritize, delete obsolete tests, refactor high-value areas.
48. How do you build QA dashboard? A: pass rate, trend, defects, risk, environments, release readiness.
49. How do you manage vendor testing? A: contracts, SLAs, test evidence, integration ownership.
50. How do you assess team maturity? A: process, automation, CI, defects, metrics, culture.
51. How do you create hiring bar? A: skills matrix by level, practical exercises, scenario interview.
52. How do you test SaaS billing? A: plans, proration, taxes, invoices, retries, dunning.
53. How do you test subscription cancellation? A: access, billing, refunds, retention, reactivation.
54. How do you test localization at scale? A: pseudo-localization, automation screenshots, linguistic QA.
55. How do you test privacy delete request? A: deletion/anonymization across services and backups policy.
56. How do you test consent management? A: opt-in/out, tracking blocked, audit record.
57. How do you test mobile release? A: devices, OS versions, store build, permissions, crash analytics.
58. How do you test app upgrade? A: old to new version, data migration, session preservation.
59. How do you test deep links? A: installed/not installed, auth required, invalid link.
60. How do you test push notification scale? A: targeting, delivery, throttling, opt-out.
61. How do you test role hierarchy? A: inherited permissions, overrides, denied actions.
62. How do you test admin impersonation? A: audit, limits, privacy, exit impersonation.
63. How do you test file processing pipeline? A: upload, scan, parse, error records, retry.
64. How do you test large files? A: limits, chunking, timeout, resume.
65. How do you test search indexing? A: create/update/delete propagation, ranking, permissions.
66. How do you test recommendation drift? A: offline metrics, online monitoring, guardrails.
67. How do you test fraud detection? A: rules, false positives, audit, model threshold.
68. How do you test data race? A: parallel operations, locks, version conflicts.
69. How do you test optimistic locking? A: stale update conflict behavior.
70. How do you test distributed tracing? A: trace ID continuity across services.
71. How do you test circuit breaker? A: dependency failure opens breaker and recovers.
72. How do you test rate limiter architecture? A: user/IP/global limits, distributed consistency.
73. How do you test secrets rotation? A: app continues or reloads safely, old secret revoked.
74. How do you test blue-green DB migrations? A: expand/contract schema, backward compatibility.
75. How do you test canary metrics? A: error/latency/business KPIs decide promote/rollback.
76. How do you test Kubernetes deployment? A: probes, scaling, config maps, secrets, rollout.
77. How do you test autoscaling? A: load increases pods and maintains SLO.
78. How do you test SSO? A: SAML/OIDC, roles, logout, token expiry.
79. How do you test MFA recovery? A: backup codes, device reset, account takeover prevention.
80. How do you test identity federation? A: mapping, claims, group sync, deprovisioning.
81. How do you test data export? A: completeness, permissions, format, PII.
82. How do you test BI dashboard? A: filters, calculations, refresh latency.
83. How do you test low-code workflow? A: rules, approvals, audit, rollback.
84. How do you test RPA bot? A: input variance, failure handling, credentials.
85. How do you test chatbot escalation? A: trigger human handoff and context transfer.
86. How do you test voice interface? A: accents, noise, fallback, privacy.
87. How do you test IoT app? A: device state, connectivity, firmware, telemetry.
88. How do you test blockchain app? A: wallet, transaction confirmation, irreversible actions.
89. How do you test data retention? A: purge schedules, legal hold, audit evidence.
90. How do you test legal holds? A: records preserved despite deletion requests.
91. How do you test backup restore? A: restore regularly and verify application correctness.
92. How do you test incident response? A: game days, alerts, runbooks, communication.
93. How do you test release readiness? A: exit criteria, risk, defects, coverage, monitoring.
94. How do you test production safely? A: synthetic users, feature flags, read-only checks.
95. How do you define QA architecture? A: standards, tools, environments, data, automation, metrics.
96. How do you influence without authority? A: evidence, empathy, risk framing, small wins.
97. How do you communicate to executives? A: risk, impact, trend, decision options.
98. How do you balance speed and quality? A: risk-based gates, automation, shift-left, observability.
99. How do you transform manual QA team? A: upskill, pair, automate high-value, improve process.
100. What is senior QA architect mindset? A: Design scalable quality systems, not just tests.

## Scenario-Based Questions

Q: Developer says your bug is not valid. What do you do?  
A: Reproduce calmly, verify requirement, collect evidence, discuss expected behavior, involve PO if requirement ambiguity exists.

Q: Release is tomorrow and many medium bugs remain. What do you do?  
A: Classify risk, identify customer impact, recommend fix/defer options, run targeted regression, document known issues.

Q: Automation suite fails randomly. What do you do?  
A: Separate product defects from test/environment flakiness, inspect traces/logs, remove hard waits, stabilize data, track flaky tests.

Q: Requirement is incomplete but sprint started. What do you do?  
A: Raise assumptions, ask clarifying questions, create test scenarios from known behavior, mark risks, avoid hidden assumptions.

## Real Company Interview Themes

Common practical tasks:
- Write test cases for elevator, ATM, login, checkout, WhatsApp, Amazon cart.
- Test an API response.
- Find bugs from screenshot.
- Write SQL query with joins.
- Explain bug life cycle.
- Build small Selenium/Playwright test.
- Explain framework design.
- Estimate testing for a feature.
- Discuss production defect RCA.

---

# 23. Hands-On Assignments

## Daily Tasks

Day pattern:
- 30 min theory
- 60 min test case writing
- 45 min tool practice
- 30 min SQL/API
- 30 min interview Q&A

## Weekly Tasks

Week output:
- One test plan
- 25 test cases
- 5 bug reports
- 10 API tests
- 10 SQL queries
- 2 automation scripts
- One summary report

## Mini Projects

1. Login module test pack.
2. E-commerce cart API collection.
3. SQL validation for orders.
4. Playwright smoke suite.
5. JMeter search load test.
6. Accessibility checklist report.

## Portfolio Projects

Portfolio 1: E-commerce QA pack  
Include test plan, RTM, test cases, bug reports, Postman collection, SQL checks, Playwright automation, GitHub Actions.

Portfolio 2: Banking transfer QA pack  
Include security tests, transaction validation, audit checks, API tests.

Portfolio 3: HRMS leave management automation  
Include UI/API tests, DB validation, CI report.

---

# 24. Resume Preparation

## Fresher Resume

Headline:
Entry-Level QA Engineer skilled in manual testing, SQL, API testing, Jira, Agile, and basic automation.

Projects:
- E-commerce testing project with 80 test cases, 15 bug reports, Postman APIs, SQL validations.
- Playwright login and checkout automation with GitHub Actions.

Skills:
Manual Testing, SDLC, STLC, Jira, Test Cases, Bug Reporting, Postman, SQL, Selenium/Playwright basics, Agile.

## Experienced Resume

Highlight:
- Domain
- Automation framework
- CI/CD
- Defect reduction
- Release ownership
- Mentoring
- Metrics

Example bullet:
Designed Playwright regression suite covering 45 critical workflows, reducing manual regression time by 60% and improving release confidence.

## ATS-Friendly Resume Tips

- Use exact keywords from job description.
- Keep simple formatting.
- Quantify achievements.
- Include tools and domains.
- Avoid fake skills.
- Put portfolio/GitHub link.

---

# 25. Salary Growth Guide

## Skills by Level

Fresher:
- Manual testing, Jira, SQL basics, Postman basics.

1-2 years:
- API testing, database testing, Agile, regression ownership.

2-4 years:
- Automation, CI basics, test design, domain knowledge.

4-7 years:
- Framework design, mentoring, risk-based strategy, performance/security basics.

7-10 years:
- Lead QA, metrics, release governance, stakeholder management.

10+ years:
- QA architecture, enterprise strategy, test platforms, cloud, AI, org-level quality.

## Promotion Criteria

Move from tester to senior by showing:
- Ownership
- Independent risk analysis
- Better defect quality
- Automation impact
- Mentoring
- Release judgement
- Cross-team communication

Industry expectations:
- QA is becoming more technical.
- API/automation/CI skills are expected.
- Manual-only QA roles still exist but growth is stronger with technical breadth.
- AI testing skill is becoming a differentiator.

---

# 90-Day Beginner to Job-Ready QA Plan

## Days 1-15: Foundation

Learn:
- SDLC/STLC
- Testing types
- Defect life cycle
- Test case writing
- Jira basics

Practice:
- Write 100 test scenarios for login, signup, search, cart.
- Log 10 sample bugs.
- Create one RTM.

Deliverable:
- Manual testing portfolio folder.

## Days 16-30: Test Design and Agile

Learn:
- Equivalence partitioning
- Boundary value analysis
- Decision tables
- State transition
- Agile/Scrum

Practice:
- Write test cases using each technique.
- Create sprint test plan.
- Build bug reports with evidence.

Deliverable:
- 150 test cases across e-commerce and HRMS.

## Days 31-45: API and SQL

Learn:
- REST
- HTTP methods/status codes
- Postman
- Newman
- SQL joins/subqueries

Practice:
- Create Postman collection for public APIs or local app.
- Write 50 SQL queries.
- Add API assertions.

Deliverable:
- API testing portfolio with Newman report.

## Days 46-60: Web/Mobile/Non-Functional

Learn:
- Browser compatibility
- Responsive testing
- Accessibility
- Security basics
- Performance basics
- Mobile testing

Practice:
- Test one responsive website.
- Create accessibility report.
- Run basic JMeter test.
- Create OWASP checklist.

Deliverable:
- Non-functional testing sample report.

## Days 61-75: Automation Basics

Learn:
- Selenium or Playwright
- Locators
- Assertions
- POM
- Test data

Practice:
- Automate login, search, cart, checkout.
- Add screenshots/videos on failure.
- Run locally.

Deliverable:
- GitHub automation project.

## Days 76-90: CI, Portfolio, Interview

Learn:
- Git/GitHub
- GitHub Actions/Jenkins basics
- Resume
- Interview Q&A

Practice:
- Add CI pipeline.
- Prepare resume.
- Mock interviews.
- Finish portfolio README.

Deliverable:
- Job-ready QA portfolio:
  - Test plan
  - Test cases
  - Bug reports
  - API collection
  - SQL validations
  - Automation suite
  - CI report
  - Resume

---

# 12-Month Roadmap to Senior QA Engineer

## Months 1-2: Strong Manual and API Base

Master:
- Test design
- Risk-based testing
- API testing
- SQL
- Jira reporting

Outcome:
- Own testing for a medium feature independently.

## Months 3-4: Automation Framework

Master:
- Playwright/Selenium/Cypress
- POM
- fixtures
- test data
- reporting
- debugging

Outcome:
- Build maintainable smoke/regression suite.

## Months 5-6: CI/CD and Quality Gates

Master:
- Git
- PR checks
- GitHub Actions/Jenkins
- test artifacts
- parallel execution

Outcome:
- Tests run automatically in CI.

## Months 7-8: Non-Functional Depth

Master:
- JMeter
- accessibility
- OWASP basics
- mobile/cloud device testing

Outcome:
- Create performance/accessibility/security test reports.

## Months 9-10: Leadership and Strategy

Master:
- test strategy
- estimation
- metrics
- RCA
- release readiness
- mentoring

Outcome:
- Lead QA for a release.

## Months 11-12: Senior-Level Architecture

Master:
- enterprise automation design
- service virtualization
- test data strategy
- observability
- AI in testing
- cloud test execution

Outcome:
- Present a QA architecture proposal with ROI, risks, tools, and roadmap.

---

# Practical Daily QA Workflow

1. Review requirements and acceptance criteria.
2. Ask clarifying questions early.
3. Identify risks and dependencies.
4. Design test scenarios using test techniques.
5. Prepare test data and environment.
6. Execute smoke tests on new build.
7. Execute functional/regression/API/DB checks.
8. Log defects with evidence.
9. Retest fixes.
10. Run targeted regression.
11. Update test status and risk report.
12. Share release recommendation.

Release status template:

```text
Release: 2.8.0
Build: staging-2.8.0-rc3
Scope Tested: checkout, payment, coupon, order history
Passed: 142
Failed: 5
Blocked: 2
Open P0/P1: 0
Open P2: 4
Automation: smoke passed, regression 96% passed
Risks: payment retry not tested with live provider
Recommendation: Conditional go if payment retry is validated before release
```

---

# Final Best Practices

- Think in risk, not only test cases.
- Test early.
- Automate wisely.
- Learn API and SQL even if you start as manual QA.
- Write excellent bug reports.
- Communicate clearly.
- Keep evidence.
- Understand the business domain.
- Build portfolio projects.
- Use AI carefully, but do not outsource your judgement.
- Senior QA engineers prevent defects, improve systems, and guide release decisions.

