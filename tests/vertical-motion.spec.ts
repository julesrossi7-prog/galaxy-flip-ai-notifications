import { test, expect } from "@playwright/test";

test("Figma composition, vertical wheel and keyboard, reversible controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const deck = page.getByRole("region", { name: /Vertical card flip/ });
  await expect(deck).toHaveAttribute("data-active-index", "0");
  const frame = (await page.locator(".reference-display").boundingBox())!;
  expect(frame.width / frame.height).toBeCloseTo(474 / 524, 4);
  const card = (await page.locator('[data-slot="0"]').boundingBox())!;
  expect(card.width).toBeCloseTo(401 * 1.1, 0);
  expect(card.height).toBeCloseTo(343 * 1.1, 0);
  expect(card.x - frame.x).toBeCloseTo(18.95, 0);
  expect(card.y - frame.y).toBeCloseTo(64.85, 0);
  for (const image of await page.locator(".prototype-scene img").all()) {
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    expect(await image.getAttribute("src")).toMatch(/^\/figma\//);
  }
  await page.screenshot({
    path: "/tmp/flip-vertical-desktop.png",
    fullPage: true,
  });
  await deck.focus();
  await page.keyboard.press("ArrowDown");
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await page.keyboard.press("ArrowUp");
  await expect(deck).toHaveAttribute("data-active-index", "0");
  await deck.dispatchEvent("wheel", { deltaX: 120, deltaY: 0 });
  await expect(deck).toHaveAttribute("data-active-index", "0");
  await deck.dispatchEvent("wheel", { deltaX: 0, deltaY: 120 });
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await page.getByRole("button", { name: "Previous card" }).click();
  await expect(deck).toHaveAttribute("data-active-index", "0");
  await page.getByRole("button", { name: "Use half speed" }).click();
  await page.getByRole("button", { name: "Next card" }).click();
  await expect(deck).toHaveAttribute("data-active-index", "1");
  expect(errors).toEqual([]);
});

test("drag folds along the vertical axis, short drag returns, camera mask stays aligned", async ({
  page,
}) => {
  await page.goto("/");
  const deck = page.locator(".vertical-stack-viewport");
  const rect = (await deck.boundingBox())!;
  const card = page.locator('[data-slot="0"]');
  const before = (await card.boundingBox())!;
  await page.mouse.move(rect.x + 240, rect.y + 260);
  await page.mouse.down();
  await page.mouse.move(rect.x + 240, rect.y + 140, { steps: 12 });
  const during = (await card.boundingBox())!;
  expect(during.y).toBeLessThan(before.y);
  expect(during.height).toBeLessThan(before.height);
  expect(
    Math.abs(during.x + during.width / 2 - (before.x + before.width / 2)),
  ).toBeLessThan(2);
  await page.screenshot({
    path: "/tmp/flip-vertical-midturn.png",
    fullPage: true,
  });
  await page.waitForTimeout(130); // Held release: align without flick momentum.
  await page.mouse.up();
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await page.mouse.move(rect.x + 240, rect.y + 220);
  await page.mouse.down();
  await page.mouse.move(rect.x + 240, rect.y + 238, { steps: 8 });
  await page.waitForTimeout(160);
  await page.waitForTimeout(130); // Held release: align without flick momentum.
  await page.mouse.up();
  await expect(deck).toHaveAttribute("data-moving", "false");
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await page.screenshot({
    path: "/tmp/flip-vertical-city.png",
    fullPage: true,
  });
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const screen = (await page.locator(".reference-display").boundingBox())!;
    expect(screen.width / screen.height).toBeCloseTo(474 / 524, 4);
    // Read both boxes in one frame after ResizeObserver has applied the scale.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const area = document
            .querySelector(".vertical-stack-viewport")!
            .getBoundingClientRect();
          const shell = document
            .querySelector(".device-shell")!
            .getBoundingClientRect();
          const screen = document.querySelector('.reference-display')!.getBoundingClientRect();
          const mask = getComputedStyle(document.querySelector('.vertical-stack-viewport')!).maskImage;
          return Math.abs(area.height - screen.height) < 1 && mask.includes('319px 466px') && area.bottom < shell.bottom;
        }),
      )
      .toBe(true);
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      )
      .toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "/tmp/flip-vertical-mobile.png",
    fullPage: true,
  });
});

