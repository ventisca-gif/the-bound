"""Verify Céfiro movement bonuses in the Transmutador game."""
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    chromium = shutil.which("google-chrome") or shutil.which("chromium")
    browser = playwright.chromium.launch(executable_path=chromium)
    page = browser.new_page(viewport={"width": 960, "height": 390}, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1])
    page.locator("#tNew").click()
    page.locator('[data-c="transmutador"]').click()
    page.locator("#ccName").fill("Ventisca")
    page.locator("#ccGo").click()
    intro = page.locator("#introOk")
    if intro.is_visible():
        intro.click()
    page.wait_for_function('G.P?.cls === "transmutador" && TM_POSE_SHEET.naturalWidth')
    assert page.evaluate("""() => {
        const form = TM_FORMS.cefiro;
        return [form.buff(0).spd, form.buff(0.5).spd, form.buff(1).spd,
                form.buff(0).aspd, form.buff(1).aspd].join(',') === '0.3,0.4,0.5,0.15,0.35';
    }""")
    speed_before = page.evaluate("G.P.S.spd")
    page.locator("#tmControls [data-tm-main]").tap()
    page.locator(".core-next").tap()
    page.locator(".core-next").tap()
    assert page.locator(".core-info b").inner_text() == "Céfiro"
    page.locator(".core-confirm").tap()
    page.wait_for_function('tmActive(G.P) && tmFormId(G.P) === "cefiro"')
    assert abs(page.evaluate("G.P.S.spd") / speed_before - 1.30) < 0.001
    assert not errors, errors
    browser.close()
