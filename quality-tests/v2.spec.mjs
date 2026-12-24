import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Aurora Player v2: gestos dos cards, favoritos, flip, menu, filtro,
// faixas licenciadas e acessibilidade dos estados novos.

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator(".cover.is-current")).toBeVisible();
});

async function dragCard(page, dx) {
  const box = await page.locator(".cover.is-current").boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + dx * 0.35, cy);
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(cx + dx * (0.35 + (0.65 * i) / 12), cy);
    await page.waitForTimeout(24);
  }
  await page.mouse.up();
}

test("swipe/arrastar troca de faixa e arrasto curto volta sem tocar", async ({ page }) => {
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
  await dragCard(page, -230);
  await expect(page.locator("#dock-title")).toHaveText("Maré Baixa");
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
  await dragCard(page, 230);
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
  // arrasto curto: snap de volta, sem play fantasma
  await dragCard(page, -40);
  await page.waitForTimeout(600);
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
});

test("tilt e glare respondem ao mouse e resetam ao sair", async ({ page }) => {
  const box = await page.locator(".cover.is-current").boundingBox();
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.3);
  await expect
    .poll(async () =>
      page.locator(".cover.is-current").evaluate((el) => el.dataset.tilting)
    )
    .toBe("true");
  await expect
    .poll(async () =>
      page
        .locator(".cover.is-current .card-glare")
        .evaluate((el) => Number(el.style.opacity))
    )
    .toBeGreaterThan(0.2);
  await page.mouse.move(10, 850);
  await expect
    .poll(async () =>
      page.locator(".cover.is-current").evaluate((el) => el.dataset.tilting)
    )
    .toBe("false");
});

test("reduced-motion desliga tilt e glare", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const box = await page.locator(".cover.is-current").boundingBox();
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.3);
  await page.waitForTimeout(500);
  const tilting = await page
    .locator(".cover.is-current")
    .evaluate((el) => el.dataset.tilting);
  expect(tilting).not.toBe("true");
  const transform = await page
    .locator(".cover.is-current .card-tilt")
    .evaluate((el) => el.style.transform);
  expect(transform).toContain("rotateX(0deg)");
});

test("dois toques favorita, persiste após reload e não mexe no play", async ({ page }) => {
  const box = await page.locator(".cover.is-current").boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.click(cx, cy);
  await page.waitForTimeout(70);
  await page.mouse.click(cx, cy);
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cover.is-current")).toHaveClass(/is-fav/);
  await page.waitForTimeout(500);
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
  const saved = await page.evaluate(() => localStorage.getItem("aurora-favorites-v1"));
  expect(JSON.parse(saved)).toContain("aurora");
  await page.reload();
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "true");
  // dois toques de novo desfavorita
  const box2 = await page.locator(".cover.is-current").boundingBox();
  await page.mouse.click(box2.x + box2.width / 2, box2.y + box2.height / 2);
  await page.waitForTimeout(70);
  await page.mouse.click(box2.x + box2.width / 2, box2.y + box2.height / 2);
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "false");
});

test("botão coração e tecla F alternam favorito", async ({ page }) => {
  await page.locator("#btn-fav").click();
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("f");
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("f");
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "true");
});

