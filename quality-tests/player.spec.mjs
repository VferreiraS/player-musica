import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("carrega com capa, letra, relógio e dock", async ({ page }) => {
  await expect(page).toHaveTitle(/Aurora Player/);
  await expect(page.locator(".cover.is-current")).toBeVisible();
  await expect(page.locator("#lyric-current .word").first()).toBeVisible();
  await expect(page.locator("#clock-time")).not.toHaveText("--:--");
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
});

test("play e pause alternam o estado", async ({ page }) => {
  await page.locator("#btn-play").click();
  await expect(page.locator("body")).toHaveClass(/is-playing/);
  await expect(page.locator("#btn-play")).toHaveAttribute("aria-label", "Pausar");
  await page.waitForTimeout(1600);
  await expect(page.locator("#time-current")).not.toHaveText("0:00");
  await expect(page.locator("#lyric-current .word.now")).toHaveCount(1);
  await page.locator("#btn-play").click();
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
});

test("próxima e anterior trocam a faixa", async ({ page }) => {
  await page.locator("#btn-next").click();
  await expect(page.locator("#dock-title")).toHaveText("Maré Baixa");
  await page.locator("#btn-prev").click();
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
});

test("busca filtra e seleciona", async ({ page }) => {
  await page.locator("#search").fill("neon");
  await expect(page.locator(".search-item")).toHaveCount(1);
  await page.locator(".search-item").click();
  await expect(page.locator("#dock-title")).toHaveText("Cidade em Neon");
});

test("painel de estilo muda visual, layout e tema", async ({ page }) => {
  await page.locator("#btn-style").click();
  await expect(page.locator("#style-panel")).toBeVisible();
  await page.locator('[data-style-option="cinematic"]').click();
  await expect(page.locator("body")).toHaveAttribute("data-style", "cinematic");
  await page.locator('[data-layout-option="lyric"]').click();
  await expect(page.locator("body")).toHaveAttribute("data-layout", "lyric");
  await page.locator('[data-theme="ocean"]').click();
  const accent = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()
  );
  expect(accent).toBe("#2fb9ff");
});

test("teclado: espaço toca e seta troca", async ({ page }) => {
  await page.locator("body").click({ position: { x: 20, y: 300 } });
  await page.keyboard.press(" ");
  await expect(page.locator("body")).toHaveClass(/is-playing/);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#dock-title")).toHaveText("Maré Baixa");
});

test("mobile sem rolagem horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.locator(".dock")).toBeVisible();
});