test("touch swipe, cancelled gesture, autoplay pause and reduced motion", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/");
  const deck = page.locator(".vertical-stack-viewport");
  const box = (await deck.boundingBox())!;
  const cdp = await context.newCDPSession(page);
  const x = box.x + box.width / 2;
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y: box.y + 200 }],
  });
  for (let i = 0; i <= 8; i++)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: box.y + 200 - i * 15 }],
    });
  await page.waitForTimeout(130);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y: box.y + 150 }],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x, y: box.y + 200 }],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchCancel",
    touchPoints: [],
  });
  await expect(deck).toHaveAttribute("data-moving", "false");
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await page.getByRole("button", { name: "Play animation" }).click();
  await expect(deck).toHaveAttribute("data-active-index", "0", {
    timeout: 5000,
  });
  await page.getByRole("button", { name: "Pause animation" }).click();
  await page.waitForTimeout(2300);
  await expect(deck).toHaveAttribute("data-active-index", "0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(
    page.getByRole("button", { name: "Play animation" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Next card" }).click();
  await expect(deck).toHaveAttribute("data-active-index", "1");
  const active = page.locator('[data-slot="1"]');
  await expect(active).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await context.close();
});

test("mockup switch keeps the current card and exposes a neutral white study", async ({
  page,
}) => {
  await page.goto("/");
  const deck = page.locator(".vertical-stack-viewport");
  await page.getByRole("button", { name: "Next card" }).click();
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await page.screenshot({
    path: "/tmp/flip-refined-city-mockup.png",
    fullPage: true,
  });
  const toggle = page.getByRole("switch", { name: "Mockup" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await expect(
    page.locator(".device-shell"),
  ).toHaveCount(0);
  await expect(page.locator(".motion-study")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(deck).toHaveAttribute("data-active-index", "1");
  await page.screenshot({
    path: "/tmp/flip-refined-city-neutral.png",
    fullPage: true,
  });
  const box = (await deck.boundingBox())!;
  await page.mouse.move(box.x + 237, box.y + 320);
  await page.mouse.down();
  await page.mouse.move(box.x + 237, box.y + 210, { steps: 15 });
  await page.screenshot({
    path: "/tmp/flip-refined-overlap-before.png",
    fullPage: true,
  });
  await page.mouse.move(box.x + 237, box.y + 195, { steps: 5 });
  await page.screenshot({
    path: "/tmp/flip-refined-overlap-after.png",
    fullPage: true,
  });
  await page.waitForTimeout(130); // Held release: align without flick momentum.
  await page.mouse.up();
  await expect(deck).toHaveAttribute("data-active-index", "0");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".device-shell img")).toHaveCount(1);
  await expect(deck).toHaveAttribute("data-active-index", "0");
});

test("reference motion keeps broad rear cards and sustained overlap throughout the handoff", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("switch", { name: "Mockup" }).click();
  const deck = page.locator(".vertical-stack-viewport");
  const front = (await page.locator('[data-slot="0"]').boundingBox())!;
  const rear = (await page.locator('[data-slot="-1"]').boundingBox())!;
  // The reference exposes a broad rear panel, not the edge of a drum face.
  expect(rear.width / front.width).toBeGreaterThan(0.85);
  expect(rear.height / front.height).toBeGreaterThan(0.8);
  expect(front.y - rear.y).toBeGreaterThan(60);
  expect(front.y - rear.y).toBeLessThan(110);
  const bounds = (await deck.boundingBox())!;
  await page.mouse.move(bounds.x + 237, bounds.y + 320);
  await page.mouse.down();
  for (const progress of [0.25, 0.45, 0.5, 0.55, 0.75]) {
    await page.mouse.move(bounds.x + 237, bounds.y + 320 - progress * 235, {
      steps: 6,
    });
    const a = (await page.locator('[data-slot="0"]').boundingBox())!;
    const b = (await page.locator('[data-slot="1"]').boundingBox())!;
    const overlap =
      Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
    expect(overlap / front.height).toBeGreaterThan(0.55);
    expect(a.height / front.height).toBeGreaterThan(0.8);
    await page.screenshot({
      path: `/tmp/flip-structure-${Math.round(progress * 100)}.png`,
      fullPage: true,
    });
  }
  await page.waitForTimeout(130); // Held release: align without flick momentum.
  await page.mouse.up();
  await expect(deck).toHaveAttribute("data-active-index", "1");
});


test("one held drag crosses multiple cards and reverses without an intermediate stop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1800 });
  await page.goto("/");
  const deck = page.locator(".vertical-stack-viewport");
  const box = (await deck.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + 200;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 710, { steps: 45 });
  await expect(deck).toHaveAttribute("data-center", "-3");
  await expect(deck).toHaveAttribute("data-moving", "true");
  // Still holding: reverse through three card positions, without releasing.
  await page.mouse.move(x, y - 160, { steps: 55 });
  await expect(deck).toHaveAttribute("data-center", "1");
  await page.mouse.move(x, y + 710, { steps: 55 });
  await expect(deck).toHaveAttribute("data-center", "-3");
  await page.waitForTimeout(130);
  await page.mouse.up();
  await expect(deck).toHaveAttribute("data-moving", "false");
  await expect(deck).toHaveAttribute("data-center", "-3");
  await expect(deck).toHaveAttribute("data-active-index", "1");
});

