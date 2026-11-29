import { test, expect } from "@playwright/test";

test("all four scenarios, eight actions, conversations and dismissals", async ({
  page,
}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/notifications");
  const names = [
    "Leave by 8:20",
    "Time to fly home?",
    "Your trip, in pictures.",
    "Lunch with Jules",
  ];
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole("button", { name: `Notification ${i + 1}`, exact: true })
      .click();
    await expect(page.getByRole("heading", { name: names[i] })).toBeVisible();
    await page.waitForTimeout(1600);
    for (let a = 0; a < 2; a++) {
      await page.locator(".action-pill").nth(a).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.getByRole("button", { name: "Cancel", exact: true }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await page.locator(".action-pill").nth(a).click();
      await page.getByRole("button", { name: "Confirm", exact: true }).click();
      await expect(page.getByText("ALL SET", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Back to my day" }).click();
    }
    await page.locator(".conversation-pill").click();
    await expect(page.locator(".user-prompt")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("keyboard, pointer drag, trackpad, views and responsive layout", async ({
  page,
}) => {
  await page.goto("/notifications");
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("heading", { name: "Time to fly home?" }),
  ).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(
    page.getByRole("heading", { name: "Leave by 8:20" }),
  ).toBeVisible();
  await page.waitForTimeout(700);
  const box = (await page.locator(".carousel").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.75, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + 100, { steps: 12 });
  await page.mouse.up();
  await expect(
    page.getByRole("heading", { name: "Time to fly home?" }),
  ).toBeVisible();
  await page.waitForTimeout(700);
  await page
    .locator(".carousel")
    .dispatchEvent("wheel", { deltaX: 120, deltaY: 0 });
  await expect(
    page.getByRole("heading", { name: "Your trip, in pictures." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Interface view" }).click();
  await expect(page.locator(".cameras")).toHaveCount(0);
  await page.getByRole("button", { name: "Device view" }).click();
  await expect(page.locator(".cameras")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Notification 1", exact: true })
    .click();
  await page.waitForTimeout(1800);
  await page.screenshot({ path: "/tmp/flip-ai-desktop.png", fullPage: true });
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(300);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    const lenses = (await page.locator(".cameras").boundingBox())!;
    for (const action of await page
      .locator(".action-pill, .conversation-pill")
      .all()) {
      const b = (await action.boundingBox())!;
      expect(
        b.x >= lenses.x + lenses.width ||
          b.y >= lenses.y + lenses.height ||
          b.y + b.height <= lenses.y,
      ).toBe(true);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "/tmp/flip-ai-mobile.png", fullPage: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("heading", { name: "Time to fly home?" }),
  ).toBeVisible();
});

test("sample images, confirmation safe area and touch swipe", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/notifications");
  for (const n of [2, 3, 4]) {
    await page
      .getByRole("button", { name: `Notification ${n}`, exact: true })
      .click();
    await expect(page.locator(".card-photo").last()).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator(".card-photo")
          .last()
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  await page
    .getByRole("button", { name: "Notification 1", exact: true })
    .click();
  await page.waitForTimeout(600);
  const box = (await page.locator(".carousel").boundingBox())!;
  const cdp = await context.newCDPSession(page);
  const y = box.y + box.height / 2;
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width * 0.8, y }],
  });
  for (let i = 0; i <= 8; i++)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: box.x + box.width * (0.8 - i * 0.075), y }],
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(
    page.getByRole("heading", { name: "Time to fly home?" }),
  ).toBeVisible();
  await page.locator(".conversation-pill").click();
  const panel = (await page.getByRole("dialog").boundingBox())!;
  const cameras = (await page.locator(".cameras").boundingBox())!;
  expect(panel.y + panel.height).toBeLessThan(cameras.y);
  await page.screenshot({
    path: "/tmp/flip-ai-confirmation.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(page.getByText("ALL SET", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0, { timeout: 7000 });
  await context.close();
});
