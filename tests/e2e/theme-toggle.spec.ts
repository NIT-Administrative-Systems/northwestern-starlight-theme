import { expect, type Page, test } from "@playwright/test";

import { gotoWithTheme } from "./helpers/theme";

test.describe("theme toggle", () => {
    test.skip(({ isMobile }) => isMobile, "theme toggle hidden on mobile");

    test("toggles from light to dark", async ({ page }) => {
        await gotoWithTheme(page, "/", "light");

        const toggle = page.locator("northwestern-theme-toggle button");
        await expect(toggle).toBeVisible();

        await toggle.click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    });

    test("toggles from dark to light", async ({ page }) => {
        await gotoWithTheme(page, "/", "dark");

        const toggle = page.locator("northwestern-theme-toggle button");
        await toggle.click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    });

    test("persists theme across navigation", async ({ browser }) => {
        const context = await browser.newContext({ colorScheme: "light", baseURL: "http://127.0.0.1:4321" });
        const page = await context.newPage();

        await page.goto("/", { waitUntil: "networkidle" });

        const toggle = page.locator("northwestern-theme-toggle button");
        await toggle.click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

        await page.goto("/getting-started/", { waitUntil: "networkidle" });
        await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

        await context.close();
    });

    test("toggle is keyboard accessible", async ({ page }) => {
        await gotoWithTheme(page, "/", "light");

        const toggle = page.locator("northwestern-theme-toggle button");
        await toggle.focus();
        await expect(toggle).toBeFocused();

        await page.keyboard.press("Enter");
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

        await page.keyboard.press("Space");
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    });
});

test.describe("theme toggle state", () => {
    const route = "/getting-started/";
    const buttons = "northwestern-theme-toggle button";

    async function visibleToggle(page: Page, isMobile: boolean) {
        if (isMobile) await page.locator(".sl-menu-button").click();
        return page.locator(buttons).locator("visible=true").first();
    }

    async function expectButtonsShow(page: Page, theme: "light" | "dark") {
        const all = page.locator(buttons);
        await expect(all).toHaveCount(2);
        for (const button of await all.all()) {
            await expect(button).toHaveAttribute("aria-pressed", String(theme === "dark"));
            await expect(button).toHaveAttribute("aria-label", `Select theme: ${theme === "dark" ? "light" : "dark"}`);
        }
    }

    test("stores the theme and keeps every toggle in sync without errors", async ({ page, isMobile }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
            if (message.type() === "error") errors.push(message.text());
        });

        await gotoWithTheme(page, route, "light");
        await expectButtonsShow(page, "light");

        await (await visibleToggle(page, isMobile)).click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
        expect(await page.evaluate(() => localStorage.getItem("starlight-theme"))).toBe("dark");
        await expectButtonsShow(page, "dark");

        await page.locator(buttons).locator("visible=true").first().click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        expect(await page.evaluate(() => localStorage.getItem("starlight-theme"))).toBe("light");
        await expectButtonsShow(page, "light");

        expect(errors).toEqual([]);
    });

    test("follows the system color scheme until a theme is chosen", async ({ page }) => {
        await page.emulateMedia({ colorScheme: "dark" });
        await page.goto(route, { waitUntil: "networkidle" });

        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
        expect(await page.evaluate(() => localStorage.getItem("starlight-theme"))).toBe("");
        await expectButtonsShow(page, "dark");

        await page.emulateMedia({ colorScheme: "light" });
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        await expectButtonsShow(page, "light");
    });

    test("shows the stored theme before the toggle's module script loads", async ({ page }) => {
        await page.route("**/*", (request) =>
            request.request().resourceType() === "script" ? request.abort() : request.continue(),
        );
        await page.addInitScript(() => localStorage.setItem("starlight-theme", "dark"));
        await page.emulateMedia({ colorScheme: "light" });
        await page.goto(route);

        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
        await expectButtonsShow(page, "dark");
    });
});