test("flicks coast in either direction and can be caught before they settle", async ({ page }) => {
  await page.goto("/");
  const deck = page.locator(".vertical-stack-viewport");
  const box = (await deck.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + 200;
  for (const direction of [-1, 1]) {
    await page.reload();
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i++) {
      await page.waitForTimeout(16);
      await page.mouse.move(x, y + direction * i * 20);
    }
    await expect(deck).toHaveAttribute("data-center", "0");
    await page.mouse.up();
    // A short, fast flick continues beyond the nearest resting card.
    await expect.poll(async () => Number(await deck.getAttribute("data-center")) * -direction).toBeGreaterThanOrEqual(1);
    await page.mouse.down();
    const caught = await deck.getAttribute("data-center");
    await page.waitForTimeout(220);
    await expect(deck).toHaveAttribute("data-center", caught!);
    await page.mouse.move(x, y - direction * 180, { steps: 15 });
    await expect.poll(async () => (Number(await deck.getAttribute("data-center")) - Number(caught)) * direction).toBeGreaterThanOrEqual(1);
    await page.waitForTimeout(130);
    await page.mouse.up();
    await expect(deck).toHaveAttribute("data-moving", "false");
  }
});

test("continuous scrolling crosses multiple cards and settles only after input ends", async ({ page }) => {
  await page.goto("/");
  const deck = page.locator(".vertical-stack-viewport");
  for (let i = 0; i < 8; i++) {
    await deck.dispatchEvent("wheel", { deltaX: 0, deltaY: 90 });
    await page.waitForTimeout(25);
  }
  await expect(deck).toHaveAttribute("data-center", "3");
  await expect(deck).toHaveAttribute("data-moving", "true");
  for (let i = 0; i < 8; i++) {
    await deck.dispatchEvent("wheel", { deltaX: 0, deltaY: -90 });
    await page.waitForTimeout(25);
  }
  await expect(deck).toHaveAttribute("data-center", "0");
  await expect(deck).toHaveAttribute("data-moving", "false");
  await expect(deck).toHaveAttribute("data-active-index", "0");
});

