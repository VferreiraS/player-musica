import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Legenda karaokê (v3.2): busca LRCLIB 100% mockada, sem rede real.
// LETRA INVENTADA DE TESTE — escrita para a suíte, não é de nenhuma música real.

const LRC_LINHAS = [
  "[ti:Faixa Inventada de Teste]",
  "[ar:Artista Inventado]",
  "[00:01.00]primeira linha inventada",
  "[00:03.50]segunda linha do teste",
  "[00:06.00]terceira linha aqui",
  "[00:09.00]quarta e última linha"
].join("\n");

const LRC_PALAVRAS =
  "[00:01.00]<00:01.00>uma <00:01.50>palavra <00:02.00>por <00:02.50>vez\n" +
  "[00:04.00]<00:04.00>outra <00:04.60>linha <00:05.20>cantada\n" +
  "[00:07.00]terceira linha aqui";

function wavBuffer(seconds = 12, freq = 440) {
  const rate = 8000;
  const samples = Math.floor(rate * seconds);
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + samples * 2, 4);
  buffer.write("WAVEfmt ", 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(rate, 24);
  buffer.writeUInt32LE(rate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) {
    buffer.writeInt16LE(Math.round(Math.sin((2 * Math.PI * freq * i) / rate) * 9000), 44 + i * 2);
  }
  return buffer;
}

const API_RE = /lrclib\.net/;

// Trava anti-rede-real: fora de 127.0.0.1, só a API mockada passa.
async function travarRede(page, falhas) {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1" || API_RE.test(url.href)) {
      return route.fallback();
    }
    falhas.push(url.href);
    return route.abort("blockedbyclient");
  });
}

// handler(url) -> {status, body, delayMs} | null (404)
async function mockLrclib(page, handler) {
  const pedidos = [];
  await page.route(API_RE, async (route) => {
    const url = route.request().url();
    pedidos.push(url);
    const answer = handler ? handler(url) : null;
    if (answer && answer.delayMs) {
      await new Promise((resolve) => setTimeout(resolve, answer.delayMs));
    }
    if (!answer) {
      await route.fulfill({
        status: 404, contentType: "application/json",
        body: JSON.stringify({ name: "TrackNotFound" })
      });
      return;
    }
    await route.fulfill({
      status: answer.status || 200,
      contentType: "application/json",
      body: typeof answer.body === "string" ? answer.body : JSON.stringify(answer.body)
    });
  });
  return pedidos;
}

function record(overrides = {}) {
  return {
    id: 1234567,
    trackName: "Faixa Inventada de Teste",
    artistName: "Artista Inventado",
    duration: 12,
    instrumental: false,
    plainLyrics: "primeira linha inventada\nsegunda linha do teste",
    syncedLyrics: LRC_LINHAS,
    ...overrides
  };
}

async function uploadFaixa(page, name = "Artista Inventado - Faixa Inventada de Teste.wav") {
  await page.locator("#btn-upload").click();
  await expect(page.locator("#library-panel")).toBeVisible();
  await page.locator("#file-input").setInputFiles({
    name, mimeType: "audio/wav", buffer: wavBuffer(12)
  });
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  await page.locator("#btn-close-library").click();
  // importação toca sozinha: pausa para o tempo ficar determinístico
  await expect(page.locator("body")).toHaveClass(/is-playing/);
  await page.locator("#btn-play").click();
  await expect(page.locator("body")).not.toHaveClass(/is-playing/);
}

async function aceitarConsentimento(page) {
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "consent");
  await expect(page.locator("#lyric-consent")).toBeVisible();
  await expect(page.locator("#lyric-consent")).toContainText("título, o artista e a duração");
  await page.locator("#btn-lyric-consent-yes").click();
}

async function irPara(page, segundos) {
  await page.evaluate((t) => {
    const audio = document.getElementById("file-audio");
    audio.currentTime = t;
    audio.dispatchEvent(new Event("seeked"));
    audio.dispatchEvent(new Event("timeupdate"));
  }, segundos);
}

async function waitServiceWorker(page) {
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (!registration.active) {
      await new Promise((resolve) => {
        const worker = registration.installing || registration.waiting;
        if (!worker) { resolve(); return; }
        worker.addEventListener("statechange", () => {
          if (worker.state === "activated") { resolve(); }
        });
      });
    }
  });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true);
  await expect(page.locator(".cover.is-current")).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (err) => { throw err; });
  await page.goto("/");
  await expect(page.locator(".cover.is-current")).toBeVisible();
});

