import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

// Aurora Player v3: biblioteca pessoal no aparelho (IndexedDB),
// downloads licenciados offline e service worker.

function wavBuffer(seconds = 6, freq = 440) {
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
    const value = Math.round(Math.sin((2 * Math.PI * freq * i) / rate) * 9000);
    buffer.writeInt16LE(value, 44 + i * 2);
  }
  return buffer;
}

async function openLibrary(page) {
  await page.locator("#btn-upload").click();
  await expect(page.locator("#library-panel")).toBeVisible();
}

async function addFiles(page, files) {
  await page.locator("#file-input").setInputFiles(files);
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
  await page.goto("/");
  await expect(page.locator(".cover.is-current")).toBeVisible();
});

test("biblioteca abre pelo +, explica o limite e adiciona 1 música que toca", async ({ page }) => {
  await openLibrary(page);
  await expect(page.locator("#btn-add-music")).toHaveText(/Adicionar músicas do aparelho/);
  await expect(page.locator("#library-panel")).toContainText("Apple Music");
  await expect(page.locator("#library-empty")).toBeVisible();
  await addFiles(page, {
    name: "Minha Faixa Teste.wav",
    mimeType: "audio/wav",
    buffer: wavBuffer(6)
  });
  await expect(page.locator("#library-status")).toContainText("salva neste aparelho");
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  await expect(page.locator("#dock-title")).toHaveText("Minha Faixa Teste");
  await expect(page.locator("body")).toHaveClass(/is-playing/);
  await expect
    .poll(() => page.evaluate(() => document.getElementById("file-audio").currentTime))
    .toBeGreaterThan(0.2);
  await expect(page.locator("#library-count")).toHaveText("1");
});

test("adiciona várias de uma vez, pula duplicada e recusa não-áudio", async ({ page }) => {
  await openLibrary(page);
  const one = { name: "Artista Um - Primeira.wav", mimeType: "audio/wav", buffer: wavBuffer(5, 392) };
  const two = { name: "Segunda Faixa.wav", mimeType: "audio/wav", buffer: wavBuffer(7, 523) };
  const fake = { name: "documento.mp3", mimeType: "audio/mpeg", buffer: Buffer.from("isto nao e audio") };
  await addFiles(page, [one, two, fake]);
  await expect(page.locator("#library-status")).toContainText("2 músicas salvas");
  await expect(page.locator("#library-status")).toContainText("Não entrou: documento.mp3");
  await expect(page.locator("#library-list .library-item")).toHaveCount(2);
  await expect(page.locator("#library-list")).toContainText("Primeira");
  await expect(page.locator("#library-list")).toContainText("Artista Um");
  // mesma música de novo: duplicada por nome+tamanho
  await addFiles(page, [one]);
  await expect(page.locator("#library-status")).toContainText("já estava na biblioteca");
  await expect(page.locator("#library-list .library-item")).toHaveCount(2);
});

test("música do aparelho persiste após reload e favorita também", async ({ page }) => {
  await openLibrary(page);
  await addFiles(page, {
    name: "Fica Guardada.wav",
    mimeType: "audio/wav",
    buffer: wavBuffer(6, 466)
  });
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  await page.locator('#library-list [data-lib-action="fav"]').click();
  await expect(page.locator('#library-list [data-lib-action="fav"]'))
    .toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator(".cover.is-current")).toBeVisible();
  await expect(page.locator("#library-count")).toHaveText("1");
  await openLibrary(page);
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  await expect(page.locator('#library-list [data-lib-action="fav"]'))
    .toHaveAttribute("aria-pressed", "true");
  await page.locator('#library-list [data-lib-action="play"]').click();
  await expect(page.locator("#dock-title")).toHaveText("Fica Guardada");
  await expect(page.locator("body")).toHaveClass(/is-playing/);
});

test("remover uma com desfazer, e remover todas com confirmação", async ({ page }) => {
  await openLibrary(page);
  await addFiles(page, [
    { name: "Sai Depois.wav", mimeType: "audio/wav", buffer: wavBuffer(5, 349) },
    { name: "Fica Mais.wav", mimeType: "audio/wav", buffer: wavBuffer(8, 587) }
  ]);
  await expect(page.locator("#library-list .library-item")).toHaveCount(2);
  await page.locator('#library-list .library-item[data-track-id] [data-lib-action="remove"]').first().click();
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  await expect(page.locator("#undo-bar")).toBeVisible();
  await page.locator("#btn-undo").click();
  await expect(page.locator("#library-list .library-item")).toHaveCount(2);
  await page.locator("#btn-clear-library").click();
  await expect(page.locator("#btn-clear-library")).toContainText("Confirmar");
  await page.locator("#btn-clear-library").click();
  await expect(page.locator("#library-list .library-item")).toHaveCount(0);
  await expect(page.locator("#library-empty")).toBeVisible();
  await page.reload();
  await expect(page.locator("#library-count")).toBeHidden();
});