test("motion sliders update the existing stack, stay keyboard accessible, and reset", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("switch", { name: "Mockup" }).click();
  const deck = page.locator(".vertical-stack-viewport");
  const stack = page.getByRole("slider", { name: "Stack", exact: true });
  const depth = page.getByRole("slider", { name: "Depth", exact: true });
  const momentum = page.getByRole("slider", { name: "Momentum", exact: true });
  const card = page.locator('[data-slot="0"]');
  const initialWidth = (await card.boundingBox())!.width;
  await stack.focus();
  await stack.press("End");
  await expect(stack).toHaveValue("3");
  await expect(page.locator(".vertical-stack-card")).toHaveCount(9);
  await expect.poll(async () => (await card.boundingBox())!.width).toBeLessThan(initialWidth * 0.7);
  await expect(deck).toHaveAttribute("data-center", "0");
  const rear = page.locator('[data-slot="-1"]');
  const transform = await rear.evaluate(el => getComputedStyle(el).transform);
  await depth.focus();
  await depth.press("End");
  await expect(depth).toHaveValue("45");
  await expect.poll(() => rear.evaluate(el => getComputedStyle(el).transform)).not.toBe(transform);
  await expect(deck).toHaveAttribute("data-center", "0");
  await momentum.focus();
  await momentum.press("End");
  await expect(momentum).toHaveValue("100");
  await page.screenshot({ path: "/tmp/flip-parameters-max.png", fullPage: true });
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(stack).toHaveValue("1");
  await expect(depth).toHaveValue("18");
  await expect(momentum).toHaveValue("40");
  await expect.poll(async () => (await card.boundingBox())!.width).toBeCloseTo(initialWidth, 0);
  // The whole filled row supports direct pointer adjustment.
  const range = (await momentum.boundingBox())!;
  await page.mouse.click(range.x + range.width * 0.75, range.y + range.height / 2);
  expect(Number(await momentum.inputValue())).toBeGreaterThan(65);
  await page.screenshot({ path: "/tmp/flip-parameters-desktop.png", fullPage: true });
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(stack).toBeVisible();
  }
  await page.screenshot({ path: "/tmp/flip-parameters-mobile.png", fullPage: true });
});

test("momentum control changes the travel after the same flick", async ({ page }) => {
  const results: number[] = [];
  for (const setting of ["Home", "End"]) {
    await page.goto("/");
    const momentum = page.getByRole("slider", { name: "Momentum", exact: true });
    await momentum.focus();
    await momentum.press(setting);
    const deck = page.locator(".vertical-stack-viewport");
    const box = (await deck.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + 200;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i++) {
      await page.waitForTimeout(16);
      await page.mouse.move(x, y - i * 20);
    }
    await page.mouse.up();
    await expect(deck).toHaveAttribute("data-moving", "false", { timeout: 7000 });
    results.push(Number(await deck.getAttribute("data-center")));
  }
  expect(results[0]).toBe(0);
  expect(results[1]).toBeGreaterThan(results[0]);
});

test("minimal canvas never scrolls and the floating controls stay clear of the prototype", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".motion-study header, .motion-study footer, .motion-study-title, .motion-caption, .motion-instructions")).toHaveCount(0);
  await expect(page.getByRole("link")).toHaveCount(0);
  for (const [width, height] of [[1440, 1000], [1024, 768], [390, 844], [320, 568], [812, 375]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => {
      const frame = document.querySelector(".reference-display-wrapper")!.getBoundingClientRect();
      const panel = document.querySelector(".floating-controller")!.getBoundingClientRect();
      return {
        fits: [frame, panel].every(r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1),
        separated: frame.right <= panel.left || frame.left >= panel.right || frame.bottom <= panel.top || frame.top >= panel.bottom,
        scrollable: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth,
      };
    })).toEqual({ fits: true, separated: true, scrollable: false });
    await page.mouse.move(4, 4);
    await page.mouse.wheel(0, 800);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.screenshot({ path: `/tmp/flip-minimal-${width}.png` });
  }
});

