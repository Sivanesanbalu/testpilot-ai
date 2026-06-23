/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  TestCase,
  TestCaseStep,
  TestCasePriority,
  TestCaseCategory,
  TestCaseSourceType,
  TestCaseSummary,
  TestCaseGenerationResult,
  createEmptySummary,
} from "./test-case-types";
import { WebsiteUnderstandingData, CriticalFlow, JourneyStep, ElementDiscovery } from "./types";



// XSS payload constant - kept as a function to avoid JSX parsing issues
const XSS_PAYLOAD = String.fromCharCode(60) + 'script>alert(' + "'" + "xss'" + ')' + String.fromCharCode(60) + '/script>';
// =========================================================================
// AUTO TEST CASE GENERATOR
// Uses only actual crawl data — no mock test cases
// =========================================================================

let globalCounter = 1;

function nextId(prefix: string): string {
  const id = `${prefix}_${String(globalCounter).padStart(3, "0")}`;
  globalCounter++;
  return id;
}

function createStep(stepNumber: number, action: string, selector?: string, data?: string): TestCaseStep {
  return { stepNumber, action, selector, data };
}

function buildTestCase(
  id: string,
  title: string,
  priority: TestCasePriority,
  category: TestCaseCategory,
  sourceType: TestCaseSourceType,
  sourceName: string,
  preconditions: string[],
  steps: TestCaseStep[],
  expectedResult: string,
  tags: string[] = [],
): TestCase {
  return {
    id,
    title,
    priority,
    category,
    sourceType,
    sourceName,
    preconditions,
    steps,
    expectedResult,
    automated: false,
    tags,
  };
}

function updateSummary(summary: TestCaseSummary, tc: TestCase): void {
  summary.total++;
  summary.byPriority[tc.priority]++;
  summary.byCategory[tc.category]++;
  summary.bySource[tc.sourceType]++;
}

// =========================================================================
// MAIN GENERATOR
// =========================================================================