test("opt-in antes da 1ª busca; depois karaokê sincroniza linha e palavra", async ({ page }) => {
  const falhas = [];
  await travarRede(page, falhas);
  const pedidos = await mockLrclib(page, () => ({ body: record({ syncedLyrics: LRC_PALAVRAS }) }));
  await uploadFaixa(page);
  // sem permissão, zero requisição
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "consent");
  expect(pedidos).toEqual([]);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  await expect(page.locator("#lyric-source")).toHaveText("Letra via LRCLIB");
  expect(pedidos.length).toBe(1);
  const url = new URL(pedidos[0]);
  expect(url.hostname).toBe("lrclib.net");
  expect(url.searchParams.get("track_name")).toBe("Faixa Inventada de Teste");
  expect(url.searchParams.get("artist_name")).toBe("Artista Inventado");
  expect(Number(url.searchParams.get("duration"))).toBe(12);
  expect(pedidos[0]).not.toContain(".wav");

  await irPara(page, 0.5);
  await expect(page.locator("#lyric-current")).not.toContainText("uma palavra");
  await irPara(page, 1.2);
  await expect(page.locator("#lyric-current")).toContainText("uma palavra por vez");
  await expect(page.locator("#lyric-current .word.now")).toHaveCount(1);
  await expect(page.locator("#lyric-current .word.now")).toHaveText("uma");
  await irPara(page, 1.7);
  await expect(page.locator("#lyric-current .word.now")).toHaveText("palavra");
  await expect(page.locator("#lyric-current .word.done")).toHaveCount(1);
  await irPara(page, 4.3);
  await expect(page.locator("#lyric-current")).toContainText("outra linha cantada");
  await expect(page.locator("#lyric-prev")).toHaveText("uma palavra por vez");
  await expect(page.locator("#lyric-next")).toHaveText("terceira linha aqui");
  // seek para trás reposiciona sem resíduo
  await irPara(page, 1.2);
  await expect(page.locator("#lyric-current .word.now")).toHaveText("uma");
  await expect(page.locator("#lyric-current .word.done")).toHaveCount(0);
  expect(falhas).toEqual([]);
});

test("sem carimbo de palavra, destaque interpola e é rotulado como estimado", async ({ page }) => {
  await mockLrclib(page, () => ({ body: record() }));
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  await expect(page.locator("#lyric-status")).toContainText("palavra estimada");
  await irPara(page, 2.2);
  await expect(page.locator("#lyric-current")).toContainText("primeira linha inventada");
  await expect(page.locator("#lyric-current .word.now")).toHaveCount(1);
  const atual = await page.locator("#lyric-current .word.now").textContent();
  expect(["linha", "inventada"]).toContain(atual);
});

test("só letra simples: sincronia aproximada com selo", async ({ page }) => {
  await mockLrclib(page, () => ({ body: record({ syncedLyrics: null }) }));
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "plain");
  await expect(page.locator("#lyric-status")).toHaveText("Sincronia aproximada");
  await irPara(page, 1);
  await expect(page.locator("#lyric-current")).toContainText("primeira linha inventada");
});

test("instrumental, sem letra e duração errada são estados honestos", async ({ page }) => {
  let modo = "instrumental";
  await mockLrclib(page, (url) => {
    if (url.includes("/api/search")) { return { body: [] }; }
    if (modo === "instrumental") { return { body: record({ instrumental: true, syncedLyrics: null, plainLyrics: null }) }; }
    if (modo === "duracao") { return { body: record({ duration: 300 }) }; }
    return null;
  });
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "instrumental");
  await expect(page.locator("#lyric-current")).toContainText("instrumental");
  await expect(page.locator("#lyric-current .word.now")).toHaveCount(0);

  modo = "nada";
  await page.locator("#btn-style").click();
  await page.locator("#btn-clear-lyrics").click();
  await page.locator("#btn-close-panel").click();
  await page.locator("#btn-lyric-action").click();
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "empty");
  await expect(page.locator("#lyric-current")).toContainText("Não encontrei a letra");

  modo = "duracao";
  await page.locator("#btn-lyric-action").click();
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "empty");
  await expect(page.locator("#lyric-current")).not.toContainText("primeira linha inventada");
});

test("erro do provedor não trava e tentar de novo refaz uma busca", async ({ page }) => {
  let falhar = true;
  const pedidos = await mockLrclib(page, () =>
    falhar ? { status: 500, body: { name: "ErroInventado" } } : { body: record() });
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "error");
  await expect(page.locator("#btn-lyric-action")).toHaveText("Tentar de novo");
  const antes = pedidos.length;
  falhar = false;
  await page.locator("#btn-lyric-action").click();
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  expect(pedidos.length).toBe(antes + 1);
});