test("prototype stays visible when a browser reports a zero ResizeObserver content width", async ({ page }) => {
  await page.addInitScript(() => {
    const NativeObserver = window.ResizeObserver;
    window.ResizeObserver = class extends NativeObserver {
      constructor(callback: ResizeObserverCallback) {
        super((entries, observer) => callback(entries.map(entry => new Proxy(entry, {
          get(target, key) {
            return key === "contentRect" ? new DOMRectReadOnly(0, 0, 0, 0) : Reflect.get(target, key, target);
          },
        })), observer));
      }
    };
  });
  await page.goto("/");
  for (const [width, height] of [[570, 779], [320, 568], [1440, 1000]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.locator(".reference-display").evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(200);
    await expect.poll(() => page.evaluate(() => Math.abs(
      document.querySelector(".prototype-scene")!.getBoundingClientRect().width -
      document.querySelector(".reference-display-wrapper")!.getBoundingClientRect().width,
    ))).toBeLessThan(1);
  }
});

test("floating controller drags independently, collapses, and stays reachable after resize", async ({ page }) => {
  await page.goto("/");
  const panel = page.getByRole("complementary", { name: "Prototype controls" });
  const grip = page.getByRole("button", { name: "Move controller" });
  const deck = page.locator(".vertical-stack-viewport");
  const before = (await panel.boundingBox())!;
  const handle = (await grip.boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2 - 450, handle.y + handle.height / 2 + 180, { steps: 15 });
  await page.mouse.up();
  const moved = (await panel.boundingBox())!;
  expect(moved.x).toBeCloseTo(before.x - 450, 0);
  expect(moved.y).toBeCloseTo(before.y + 180, 0);
  await expect(deck).toHaveAttribute("data-center", "0");
  const depth = page.getByRole("slider", { name: "Depth", exact: true });
  await depth.focus();
  await depth.press("End");
  expect((await panel.boundingBox())!.x).toBeCloseTo(moved.x, 0);
  await page.getByRole("button", { name: "Collapse controller" }).click();
  await expect(depth).toBeHidden();
  expect((await panel.boundingBox())!.width).toBeLessThan(100);
  await expect(page.locator(".reference-display")).toBeVisible();
  await page.getByRole("button", { name: "Expand controller" }).click();
  await expect(depth).toHaveValue("45");
  await expect(deck).toHaveAttribute("data-center", "0");
  await grip.focus();
  const keyboardStart = (await panel.boundingBox())!;
  await grip.press("ArrowLeft");
  expect((await panel.boundingBox())!.x).toBeCloseTo(keyboardStart.x - 10, 0);
  await expect(deck).toHaveAttribute("data-center", "0");
  await page.setViewportSize({ width: 320, height: 568 });
  await expect.poll(() => panel.evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
  })).toBe(true);
  // Reopening near the lower/right edge cannot leave the sliders off-screen.
  await page.getByRole("button", { name: "Collapse controller" }).click();
  await grip.focus();
  for (let i = 0; i < 15; i++) await grip.press("Shift+ArrowDown");
  await page.getByRole("button", { name: "Expand controller" }).click();
  await expect.poll(() => panel.evaluate(el => el.getBoundingClientRect().bottom <= innerHeight)).toBe(true);
  await grip.press("Home");
  await page.screenshot({ path: "/tmp/flip-controller-mobile.png" });
  await page.getByRole("button", { name: "Collapse controller" }).click();
  await page.screenshot({ path: "/tmp/flip-controller-collapsed.png" });
});


test("neutral mode exposes and accepts gestures on cards beyond the old screen boundary", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("switch", { name: "Mockup" }).click();
  const stack = page.getByRole("slider", { name: "Stack", exact: true });
  await stack.focus();
  await stack.press("End");
  const depth = page.getByRole("slider", { name: "Depth", exact: true });
  await depth.focus();
  await depth.press("Home");
  const frame = (await page.locator(".reference-display").boundingBox())!;
  const rear = (await page.locator('[data-slot="3"]').boundingBox())!;
  const point = { x: rear.x + rear.width / 2, y: rear.y + rear.height - 12 };
  expect(point.y).toBeGreaterThan(frame.y + frame.height);
  // Hit testing proves this exposed section is painted and interactive, not
  // merely present in the DOM behind a clipping ancestor.
  expect(await page.evaluate(({x, y}) => !!document.elementFromPoint(x, y)?.closest('.vertical-stack-card'), point)).toBe(true);
  for (const selector of [".reference-display-wrapper", ".prototype-scene", ".reference-display", ".vertical-stack-viewport"])
    await expect(page.locator(selector)).toHaveCSS("overflow", "visible");
  await page.screenshot({ path: "/tmp/flip-unframed-stack.png" });
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.x, point.y - 150, { steps: 15 });
  await page.waitForTimeout(130);
  await page.mouse.up();
  await expect(page.locator(".vertical-stack-viewport")).toHaveAttribute("data-active-index", "1");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
});