export function generateTestCasesFromCrawlData(
  data: WebsiteUnderstandingData,
  url: string,
): TestCaseGenerationResult {
  globalCounter = 1;
  const allCases: TestCase[] = [];
  const summary = createEmptySummary();
  const siteDisc = (data as any)?.site_discovery || {};
  const pages: any[] = siteDisc.pages || [];
  const elements = data.element_discovery || ({} as ElementDiscovery);
  const metadata = (data as any)?.metadata || {};

  // 1. Generate from User Journeys
  const journeyCases = generateFromUserJourneys(data, pages, elements, metadata);
  for (const tc of journeyCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 2. Generate from Critical Flows
  const flowCases = generateFromCriticalFlows(data.critical_flows, pages, elements);
  for (const tc of flowCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 3. Generate from Forms
  const formCases = generateFromForms(elements, pages);
  for (const tc of formCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 4. Generate from Navigation Links
  const navCases = generateFromNavigation(elements, pages);
  for (const tc of navCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 5. Generate from Auth Pages
  const authCases = generateFromAuthPages(elements, pages);
  for (const tc of authCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 6. Generate from Transaction Pages
  const transactionCases = generateFromTransactionPages(elements, pages);
  for (const tc of transactionCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 7. Generate from Search Components
  const searchCases = generateFromSearch(elements);
  for (const tc of searchCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 8. Generate UI/Element interaction tests
  const uiCases = generateFromElements(elements);
  for (const tc of uiCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 9. Generate Accessibility tests (from real data)
  const a11yCases = generateAccessibilityTests(elements, metadata);
  for (const tc of a11yCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  // 10. Generate Performance tests (from real Lighthouse metrics)
  const perfCases = generatePerformanceTests(data.lighthouse_metrics, pages);
  for (const tc of perfCases) {
    updateSummary(summary, tc);
    allCases.push(tc);
  }

  return {
    testCases: allCases,
    summary,
    generatedAt: new Date().toISOString(),
    sourceUrl: url,
  };
}

// =========================================================================
// 1. USER JOURNEY TEST CASES
// =========================================================================

function generateFromUserJourneys(
  data: WebsiteUnderstandingData,
  pages: any[],
  elements: ElementDiscovery,
  metadata: any,
): TestCase[] {
  const cases: TestCase[] = [];
  const journeys: Record<string, JourneyStep[]> = (data as any).user_journeys || {};

  const entries = Object.entries(journeys);
  for (const [name, steps] of entries) {
    const journeyName = name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    // Happy path: follow the journey steps
    if (steps.length >= 2) {
      const stepItems: TestCaseStep[] = steps.map((s, i) =>
        createStep(i + 1, s.step ? `Navigate to ${s.step}` : `Complete step ${i + 1}`, s.url || undefined),
      );
      stepItems.push(
        createStep(steps.length + 1, "Verify journey completes successfully"),
      );

      cases.push(
        buildTestCase(
          nextId("TC"),
          `Complete ${journeyName} successfully`,
          "Critical",
          "Functional",
          "user_journey",
          journeyName,
          ["Application is accessible", "User is on the homepage"],
          stepItems,
          `User successfully completes the ${journeyName} journey without errors`,
          ["user-journey", "critical-path", "happy-path"],
        ),
      );

      // Error path: invalid data at some step
      cases.push(
        buildTestCase(
          nextId("TC"),
          `${journeyName} — handle invalid input at step 2`,
          "High",
          "Functional",
          "user_journey",
          journeyName,
          ["User is on the appropriate page"],
          [
            createStep(1, `Begin ${journeyName} journey`),
            createStep(2, "Enter invalid/malformed data"),
            createStep(3, "Attempt to proceed"),
            createStep(4, "Verify validation error is displayed"),
          ],
          "Application shows meaningful validation error and allows user to correct",
          ["user-journey", "negative-test", "validation"],
        ),
      );

      // Navigation: abort mid-journey and recover
      cases.push(
        buildTestCase(
          nextId("TC"),
          `${journeyName} — session recovery after navigation`,
          "Medium",
          "Navigation",
          "user_journey",
          journeyName,
          ["User has started the journey"],
          [
            createStep(1, `Begin ${journeyName} journey`),
            createStep(2, "Navigate away to a different page"),
            createStep(3, "Return to the journey via browser back or direct link"),
            createStep(4, "Verify state is preserved or gracefully handled"),
          ],
          "Application handles mid-journey navigation without losing critical state",
          ["user-journey", "resilience", "navigation"],
        ),
      );
    }

    // Security concern: auth journeys need specific tests
    if (/auth|login|register|sign/i.test(name)) {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `${journeyName} — prevent brute force / rate limiting`,
          "High",
          "Security",
          "user_journey",
          journeyName,
          ["Authentication page is accessible"],
          [
            createStep(1, `Navigate to ${journeyName} page`),
            createStep(2, "Submit multiple failed login attempts (>5)"),
            createStep(3, "Observe rate limiting or account lockout"),
            createStep(4, "Verify appropriate error message is shown"),
          ],
          "System enforces rate limiting or account lockout after repeated failures",
          ["user-journey", "security", "authentication"],
        ),
      );

      cases.push(
        buildTestCase(
          nextId("TC"),
          `${journeyName} — session timeout redirect`,
          "Medium",
          "Security",
          "user_journey",
          journeyName,
          ["User is authenticated"],
          [
            createStep(1, "Complete authentication"),
            createStep(2, "Wait for session to expire"),
            createStep(3, "Attempt to access a protected page"),
            createStep(4, "Verify redirect to login with return URL"),
          ],
          "Expired session redirects to login without exposing protected content",
          ["user-journey", "security", "session"],
        ),
      );
    }
  }

  return cases;
}

// =========================================================================
// 2. CRITICAL FLOW TEST CASES
// =========================================================================

function generateFromCriticalFlows(
  flows: CriticalFlow[],
  pages: any[],
  elements: ElementDiscovery,
): TestCase[] {
  const cases: TestCase[] = [];

  for (const flow of flows) {
    const flowName = flow.name;
    const isCritical = flow.severity === "Critical" || flow.severity === "High";

    // Happy path
    const stepItems: TestCaseStep[] = (flow.steps || []).map((s, i) =>
      createStep(i + 1, s.startsWith("Navigate") || s.startsWith("Click") || s.startsWith("Fill") ? s : `Perform: ${s}`),
    );
    if (stepItems.length === 0) {
      stepItems.push(createStep(1, `Navigate to ${flowName}`));
      stepItems.push(createStep(2, "Complete the primary action"));
    }
    stepItems.push(createStep(stepItems.length + 1, `Verify ${flowName} completes successfully`));

    cases.push(
      buildTestCase(
        nextId("TC"),
        `Verify ${flowName} Happy Path`,
        isCritical ? "Critical" : "High",
        "Functional",
        "critical_flow",
        flowName,
        ["Application is accessible"],
        stepItems,
        `${flowName} executes without errors`,
        ["critical-flow", "happy-path", flow.severity.toLowerCase()],
      ),
    );

    // Error path for critical flows
    if (isCritical) {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `${flowName} — handle network interruption`,
          "High",
          "Functional",
          "critical_flow",
          flowName,
          [flowName + " flow is in progress"],
          [
            createStep(1, `Begin ${flowName}`),
            createStep(2, "Simulate network disruption during processing"),
            createStep(3, "Restore network connectivity"),
            createStep(4, "Verify flow recovers gracefully without data loss"),
          ],
          "Application recovers from network interruption without data corruption or duplicate submission",
          ["critical-flow", "resilience", "network"],
        ),
      );

      // Security: input validation on critical flows
      cases.push(
        buildTestCase(
          nextId("TC"),
          `${flowName} — reject malicious input`,
          "Critical",
          "Security",
          "critical_flow",
          flowName,
          [flowName + " input fields are available"],
          [
            createStep(1, `Open ${flowName} input`),
            createStep(2, `Enter malicious payload (SQL injection / XSS) in fields`),
            createStep(3, "Attempt to submit"),
            createStep(4, "Verify input is sanitized and rejected safely"),
          ],
          "Malicious input is rejected without server error or data exposure",
          ["critical-flow", "security", "injection"],
        ),
      );
    }

    // UI verification
    cases.push(
      buildTestCase(
        nextId("TC"),
        `${flowName} — UI elements are correctly displayed`,
        "Medium",
        "UI",
        "critical_flow",
        flowName,
        [flowName + " page is loaded"],
        [
          createStep(1, `Navigate to ${flowName}`),
          createStep(2, "Verify all UI elements are visible and properly labelled"),
          createStep(3, "Verify responsive layout at different viewports"),
        ],
        `${flowName} UI renders correctly with proper labels, spacing, and responsive behavior`,
        ["critical-flow", "ui", "responsive"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// 3. FORM TEST CASES
// =========================================================================

function generateFromForms(
  elements: ElementDiscovery,
  pages: any[],
): TestCase[] {
  const cases: TestCase[] = [];
  const forms = elements.forms;

  if (!forms || !forms.items || forms.items.length === 0) return cases;

  const formTypes = forms.types || {};

  for (const form of forms.items) {
    const formName: string = (form as any).name || "Unknown Form";
    const formType: string = (form as any).type || "General";

    // Functional: submit valid data
    cases.push(
      buildTestCase(
        nextId("TC"),
        `Submit ${formName} with valid data`,
        formType === "Login/Register" || formType === "Checkout/Oder" ? "Critical" : "High",
        "Functional",
        "form",
        formName,
        [formName + " is visible and interactive"],
        [
          createStep(1, `Navigate to ${formName}`),
          createStep(2, "Fill all required fields with valid data"),
          createStep(3, "Submit the form"),
          createStep(4, "Verify successful submission confirmation"),
        ],
        `${formName} submits successfully and shows confirmation`,
        ["form", "happy-path", formType.toLowerCase().replace(/[/\s]+/g, "-")],
      ),
    );

    // Validation: empty required fields
    cases.push(
      buildTestCase(
        nextId("TC"),
        `${formName} — validate required fields`,
        "High",
        "Functional",
        "form",
        formName,
        [formName + " is visible"],
        [
          createStep(1, `Navigate to ${formName}`),
          createStep(2, "Leave all fields empty"),
          createStep(3, "Attempt to submit"),
          createStep(4, "Verify required field validation messages"),
        ],
        `Required field validation messages are displayed for all empty required fields`,
        ["form", "validation", "required-fields"],
      ),
    );

    // Edge: special characters
    cases.push(
      buildTestCase(
        nextId("TC"),
        `${formName} — handle special characters in input`,
        "Medium",
        "Security",
        "form",
        formName,
        [formName + " is visible"],
        [
          createStep(1, `Navigate to ${formName}`),
          createStep(2, 'Enter special characters: ' + XSS_PAYLOAD + ' in text fields'),
          createStep(3, "Submit the form"),
          createStep(4, "Verify input is sanitized and no script executes"),
        ],
        "Special characters are sanitized and no script injection occurs",
        ["form", "security", "xss", "sanitization"],
      ),
    );

    // UI: form layout
    cases.push(
      buildTestCase(
        nextId("TC"),
        `${formName} — UI layout and label alignment`,
        "Low",
        "UI",
        "form",
        formName,
        [formName + " is rendered"],
        [
          createStep(1, `Navigate to ${formName}`),
          createStep(2, "Verify all labels are associated with correct inputs"),
          createStep(3, "Verify tab order follows logical sequence"),
        ],
        `${formName} has properly aligned labels, correct tab order, and accessible markup`,
        ["form", "ui", "accessibility"],
      ),
    );
  }

  // Special form type: Contact forms generate lead-gen tests
  if (formTypes.Contact && formTypes.Contact > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        "Contact form — verify lead capture flow",
        "High",
        "Functional",
        "form",
        "Contact Form",
        ["Contact form is accessible"],
        [
          createStep(1, "Navigate to Contact page"),
          createStep(2, "Fill all lead-capture fields with valid data"),
          createStep(3, "Submit the form"),
          createStep(4, "Verify lead is captured and confirmation is shown"),
        ],
        "Contact form successfully captures lead data and provides confirmation",
        ["form", "lead-generation", "conversion"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// 4. NAVIGATION LINK TEST CASES
// =========================================================================

function generateFromNavigation(
  elements: ElementDiscovery,
  pages: any[],
): TestCase[] {
  const cases: TestCase[] = [];
  const nav = elements.navigation;
  const links = elements.links;

  if (!nav && !links) return cases;

  const navLinkCount = (nav as any)?.links?.length || 0;
  const linkCategories = links?.categories || {};
  const totalLinks = links?.count || 0;

  if (totalLinks === 0) return cases;

  // Navigation structure test
  cases.push(
    buildTestCase(
      nextId("TC"),
      "Verify main navigation links are functional",
      "Critical",
      "Navigation",
      "navigation_link",
      "Main Navigation",
      ["Homepage is loaded"],
      [
        createStep(1, "Open homepage"),
        createStep(2, "Identify all primary navigation links"),
        createStep(3, "Click each navigation link sequentially"),
        createStep(4, "Verify each link navigates to correct page without 404 errors"),
      ],
      "All primary navigation links resolve to valid pages",
      ["navigation", "smoke-test", "links"],
    ),
  );

  // Category-specific navigation tests
  const navCategories = Object.keys(linkCategories);
  for (const category of navCategories) {
    const count = linkCategories[category];
    if (count > 0 && category !== "General") {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `Verify all "${category}" navigation links`,
          category === "Authentication" || category === "Shopping Cart" ? "Critical" : "High",
          "Navigation",
          "navigation_link",
          `${category} Links`,
          ["Homepage is loaded"],
          [
            createStep(1, "Open homepage"),
            createStep(2, `Find all "${category}" related links on the page`),
            createStep(3, "Click each link and verify target page loads correctly"),
          ],
          `All "${category}" navigation links navigate to the correct pages`,
          ["navigation", "links", category.toLowerCase().replace(/[\s/]+/g, "-")],
        ),
      );
    }
  }

  // Back navigation
  if (totalLinks > 5) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        "Verify browser back/forward navigation across pages",
        "Medium",
        "Navigation",
        "navigation_link",
        "Browser Navigation",
        ["User has navigated to at least 2 linked pages"],
        [
          createStep(1, "Navigate to a linked page"),
          createStep(2, "Click browser back button"),
          createStep(3, "Verify previous page loads correctly with preserved state"),
          createStep(4, "Click browser forward button"),
          createStep(5, "Verify forward page loads correctly"),
        ],
        "Browser back/forward navigation works correctly across all linked pages",
        ["navigation", "browser-navigation", "ux"],
      ),
    );
  }

  // Footer links
  const footerLinks = links?.items?.filter((l: any) =>
    (l as any).category === "Information" || (l as any).name?.toLowerCase().includes("footer"),
  ) || [];
  if (footerLinks.length > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        "Verify footer links are functional",
        "Medium",
        "Navigation",
        "navigation_link",
        "Footer Links",
        ["Homepage is scrolled to footer"],
        [
          createStep(1, "Scroll to page footer"),
          createStep(2, "Click each footer link"),
          createStep(3, "Verify target page loads correctly"),
        ],
        "All footer links navigate to valid pages",
        ["navigation", "footer", "links"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// 5. AUTH PAGE TEST CASES
// =========================================================================

function generateFromAuthPages(
  elements: ElementDiscovery,
  pages: any[],
): TestCase[] {
  const cases: TestCase[] = [];
  const authFormCount = elements.auth_forms || 0;
  const authPages = pages.filter(
    (p) => /login|sign.?in|register|signup|auth/i.test(p.role || "") || /login|sign.?in|register|signup|auth/i.test(p.title || ""),
  );

  if (authFormCount === 0 && authPages.length === 0) return cases;

  const authName = authPages.length > 0 ? (authPages[0]?.role || "Authentication") : "Authentication";

  // Valid login
  cases.push(
    buildTestCase(
      nextId("TC"),
      `Verify valid ${authName} with correct credentials`,
      "Critical",
      "Functional",
      "auth_page",
      authName,
      ["User account exists with valid credentials"],
      [
        createStep(1, `Navigate to ${authName} page`),
        createStep(2, "Enter valid username/email"),
        createStep(3, "Enter valid password"),
        createStep(4, "Click submit/login button"),
        createStep(5, "Verify successful authentication and redirect"),
      ],
      "User is authenticated and redirected to the appropriate post-login page",
      ["authentication", "happy-path", "login"],
    ),
  );

  // Invalid credentials
  cases.push(
    buildTestCase(
      nextId("TC"),
      `${authName} — reject invalid credentials`,
      "Critical",
      "Security",
      "auth_page",
      authName,
      [authName + " form is visible"],
      [
        createStep(1, `Navigate to ${authName} page`),
        createStep(2, "Enter invalid username/email"),
        createStep(3, "Enter invalid password"),
        createStep(4, "Click submit/login button"),
        createStep(5, "Verify error message without revealing which field is incorrect"),
      ],
      "Authentication fails with a generic error message, no information disclosure",
      ["authentication", "security", "negative-test"],
    ),
  );

  // Empty fields
  cases.push(
    buildTestCase(
      nextId("TC"),
      `${authName} — validate empty required fields`,
      "High",
      "Functional",
      "auth_page",
      authName,
      [authName + " form is visible"],
      [
        createStep(1, `Navigate to ${authName} page`),
        createStep(2, "Leave both username and password empty"),
        createStep(3, "Click submit/login button"),
        createStep(4, "Verify required field validation messages"),
      ],
      "Inline validation displays messages for both required fields",
      ["authentication", "validation", "required-fields"],
    ),
  );

  // Password visibility toggle (if applicable)
  cases.push(
    buildTestCase(
      nextId("TC"),
      `${authName} — password visibility toggle functions correctly`,
      "Low",
      "UI",
      "auth_page",
      authName,
      [authName + " form is visible, password field has visibility toggle"],
      [
        createStep(1, `Navigate to ${authName} page`),
        createStep(2, "Enter password in password field"),
        createStep(3, "Click the password visibility toggle icon"),
        createStep(4, "Verify password text is revealed"),
        createStep(5, "Click toggle again"),
        createStep(6, "Verify password is masked again"),
      ],
      "Password visibility toggle correctly shows and hides the password text",
      ["authentication", "ui", "ux"],
    ),
  );

  // Registration-specific tests
  const regPages = pages.filter(
    (p) => /register|signup|sign.?up|create.?account/i.test(p.role || "") || /register|signup|create.?account/i.test(p.title || ""),
  );
  if (regPages.length > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        "Registration — validate password strength requirements",
        "High",
        "Security",
        "auth_page",
        "Registration",
        ["Registration form is visible"],
        [
          createStep(1, "Navigate to Registration page"),
          createStep(2, "Enter weak password (fewer than 8 characters, no special chars)"),
          createStep(3, "Verify password strength indicator shows Weak"),
          createStep(4, "Enter strong password (12+ chars, mixed case, numbers, symbols)"),
          createStep(5, "Verify password is accepted"),
        ],
        "Password strength requirements are enforced with clear feedback to the user",
        ["authentication", "security", "registration", "password-strength"],
      ),
    );

    cases.push(
      buildTestCase(
        nextId("TC"),
        "Registration — email format validation",
        "High",
        "Functional",
        "auth_page",
        "Registration",
        ["Registration form is visible"],
        [
          createStep(1, "Navigate to Registration page"),
          createStep(2, "Enter invalid email format: 'not-an-email'"),
          createStep(3, "Verify inline validation rejects the format"),
          createStep(4, "Enter valid email format: 'user@example.com'"),
          createStep(5, "Verify email field accepts the format"),
        ],
        "Email validation correctly rejects invalid formats and accepts valid ones",
        ["authentication", "validation", "registration"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// 6. TRANSACTION PAGE TEST CASES
// =========================================================================

function generateFromTransactionPages(
  elements: ElementDiscovery,
  pages: any[],
): TestCase[] {
  const cases: TestCase[] = [];
  const paymentElements = elements.payment_elements || 0;
  const transactionPages = pages.filter(
    (p) =>
      /cart|checkout|payment|pricing|plan|billing|order/i.test(p.role || "") ||
      /cart|checkout|payment|pricing|plan|billing|order/i.test(p.title || ""),
  );

  if (paymentElements === 0 && transactionPages.length === 0) return cases;

  const pageName = transactionPages.length > 0 ? (transactionPages[0]?.role || "Transaction") : "Payment";

  // Successful transaction
  cases.push(
    buildTestCase(
      nextId("TC"),
      `Complete ${pageName} successfully with valid details`,
      "Critical",
      "Functional",
      "transaction_page",
      pageName,
      ["Valid items/products in cart", "User is on the transaction page"],
      [
        createStep(1, `Navigate to ${pageName} page`),
        createStep(2, "Enter valid payment/shipping details"),
        createStep(3, "Review order summary"),
        createStep(4, "Confirm/Place order"),
        createStep(5, "Verify order confirmation page with order ID"),
      ],
      "Transaction completes successfully with a clear order confirmation",
      ["transaction", "happy-path", "payment", pageName.toLowerCase()],
    
    
     ),
  );

  // Failed payment
  cases.push(
    buildTestCase(
      nextId("TC"),
      `${pageName} — handle payment failure gracefully`,
      "Critical",
      "Functional",
      "transaction_page",
      pageName,
      ["Valid items in cart", "Payment page is loaded"],
      [
        createStep(1, `Navigate to ${pageName} page`),
        createStep(2, "Enter declined/expired card details"),
        createStep(3, "Submit payment"),
        createStep(4, "Verify clear error message with recovery options"),
        createStep(5, "Verify cart contents are preserved for retry"),
      ],
      "Payment failure shows helpful error and preserves the cart for retry",
      ["transaction", "negative-test", "payment-failure"],
    ),
  );

  // Double-click prevention
  cases.push(
    buildTestCase(
      nextId("TC"),
      `${pageName} — prevent duplicate submission on double click`,
      "High",
      "Functional",
      "transaction_page",
      pageName,
      ["Payment form is filled with valid data"],
      [
        createStep(1, `Navigate to ${pageName} page`),
        createStep(2, "Fill in valid payment details"),
        createStep(3, "Rapidly click the submit/pay button twice"),
        createStep(4, "Verify only one transaction is processed"),
      ],
      "Button is disabled after first click and only one transaction is processed",
      ["transaction", "edge-case", "double-submit"],
    ),
  );

  // Abandoned cart
  cases.push(
    buildTestCase(
      nextId("TC"),
      `${pageName} — cart data persistence after session timeout`,
      "Medium",
      "Functional",
      "transaction_page",
      pageName,
      ["Items in cart", "User is not yet authenticated"],
      [
        createStep(1, "Add items to cart without logging in"),
        createStep(2, "Close browser / session expires"),
        createStep(3, "Reopen the site and log in"),
        createStep(4, "Verify cart items are preserved (if expected)"),
      ],
      "Cart items persist according to the expected business behavior",
      ["transaction", "session", "persistence"],
    ),
  );

  // Security: payment field security
  if (paymentElements > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        `${pageName} — payment fields use HTTPS and prevent autofill leakage`,
        "Critical",
        "Security",
        "transaction_page",
        pageName,
        ["Payment page is loaded"],
        [
          createStep(1, `Navigate to ${pageName} page`),
          createStep(2, "Verify page is served over HTTPS"),
          createStep(3, "Verify payment input fields have autocomplete='off' where appropriate"),
          createStep(4, "Inspect that password/cvv fields are type='password' or masked"),
        ],
        "Payment fields are securely implemented with proper input types and HTTPS",
        ["transaction", "security", "payment-security", "https"],
      ),
    );
  }

  // UI: pricing display
  if (pageName.toLowerCase().includes("pricing") || pageName.toLowerCase().includes("plan")) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        `${pageName} — pricing display accuracy and plan comparison`,
        "High",
        "UI",
        "transaction_page",
        pageName,
        ["Pricing page is loaded"],
        [
          createStep(1, `Navigate to ${pageName} page`),
          createStep(2, "Verify all prices are formatted consistently"),
          createStep(3, "Verify currency symbol is correct"),
          createStep(4, "Toggle between monthly/yearly billing if available"),
          createStep(5, "Verify prices update correctly on toggle"),
        ],
        "Pricing displays accurately with correct formatting and billing period toggles",
        ["transaction", "ui", "pricing"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// 7. SEARCH TEST CASES
// =========================================================================

function generateFromSearch(elements: ElementDiscovery): TestCase[] {
  const cases: TestCase[] = [];
  const searchCount = elements.search_components || 0;

  if (searchCount === 0) return cases;

  // Valid search
  cases.push(
    buildTestCase(
      nextId("TC"),
      "Search with valid keyword returns relevant results",
      "High",
      "Functional",
      "search",
      "Search",
      ["Search input is visible on the page"],
      [
        createStep(1, "Locate search input field"),
        createStep(2, "Enter a valid search term (e.g., product or content name)"),
        createStep(3, "Submit the search (Enter or click search icon)"),
        createStep(4, "Verify relevant results are displayed"),
      ],
      "Search returns relevant results for the entered keyword",
      ["search", "happy-path", "functional"],
    ),
  );

  // No results
  cases.push(
    buildTestCase(
      nextId("TC"),
      "Search with non-existent keyword shows no-results state",
      "Medium",
      "Functional",
      "search",
      "Search",
      ["Search input is visible"],
      [
        createStep(1, "Locate search input field"),
        createStep(2, "Enter a guaranteed non-existent keyword (e.g., 'zzzxxy999')"),
        createStep(3, "Submit the search"),
        createStep(4, "Verify no-results state with suggestions or alternative content"),
      ],
      "No-results page shows helpful suggestions without errors",
      ["search", "negative-test", "no-results"],
    ),
  );

  // Empty search
  cases.push(
    buildTestCase(
      nextId("TC"),
      "Search with empty input is handled gracefully",
      "Medium",
      "Functional",
      "search",
      "Search",
      ["Search input is visible"],
      [
        createStep(1, "Locate search input field"),
        createStep(2, "Leave input empty"),
        createStep(3, "Submit the search"),
        createStep(4, "Verify validation message or search is not submitted"),
      ],
      "Empty search is handled with clear feedback",
      ["search", "validation", "empty-state"],
    ),
  );

  // Special characters
  cases.push(
    buildTestCase(
      nextId("TC"),
      "Search with special characters is sanitized",
      "High",
      "Security",
      "search",
      "Search",
      ["Search input is visible"],
      [
        createStep(1, "Locate search input field"),
        createStep(2, 'Enter special characters: ' + XSS_PAYLOAD),
        createStep(3, "Submit the search"),
        createStep(4, "Verify output is safely encoded and no script executes"),
      ],
      "Special characters in search are sanitized against XSS",
      ["search", "security", "xss", "sanitization"],
    ),
  );

  return cases;
}

// =========================================================================
// 8. UI / ELEMENT INTERACTION TEST CASES
// =========================================================================

function generateFromElements(elements: ElementDiscovery): TestCase[] {
  const cases: TestCase[] = [];

  const buttonCount = elements.buttons?.count || 0;
  const imageCount = elements.images?.count || 0;
  const imageWithoutAlt = elements.images?.without_alt || 0;
  const dropdownCount = elements.dropdowns?.count || 0;
  const tableCount = elements.tables?.count || 0;
  const interactiveCount = elements.interactive_elements || 0;

  if (interactiveCount === 0) return cases;

  // Button interaction tests by type
  const buttonTypes = elements.buttons?.types || {};
  const typeEntries = Object.entries(buttonTypes);
  for (const [type, count] of typeEntries) {
    if (count > 0 && type !== "General") {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `Verify all "${type}" buttons are clickable and functional (${count} found)`,
          type === "Purchase" || type === "Authentication" ? "High" : "Medium",
          "Functional",
          "element_interaction",
          `${type} Buttons`,
          ["Page with buttons is loaded"],
          [
            createStep(1, `Navigate to page containing ${type} buttons`),
            createStep(2, `Click each "${type}" button found on the page`),
            createStep(3, "Verify each button performs its intended action"),
          ],
          `All ${type} buttons execute their actions correctly`,
          ["element", "buttons", type.toLowerCase()],
        ),
      );
    }
  }

  // Dropdown tests
  if (dropdownCount > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        `Verify ${dropdownCount} dropdown(s) open and display options correctly`,
        "Medium",
        "UI",
        "element_interaction",
        "Dropdown Menus",
        ["Page with dropdowns is loaded"],
        [
          createStep(1, "Navigate to page containing dropdown(s)"),
          createStep(2, "Click each dropdown to expand"),
          createStep(3, "Verify options are visible and selectable"),
          createStep(4, "Select an option and verify value is set"),
        ],
        "All dropdown menus expand correctly and allow option selection",
        ["element", "ui", "dropdowns"],
      ),
    );
  }

  // Image loading tests
  if (imageCount > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        `Verify ${imageCount} images load correctly with proper dimensions`,
        "Medium",
        "UI",
        "element_interaction",
        "Page Images",
        ["Page with images is loaded"],
        [
          createStep(1, "Navigate to page with images"),
          createStep(2, "Verify all images are loaded (no broken src)"),
          createStep(3, "Verify images have proper rendered dimensions"),
        ],
        "All images load correctly without broken placeholders",
        ["element", "ui", "images"],
      ),
    );

    if (imageWithoutAlt > 0) {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `Fix ${imageWithoutAlt} image(s) missing alt text for accessibility`,
          "Low",
          "Accessibility",
          "element_interaction",
          "Image Alt Text",
          ["Page with images is loaded"],
          [
            createStep(1, "Inspect all images on the page"),
            createStep(2, "Identify images missing alt attributes"),
            createStep(3, "Verify screen reader behavior on images without alt text"),
          ],
          "Missing alt text is identified for remediation per WCAG guidelines",
          ["accessibility", "images", "alt-text"],
        ),
      );
    }
  }

  // Table tests
  if (tableCount > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        `Verify ${tableCount} table(s) render correctly with proper headers`,
        "Medium",
        "UI",
        "element_interaction",
        "Data Tables",
        ["Page with tables is loaded"],
        [
          createStep(1, "Navigate to page with data tables"),
          createStep(2, "Verify table headers are present and descriptive"),
          createStep(3, "Verify data rows are properly aligned with headers"),
          createStep(4, "Scroll through table content if paginated"),
        ],
        "Tables display correctly with proper column alignment and headers",
        ["element", "ui", "tables", "data-display"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// 9. ACCESSIBILITY TEST CASES (from actual crawl data)
// =========================================================================

function generateAccessibilityTests(
  elements: ElementDiscovery,
  metadata: any,
): TestCase[] {
  const cases: TestCase[] = [];
  const imageWithoutAlt = elements.images?.without_alt || 0;
  const totalImages = elements.images?.count || 0;
  const forms = elements.forms?.items || [];
  const buttons = elements.buttons?.items || [];
  const headings = metadata?.headings || [];
  const inputs = elements.inputs?.items || [];

  // Heading hierarchy
  const h1Count = headings.filter((h: string) => h.startsWith("h1") || /^h1/i.test(h)).length;
  const h2Count = headings.filter((h: string) => h.startsWith("h2") || /^h2/i.test(h)).length;

  cases.push(
    buildTestCase(
      nextId("TC"),
      "Verify heading hierarchy follows WCAG guidelines (h1 → h2 → h3)",
      "High",
      "Accessibility",
      "auth_page",
      "Heading Structure",
      ["Page is loaded"],
      [
        createStep(1, "Extract all heading elements (h1-h6)"),
        createStep(2, "Verify at least one h1 is present"),
        createStep(3, "Verify headings follow a logical hierarchy without skipping levels"),
      ],
      `Heading hierarchy is valid: ${h1Count} h1, ${h2Count} h2 found`,
      ["accessibility", "wcag", "headings"],
    ),
  );

  // Keyboard navigation
  if (inputs.length > 0 || buttons.length > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        "Verify keyboard navigation (Tab) through interactive elements",
        "High",
        "Accessibility",
        "element_interaction",
        "Keyboard Accessibility",
        ["Page with interactive elements is loaded"],
        [
          createStep(1, "Focus the first interactive element on the page"),
          createStep(2, "Press Tab repeatedly to navigate through all interactive elements"),
          createStep(3, "Verify focus indicator is visible at each step"),
          createStep(4, "Verify tab order follows visual order"),
        ],
        "All interactive elements are reachable via keyboard with visible focus indicators",
        ["accessibility", "keyboard", "wcag", "focus"],
      ),
    );
  }

  // Alt text on images
  if (imageWithoutAlt > 0 && totalImages > 0) {
    const pctMissing = Math.round((imageWithoutAlt / totalImages) * 100);
    cases.push(
      buildTestCase(
        nextId("TC"),
        `${imageWithoutAlt}/${totalImages} images missing alt text (${pctMissing}%) — accessibility gap`,
        pctMissing > 50 ? "High" : "Medium",
        "Accessibility",
        "element_interaction",
        "Image Accessibility",
        ["Page with images is loaded"],
        [
          createStep(1, "Run automated accessibility audit on images"),
          createStep(2, "Identify all images without alt attributes"),
          createStep(3, "Verify screen reader behavior on affected images"),
          createStep(4, "Verify decorative images have alt='' or role='presentation'"),
        ],
        `Alt text gaps quantified: ${imageWithoutAlt} of ${totalImages} images need remediation`,
        ["accessibility", "images", "alt-text", "wcag"],
      ),
    );
  }

  // Form label associations
  const formItems = forms;
  if (formItems.length > 0) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        `Verify ${formItems.length} form(s) have properly associated labels`,
        "High",
        "Accessibility",
        "form",
        "Form Labels",
        ["Page with forms is loaded"],
        [
          createStep(1, "Open page containing forms"),
          createStep(2, "Verify each input has an associated label element or aria-label"),
          createStep(3, "Verify label visibility (not just aria-label) for sighted users"),
        ],
        "All form inputs have properly associated and visible labels",
        ["accessibility", "forms", "labels", "wcag"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// 10. PERFORMANCE TEST CASES (from real Lighthouse data)
// =========================================================================

function generatePerformanceTests(
  lighthouse: any,
  pages: any[],
): TestCase[] {
  const cases: TestCase[] = [];

  if (!lighthouse) {
    // Try to get data from pages
    for (const p of pages) {
      if (p.lighthouse) {
        lighthouse = p.lighthouse;
        break;
      }
    }
  }

  if (!lighthouse) return cases;

  const perf = lighthouse.performance;
  const a11y = lighthouse.accessibility;
  const lcp = lighthouse.metrics?.largest_contentful_paint;
  const tbt = lighthouse.metrics?.total_blocking_time;
  const cls = lighthouse.metrics?.cumulative_layout_shift;
  const fcp = lighthouse.metrics?.first_contentful_paint;

  // Performance score test
  if (perf !== null && perf !== undefined) {
    const perfTarget = perf < 50 ? 50 : perf < 90 ? 90 : perf;
    cases.push(
      buildTestCase(
        nextId("TC"),
        `Maintain Performance score ≥ ${perfTarget} (current: ${perf})`,
        perf < 50 ? "Critical" : perf < 90 ? "High" : "Medium",
        "Performance",
        "api_endpoint",
        "Lighthouse Performance",
        ["Baseline performance audit completed"],
        [
          createStep(1, "Run Lighthouse performance audit"),
          createStep(2, "Compare current score against baseline"),
          createStep(3, "Identify any regressions in key metrics (LCP, TBT, CLS)"),
        ],
        `Performance score maintained at or above target (current: ${perf})`,
        ["performance", "lighthouse", "regression"],
      ),
    );
  }

  // LCP test
  if (lcp) {
    const lcpValue = parseFloat(lcp);
    if (!isNaN(lcpValue)) {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `Largest Contentful Paint (LCP) ≤ 2.5s (current: ${lcp})`,
          lcpValue > 4.0 ? "Critical" : lcpValue > 2.5 ? "High" : "Medium",
          "Performance",
          "api_endpoint",
          "LCP - Largest Contentful Paint",
          ["Performance audit data available"],
          [
            createStep(1, "Measure LCP on the homepage"),
            createStep(2, "Optimize largest content element if LCP exceeds 2.5s"),
            createStep(3, "Re-measure to confirm improvement"),
          ],
          `LCP is within acceptable range (current: ${lcp})`,
          ["performance", "lcp", "core-web-vitals"],
        ),
      );
    }
  }

  // TBT test
  if (tbt) {
    const tbtValue = parseFloat(tbt);
    if (!isNaN(tbtValue)) {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `Total Blocking Time (TBT) ≤ 200ms (current: ${tbt})`,
          tbtValue > 500 ? "High" : tbtValue > 200 ? "Medium" : "Low",
          "Performance",
          "api_endpoint",
          "TBT - Total Blocking Time",
          ["Performance audit data available"],
          [
            createStep(1, "Measure TBT on key pages"),
            createStep(2, "Identify long-running JavaScript tasks"),
            createStep(3, "Optimize or defer non-critical scripts"),
          ],
          `TBT is within acceptable range (current: ${tbt})`,
          ["performance", "tbt", "core-web-vitals", "javascript"],
        ),
      );
    }
  }

  // CLS test
  if (cls) {
    const clsValue = parseFloat(cls);
    if (!isNaN(clsValue)) {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `Cumulative Layout Shift (CLS) ≤ 0.1 (current: ${cls})`,
          clsValue > 0.25 ? "High" : clsValue > 0.1 ? "Medium" : "Low",
          "Performance",
          "api_endpoint",
          "CLS - Cumulative Layout Shift",
          ["Performance audit data available"],
          [
            createStep(1, "Measure CLS on the page"),
            createStep(2, "Identify elements causing layout shifts"),
            createStep(3, "Add explicit dimensions to images and embeds"),
          ],
          `CLS is within acceptable range (current: ${cls})`,
          ["performance", "cls", "core-web-vitals", "layout"],
        ),
      );
    }
  }

  // FCP test
  if (fcp) {
    const fcpValue = parseFloat(fcp);
    if (!isNaN(fcpValue)) {
      cases.push(
        buildTestCase(
          nextId("TC"),
          `First Contentful Paint (FCP) ≤ 1.8s (current: ${fcp})`,
          fcpValue > 3.0 ? "High" : fcpValue > 1.8 ? "Medium" : "Low",
          "Performance",
          "api_endpoint",
          "FCP - First Contentful Paint",
          ["Performance audit data available"],
          [
            createStep(1, "Measure FCP on initial page load"),
            createStep(2, "Optimize render-blocking resources"),
            createStep(3, "Re-measure to confirm improvement"),
          ],
          `FCP is within acceptable range (current: ${fcp})`,
          ["performance", "fcp", "core-web-vitals"],
        ),
      );
    }
  }

  // Accessibility score test
  if (a11y !== null && a11y !== undefined) {
    cases.push(
      buildTestCase(
        nextId("TC"),
        `Maintain Accessibility score ≥ 90 (current: ${a11y})`,
        a11y < 50 ? "Critical" : a11y < 90 ? "High" : "Medium",
        "Accessibility",
        "api_endpoint",
        "Lighthouse Accessibility",
        ["Baseline accessibility audit completed"],
        [
          createStep(1, "Run automated accessibility audit"),
          createStep(2, "Review and fix all identified violations"),
          createStep(3, "Re-audit to confirm score improvement"),
        ],
        `Accessibility score is at or above 90 (current: ${a11y})`,
        ["accessibility", "lighthouse", "wcag", "a11y"],
      ),
    );
  }

  return cases;
}

// =========================================================================
// EXPORT HELPERS
// =========================================================================

export function exportTestCasesToJSON(result: TestCaseGenerationResult): string {
  return JSON.stringify(
    {
      metadata: {
        generatedAt: result.generatedAt,
        sourceUrl: result.sourceUrl,
        totalTestCases: result.summary.total,
        summary: result.summary,
      },
      testCases: result.testCases,
    },
    null,
    2,
  );
}

export function exportTestCasesToCSV(result: TestCaseGenerationResult): string {
  const headers = [
    "ID",
    "Title",
    "Priority",
    "Category",
    "Source Type",
    "Source Name",
    "Preconditions",
    "Steps",
    "Expected Result",
    "Tags",
  ];

  const rows = result.testCases.map((tc) => [
    tc.id,
    `"${tc.title.replace(/"/g, '""')}"`,
    tc.priority,
    tc.category,
    tc.sourceType,
    `"${tc.sourceName.replace(/"/g, '""')}"`,
    `"${tc.preconditions.join("; ").replace(/"/g, '""')}"`,
    `"${tc.steps.map((s) => `${s.stepNumber}. ${s.action}`).join("; ").replace(/"/g, '""')}"`,
    `"${tc.expectedResult.replace(/"/g, '""')}"`,
    `"${tc.tags.join(", ")}"`,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