test("MP3 real com ID3 entra com título e artista do arquivo", async ({ page }) => {
  await openLibrary(page);
  await addFiles(page, {
    name: "arquivo-qualquer.mp3",
    mimeType: "audio/mpeg",
    buffer: readFileSync("musicas/fluffing-a-duck.mp3")
  });
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  await expect(page.locator("#library-list")).toContainText("Fluffing a Duck");
  await expect(page.locator("#library-list")).toContainText("Kevin MacLeod");
});

test("service worker abre o app offline e a música salva toca sem internet", async ({ page, context }) => {
  await openLibrary(page);
  await addFiles(page, {
    name: "Offline Total.wav",
    mimeType: "audio/wav",
    buffer: wavBuffer(9, 440)
  });
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  await waitServiceWorker(page);
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator(".cover.is-current")).toBeVisible();
    await expect(page.locator("#offline-badge")).toBeVisible();
    await openLibrary(page);
    await expect(page.locator("#library-list .library-item")).toHaveCount(1);
    await page.locator('#library-list [data-lib-action="play"]').click();
    await expect(page.locator("#dock-title")).toHaveText("Offline Total");
    await expect
      .poll(() => page.evaluate(() => {
        const audio = document.getElementById("file-audio");
        return !audio.paused && audio.currentTime > 0.2;
      }))
      .toBe(true);
  } finally {
    await context.setOffline(false);
  }
});

test("licenciada baixada toca e faz seek offline; não baixada avisa", async ({ page, context }) => {
  test.setTimeout(90000);
  await openLibrary(page);
  const row = page.locator('#download-list .library-item[data-track-id="fluffing-a-duck"]');
  await row.locator('[data-lib-action="download"]').click();
  await expect(row.locator('[data-lib-action="remove-download"]')).toBeVisible({ timeout: 30000 });
  await expect(row).toContainText("Baixada · offline");
  await waitServiceWorker(page);
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator("#offline-badge")).toBeVisible();
    await openLibrary(page);
    const offlineRow = page.locator('#download-list .library-item[data-track-id="fluffing-a-duck"]');
    await expect(offlineRow).toContainText("Baixada · offline");
    await offlineRow.locator('[data-lib-action="play"]').click();
    await expect(page.locator("#dock-title")).toHaveText("Fluffing a Duck");
    await expect
      .poll(() => page.evaluate(() => {
        const audio = document.getElementById("file-audio");
        return !audio.paused && audio.currentTime > 0.2;
      }))
      .toBe(true);
    // seek offline dentro do arquivo baixado
    await page.evaluate(() => {
      const seek = document.getElementById("seek");
      seek.value = "500";
      seek.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect
      .poll(() => page.evaluate(() => document.getElementById("file-audio").currentTime))
      .toBeGreaterThan(20);
    // licenciada NÃO baixada: avisa e não finge tocar
    const other = page.locator('#download-list .library-item[data-track-id="carefree"]');
    await expect(other.locator('[data-lib-action="download"]')).toBeDisabled();
    await other.locator('[data-lib-action="play"]').click();
    await expect(page.locator("#live-status")).toContainText("ainda não está salva");
    await expect(page.locator("body")).not.toHaveClass(/is-playing/);
  } finally {
    await context.setOffline(false);
  }
});

test("remover download volta ao estado baixar", async ({ page }) => {
  test.setTimeout(90000);
  await openLibrary(page);
  const row = page.locator('#download-list .library-item[data-track-id="investigations"]');
  await row.locator('[data-lib-action="download"]').click();
  await expect(row.locator('[data-lib-action="remove-download"]')).toBeVisible({ timeout: 30000 });
  await row.locator('[data-lib-action="remove-download"]').click();
  await expect(row.locator('[data-lib-action="download"]')).toBeVisible();
  await expect(page.locator("#undo-bar")).toBeVisible();
  await page.locator("#btn-undo").click();
  await expect(row.locator('[data-lib-action="remove-download"]')).toBeVisible();
});

test("biblioteca acessível: axe sem violações graves e alvos de 44px", async ({ page }) => {
  await openLibrary(page);
  await addFiles(page, {
    name: "Acessivel.wav",
    mimeType: "audio/wav",
    buffer: wavBuffer(5, 415)
  });
  await expect(page.locator("#library-list .library-item")).toHaveCount(1);
  const results = await new AxeBuilder({ page }).include("#library-panel").analyze();
  const serious = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious"
  );
  expect(serious).toEqual([]);
  const small = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("#library-panel button"))
      .filter((btn) => btn.offsetParent !== null)
      .map((btn) => ({ label: btn.getAttribute("aria-label") || btn.textContent, h: btn.getBoundingClientRect().height }))
      .filter((item) => item.h < 44);
  });
  expect(small).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.locator("#library-panel")).toBeHidden();
  await page.keyboard.press("b");
  await expect(page.locator("#library-panel")).toBeVisible();
});