test("device uses the original Figma asset and its exact image crop", async ({ page }) => {
  await page.goto("/");
  const shell = page.locator('.device-shell');
  const asset = shell.locator('img');
  await expect(asset).toHaveAttribute('src', '/figma/flex-window-source.png');
  await expect.poll(() => asset.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1920);
  const box = (await shell.boundingBox())!;
  const image = (await asset.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(564 / 640, 4);
  expect(image.width / box.width).toBeCloseTo(3.4043, 3);
  expect(image.height / box.height).toBeCloseTo(2, 3);
  expect((image.x - box.x) / box.width).toBeCloseTo(-1.2021, 3);
  expect((image.y - box.y) / box.height).toBeCloseTo(-0.5, 3);
  const screen = (await page.locator('.reference-display').boundingBox())!;
  expect((screen.x - box.x) / box.width).toBeCloseTo(31 / 564, 3);
  expect((screen.y - box.y) / box.height).toBeCloseTo(58 / 640, 3);
  await page.screenshot({ path: '/tmp/flip-figma-device.png' });
});


test("large mockup cards stay inside the screen while passing behind the camera mask", async ({ page }) => {
  await page.goto("/");
  const deck = page.locator('.vertical-stack-viewport');
  const stack = page.getByRole('slider', { name: 'Stack', exact: true });
  const depth = page.getByRole('slider', { name: 'Depth', exact: true });
  const checkClearance = async () => {
    const bounds = await page.evaluate(() => {
      const screen = document.querySelector('.reference-display')!.getBoundingClientRect();
      const device = document.querySelector('.device-shell')!.getBoundingClientRect();
      const cards = [...document.querySelectorAll('.vertical-stack-card')].map(el => el.getBoundingClientRect());
      const scale = screen.width / 474;
      return {
        top: (Math.min(...cards.map(r => r.top)) - screen.top) / scale,
        bottom: (screen.bottom - Math.max(...cards.map(r => r.bottom))) / scale,
        left: Math.min(...cards.map(r => r.left)) >= screen.left,
        right: Math.max(...cards.map(r => r.right)) <= screen.right,
      };
    });
    expect(bounds.top).toBeGreaterThan(0);
    expect(bounds.bottom).toBeGreaterThan(8);
    expect(bounds.left && bounds.right).toBe(true);
  };
  for (let layers = 1; layers <= 3; layers++) {
    await stack.focus();
    await stack.press('Home');
    for (let n = 1; n < layers; n++) await stack.press('ArrowRight');
    for (const tilt of ['Home', 'End']) {
      await depth.focus();
      await depth.press(tilt);
      const box = (await deck.boundingBox())!;
      await page.mouse.move(box.x + 237, box.y + 200);
      await page.mouse.down();
      for (const progress of [0, 0.25, 0.5, 0.75, 1, 0.5, 0, -0.5, -1]) {
        await page.mouse.move(box.x + 237, box.y + 200 - 235 * progress, { steps: 2 });
        await checkClearance();
      }
      await page.waitForTimeout(130);
      await page.mouse.up();
      await expect(deck).toHaveAttribute('data-moving', 'false');
    }
  }
  await expect(page.locator('.device-backdrop')).toBeVisible();
  await expect(page.locator('.reference-ambient img').first()).toHaveAttribute('src', '/figma/lunch-destination.png');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.screenshot({ path: '/tmp/flip-fitted-ambient.png' });
  await page.getByRole('switch', { name: 'Mockup' }).click();
  await expect(page.locator('.device-backdrop')).toHaveCount(0);
  await expect(page.locator('.vertical-stack-viewport')).toHaveCSS('overflow', 'visible');
});