test("flip mostra o verso e Esc desvira", async ({ page }) => {
  await page.locator("#btn-flip").click();
  await expect(page.locator(".cover.is-current")).toHaveClass(/is-flipped/);
  await expect(page.locator("#btn-flip")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cover.is-current .card-back")).toContainText("Aurora de Domingo");
  await page.keyboard.press("Escape");
  await expect(page.locator(".cover.is-current")).not.toHaveClass(/is-flipped/);
  await page.keyboard.press("i");
  await expect(page.locator(".cover.is-current")).toHaveClass(/is-flipped/);
});

test("pressionar e segurar abre o menu rápido; Esc fecha e devolve o foco", async ({ page }) => {
  const box = await page.locator(".cover.is-current").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(page.locator("#card-menu")).toBeVisible({ timeout: 3000 });
  await page.mouse.up();
  await expect(page.locator("#card-menu")).toBeVisible();
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(page.locator("#card-menu")).toBeHidden();
  const focused = await page.evaluate(() => document.activeElement.className);
  expect(focused).toContain("cover-main");
});

test("menu pelo botão e tecla M; item Favoritar funciona", async ({ page }) => {
  await page.locator("#btn-card-menu").click();
  await expect(page.locator("#card-menu")).toBeVisible();
  await page.locator('[data-menu="fav"]').click();
  await expect(page.locator("#card-menu")).toBeHidden();
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("m");
  await expect(page.locator("#card-menu")).toBeVisible();
  await expect(page.locator('[data-menu="fav"]')).toHaveText("Tirar das favoritas");
  await page.keyboard.press("Escape");
});

test("filtro de favoritas limita carrossel, busca e próxima", async ({ page }) => {
  // sem favoritas: não liga e avisa
  await page.locator("#btn-fav-filter").click();
  await expect(page.locator("#btn-fav-filter")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#live-status")).toContainText("Nenhuma favorita");
  // favorita Aurora e Cidade em Neon
  await page.locator("#btn-fav").click();
  await page.locator("#search").fill("neon");
  await page.locator(".search-item").click();
  await expect(page.locator("#dock-title")).toHaveText("Cidade em Neon");
  await page.locator("#btn-fav").click();
  await page.locator("#btn-fav-filter").click();
  await expect(page.locator("#btn-fav-filter")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cover:not([hidden])")).toHaveCount(2);
  // próxima dentro do filtro alterna entre as duas
  await page.locator("#btn-next").click();
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
  await page.locator("#btn-next").click();
  await expect(page.locator("#dock-title")).toHaveText("Cidade em Neon");
  // busca dentro do filtro não acha não-favorita
  await page.locator("#search").fill("maré");
  await expect(page.locator(".search-empty")).toBeVisible();
  await page.keyboard.press("Escape");
  // desfavoritar as duas desliga o filtro sozinho
  await page.locator("#btn-fav").click();
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
  await page.locator("#btn-fav").click();
  await expect(page.locator("#btn-fav-filter")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".cover:not([hidden])")).toHaveCount(14);
});

test("faixas licenciadas presentes, com crédito no verso e tocando", async ({ page }) => {
  await expect(page.locator('.cover[data-kind="licensed"]')).toHaveCount(8);
  await page.goto("/?faixa=sneaky-snitch");
  await expect(page.locator("#dock-title")).toHaveText("Sneaky Snitch");
  await expect(page.locator("#dock-artist")).toHaveText("Kevin MacLeod");
  await page.locator("#btn-flip").click();
  const back = page.locator(".cover.is-current .card-back");
  await expect(back).toContainText("Music: Sneaky Snitch by Kevin MacLeod (incompetech.com)");
  await expect(back).toContainText("CC BY 4.0");
  await expect(back).toContainText("128 kbps");
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    document.getElementById("file-audio").muted = true;
  });
  await page.locator("#btn-play").click();
  await expect(page.locator("body")).toHaveClass(/is-playing/);
  await expect
    .poll(async () =>
      page.evaluate(() => document.getElementById("file-audio").currentTime)
    )
    .toBeGreaterThan(0.3);
  // seek no arquivo
  await page.evaluate(() => {
    const seek = document.getElementById("seek");
    seek.value = "500";
    seek.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect
    .poll(async () =>
      page.evaluate(() => document.getElementById("file-audio").currentTime)
    )
    .toBeGreaterThan(40);
  await page.locator("#btn-play").click();
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
});

test("link compartilhado inválido não quebra nem reflete", async ({ page }) => {
  await page.goto("/?faixa=%3Cscript%3Ealert(1)%3C/script%3E");
  await expect(page.locator("#dock-title")).toHaveText("Aurora de Domingo");
  await expect(page.locator("body")).not.toContainText("alert(1)");
});

test("espaço com botão focado não dispara play em dobro", async ({ page }) => {
  await page.locator("#btn-fav").focus();
  await page.keyboard.press(" ");
  await expect(page.locator("#btn-fav")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
  // Enter no card focado toca uma vez só
  await page.locator(".cover.is-current .cover-main").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("body")).toHaveClass(/is-playing/);
});

test("alvos novos têm pelo menos 44px", async ({ page }) => {
  for (const sel of ["#btn-fav", "#btn-flip", "#btn-card-menu", "#btn-fav-filter"]) {
    const box = await page.locator(sel).boundingBox();
    expect(box.width, sel).toBeGreaterThanOrEqual(44);
    expect(box.height, sel).toBeGreaterThanOrEqual(44);
  }
});

test("axe: zero violações graves no inicial, verso e menu", async ({ page }) => {
  async function grave() {
    const results = await new AxeBuilder({ page }).analyze();
    return results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
  }
  expect(await grave()).toEqual([]);
  await page.locator("#btn-flip").click();
  await page.waitForTimeout(750);
  expect(await grave()).toEqual([]);
  await page.keyboard.press("Escape");
  await page.locator("#btn-card-menu").click();
  await expect(page.locator("#card-menu")).toBeVisible();
  expect(await grave()).toEqual([]);
});

test("privacidade e créditos no painel, com links clicáveis", async ({ page }) => {
  await page.locator("#btn-style").click();
  const bloco = page.locator("#privacy-block");
  await expect(bloco).toBeVisible();
  await expect(bloco).toContainText("Tudo fica no seu aparelho");
  await expect(bloco).toContainText("não usa cookies nem rastreadores");
  await expect(bloco).toContainText("revisão jurídica pendente");
  const licenca = bloco.getByRole("link", { name: /CC BY 4\.0/ });
  await expect(licenca).toHaveAttribute("href", "https://creativecommons.org/licenses/by/4.0/");
  await expect(licenca).toHaveAttribute("rel", /noopener/);
  await expect(bloco.getByRole("link", { name: /issues do GitHub/ })).toHaveAttribute(
    "href",
    "https://github.com/VferreiraS/player-musica/issues"
  );
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.filter((v) => v.impact === "critical" || v.impact === "serious")
  ).toEqual([]);
});

test("verso da licenciada tem link clicável da licença e da fonte", async ({ page }) => {
  await page.goto("/?faixa=sneaky-snitch");
  await page.locator("#btn-flip").click();
  const back = page.locator(".cover.is-current .card-back");
  const licenca = back.getByRole("link", { name: /creativecommons\.org\/licenses\/by\/4\.0/ });
  await expect(licenca).toBeVisible();
  await expect(licenca).toHaveAttribute("href", "https://creativecommons.org/licenses/by/4.0/");
  await expect(licenca).toHaveAttribute("tabindex", "0");
  await expect(back.getByRole("link", { name: /incompetech\.com/ })).toHaveAttribute(
    "href",
    /incompetech\.com/
  );
  // Clicar no link não toca/pausa nem favorita: abre nova aba.
  await expect(licenca).toHaveAttribute("target", "_blank");
  // O clique abre nova aba (a URL externa pode não carregar no ambiente de
  // teste sem rede; o destino já foi conferido no href acima).
  const popupPromise = page.waitForEvent("popup", { timeout: 5000 }).catch(() => null);
  await licenca.click();
  const popup = await popupPromise;
  expect(popup).not.toBeNull();
  await popup.close();
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
  await page.keyboard.press("Escape");
  // Verso fechado volta a aria-hidden: confere o tabindex por seletor CSS.
  await expect(back.locator('a[href*="creativecommons.org"]')).toHaveAttribute("tabindex", "-1");
});
