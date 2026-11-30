"""Check the dial against the live Transmutator engine at landscape mobile size."""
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
    page.locator("#tmControls [data-tm-main]").tap()
    panel = page.locator("#tmPick")
    assert panel.is_visible()
    bounds = panel.bounding_box()
    assert bounds["y"] >= 0 and bounds["y"] + bounds["height"] <= 390
    assert page.locator(".core-node").count() == 5
    assert page.locator(".core-info b").inner_text() == "Ascua"
    page.locator(".core-next").tap()
    assert page.locator(".core-info b").inner_text() == "Prisma"
    page.locator(".core-prev").tap()
    page.locator(".core-prev").tap()
    assert page.locator(".core-index").inner_text() == "7 / 7"
    assert page.locator(".core-info b").inner_text() == "Titán Astral"
    page.get_by_role("button", name="Ascua", exact=True).tap()
    assert page.locator(".core-info b").inner_text() == "Ascua"
    page.locator(".core-prev").tap()
    assert not page.evaluate("tmActive(G.P)")
    page.locator(".core-confirm").tap()
    page.wait_for_function('tmActive(G.P) && tmFormId(G.P) === "astral"')
    page.locator("#tmControls [data-tm-swap]").click()
    assert page.locator(".core-info b").inner_text() == "Titán Astral"
    page.locator(".core-next").tap()
    page.locator(".core-confirm").tap()
    page.wait_for_function('tmActive(G.P) && tmFormId(G.P) === "ascua"')
    page.locator("#tmControls [data-tm-main]").click()
    assert not page.evaluate("tmActive(G.P)")
    assert not errors, errors
    browser.close()

