from playwright.sync_api import sync_playwright

def run_login_suite():

    results = []

    with sync_playwright() as p:

        browser = p.chromium.launch(headless=True)

        # Test 1 - Valid Login
        page = browser.new_page()
        page.goto("https://www.saucedemo.com")

        page.fill("input[name='user-name']", "standard_user")
        page.fill("input[name='password']", "secret_sauce")
        page.click("input[name='login-button']")

        page.wait_for_timeout(2000)

        results.append({
            "test": "Valid Login",
            "status": "PASS" if "inventory" in page.url else "FAIL"
        })

        page.close()

        # Test 2 - Invalid Password
        page = browser.new_page()
        page.goto("https://www.saucedemo.com")

        page.fill("input[name='user-name']", "standard_user")
        page.fill("input[name='password']", "wrong_password")
        page.click("input[name='login-button']")

        page.wait_for_timeout(2000)

        error = page.locator("[data-test='error']").count()

        results.append({
            "test": "Invalid Password",
            "status": "PASS" if error > 0 else "FAIL"
        })

        page.close()

        # Test 3 - Empty Username
        page = browser.new_page()
        page.goto("https://www.saucedemo.com")

        page.fill("input[name='password']", "secret_sauce")
        page.click("input[name='login-button']")

        page.wait_for_timeout(2000)

        error = page.locator("[data-test='error']").count()

        results.append({
            "test": "Empty Username",
            "status": "PASS" if error > 0 else "FAIL"
        })

        page.close()

        browser.close()

    passed = len([r for r in results if r["status"] == "PASS"])
    failed = len(results) - passed

    return {
        "total_tests": len(results),
        "passed": passed,
        "failed": failed,
        "results": results
    }