test("letra maliciosa entra como texto, nunca como HTML", async ({ page }) => {
  const maliciosa = "[00:01.00]<img src=x onerror=\"window.__xss=1\"> linha inventada\n" +
    "[00:04.00]segunda linha do teste";
  await mockLrclib(page, () => ({ body: record({ syncedLyrics: maliciosa }) }));
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  await irPara(page, 1.5);
  await expect(page.locator("#lyrics img")).toHaveCount(0);
  await expect(page.locator("#lyrics script")).toHaveCount(0);
  expect(await page.evaluate(() => window.__xss)).toBeUndefined();
  await expect(page.locator("#lyric-current")).toContainText("linha inventada");
});

test("demo e licenciada instrumental nunca buscam fora", async ({ page }) => {
  const pedidos = await mockLrclib(page, () => ({ body: record() }));
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  await expect(page.locator("#lyric-source")).toContainText("Letra original");
  await page.goto("/?faixa=sneaky-snitch");
  await expect(page.locator("#dock-title")).toHaveText("Sneaky Snitch");
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "instrumental");
  await expect(page.locator("#lyric-status")).toContainText("Instrumental");
  expect(pedidos).toEqual([]);
});

test("cache local: segunda abertura sem rede e apagar letras salvas", async ({ page }) => {
  const pedidos = await mockLrclib(page, () => ({ body: record() }));
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  expect(pedidos.length).toBe(1);
  await page.reload();
  await expect(page.locator(".cover.is-current")).toBeVisible();
  await page.locator("#btn-upload").click();
  await page.locator('#library-list [data-lib-action="play"]').click();
  await page.locator("#btn-close-library").click();
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  expect(pedidos.length).toBe(1);
  // apagar: some da tela e não rebusca sozinho
  await page.locator("#btn-style").click();
  await page.locator("#btn-clear-lyrics").click();
  await page.locator("#btn-close-panel").click();
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "empty");
  expect(pedidos.length).toBe(1);
});

test("offline com cache mostra a letra salva; sem cache avisa", async ({ page, context }) => {
  const pedidos = await mockLrclib(page, () => ({ body: record() }));
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  await waitServiceWorker(page);
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator(".cover.is-current")).toBeVisible();
    await page.locator("#btn-upload").click();
    await page.locator('#library-list [data-lib-action="play"]').click();
    await page.locator("#btn-close-library").click();
    await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "offline-cached");
    await expect(page.locator("#lyric-status")).toHaveText("Letra salva neste aparelho");
    expect(pedidos.length).toBe(1);
  } finally {
    await context.setOffline(false);
  }
});

test("desligar no CC esconde, não busca, persiste; tecla C religa", async ({ page }) => {
  const pedidos = await mockLrclib(page, () => ({ body: record() }));
  const cc = page.locator("#btn-captions");
  await expect(cc).toHaveAttribute("aria-pressed", "true");
  const box = await cc.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await cc.click();
  await expect(cc).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#lyrics")).toBeHidden();
  await uploadFaixa(page);
  expect(pedidos).toEqual([]);
  await page.reload();
  await expect(page.locator(".cover.is-current")).toBeVisible();
  await expect(page.locator("#btn-captions")).toHaveAttribute("aria-pressed", "false");
  await page.locator("body").click({ position: { x: 20, y: 300 } });
  await page.keyboard.press("c");
  await expect(page.locator("#btn-captions")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#lyrics")).toBeVisible();
});

test("troca rápida de faixa descarta resposta atrasada", async ({ page }) => {
  await mockLrclib(page, () => ({ body: record(), delayMs: 900 }));
  await uploadFaixa(page);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "loading");
  await page.locator("#btn-next").click();
  await expect(page.locator("#dock-title")).not.toHaveText("Faixa Inventada de Teste");
  await page.waitForTimeout(1300);
  await expect(page.locator("#lyric-current")).not.toContainText("primeira linha inventada");
});

test("CSP libera só o LRCLIB e axe sem violações graves nos estados", async ({ page }) => {
  await mockLrclib(page, () => ({ body: record() }));
  const csp = await page.evaluate(() =>
    document.querySelector('meta[http-equiv="Content-Security-Policy"]').content);
  expect(csp).toContain("connect-src 'self' https://lrclib.net");
  expect(csp).not.toContain("connect-src 'self' https:;");
  async function grave() {
    const results = await new AxeBuilder({ page }).analyze();
    return results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  }
  expect(await grave()).toEqual([]);
  await uploadFaixa(page);
  await expect(page.locator("#lyric-consent")).toBeVisible();
  expect(await grave()).toEqual([]);
  await aceitarConsentimento(page);
  await expect(page.locator("#lyrics")).toHaveAttribute("data-state", "ready");
  await irPara(page, 2);
  expect(await grave()).toEqual([]);
  // linha/palavra nunca vão para região viva
  await expect(page.locator("#lyrics")).not.toHaveAttribute("aria-live", /polite|assertive/);
  await expect(page.locator("#lyric-current")).toContainText("primeira linha inventada");
});
