import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

// LETRA INVENTADA DE TESTE — escrita para a suíte, não é de nenhuma música real.
const require = createRequire(import.meta.url);
const L = require("../../lyrics.js");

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
  "[00:04.00]<00:04.00>outra <00:04.60>linha <00:05.20>cantada";

test("A1/A4 linha simples e metadados fora da letra", () => {
  const parsed = L.parseLrc(LRC_LINHAS);
  assert.equal(parsed.lines.length, 4);
  assert.equal(parsed.lines[0].t, 1);
  assert.equal(parsed.lines[0].text, "primeira linha inventada");
  assert.equal(parsed.meta.ti, "Faixa Inventada de Teste");
  assert.equal(parsed.meta.ar, "Artista Inventado");
});

test("A2 frações: centésimos, milésimos e sem fração", () => {
  const parsed = L.parseLrc("[00:03.50]a inventada\n[00:04.500]b inventada\n[00:05]c inventada");
  assert.deepEqual(parsed.lines.map((l) => l.t), [3.5, 4.5, 5]);
});

test("A3 vários carimbos na mesma linha geram entradas repetidas", () => {
  const parsed = L.parseLrc("[00:01.00][00:05.00]refrão inventado");
  assert.equal(parsed.lines.length, 2);
  assert.deepEqual(parsed.lines.map((l) => l.t), [1, 5]);
  assert.ok(parsed.lines.every((l) => l.text === "refrão inventado"));
});

test("A5 offset desloca e tempo negativo é clampado em 0", () => {
  assert.equal(L.parseLrc("[offset:+500]\n[00:01.00]linha inventada").lines[0].t, 1.5);
  assert.equal(L.parseLrc("[offset:-2500]\n[00:01.00]linha inventada").lines[0].t, 0);
});

test("A6 linhas fora de ordem saem ordenadas", () => {
  const parsed = L.parseLrc("[00:09.00]depois inventada\n[00:01.00]antes inventada");
  assert.deepEqual(parsed.lines.map((l) => l.text), ["antes inventada", "depois inventada"]);
});

test("A7 linha vazia com carimbo é pausa preservada", () => {
  const parsed = L.parseLrc("[00:01.00]canta inventada\n[00:04.00]\n[00:07.00]volta inventada");
  assert.equal(parsed.lines.length, 3);
  assert.equal(parsed.lines[1].text, "");
});

test("A8 texto puro vira plain, sem inventar tempos", () => {
  const parsed = L.parseLrc("linha solta inventada\noutra linha inventada");
  assert.equal(parsed.lines.length, 0);
  assert.deepEqual(parsed.plain, ["linha solta inventada", "outra linha inventada"]);
  assert.deepEqual(L.parsePlain("um inventado\n\n dois inventado \n"), ["um inventado", "dois inventado"]);
});

test("A9 lixo não lança exceção", () => {
  for (const bad of ["[99:99.99]x", "[abc]texto", "[00:01.00", "", "   ", null, undefined, 42]) {
    const parsed = L.parseLrc(bad);
    assert.ok(Array.isArray(parsed.lines));
  }
  assert.equal(L.parseLrc("[99:99.99]linha inventada").lines.length, 0);
});

test("A10 BOM, CRLF e espaços nas bordas", () => {
  const parsed = L.parseLrc("\uFEFF[00:01.00]linha inventada\r\n[00:02.00] outra inventada \r\n");
  assert.deepEqual(parsed.lines.map((l) => l.text), ["linha inventada", "outra inventada"]);
});

test("A11/A12 unicode preservado e HTML continua texto", () => {
  const parsed = L.parseLrc("[00:01.00]coração 🎵 inventado\n[00:02.00]<img src=x onerror=alert(1)>");
  assert.equal(parsed.lines[0].text, "coração 🎵 inventado");
  assert.match(parsed.lines[1].text, /<img/);
});

test("A13 tetos: muitas linhas e linha gigante são cortadas", () => {
  const many = Array.from({ length: 5000 }, (_, i) =>
    `[00:${String(i % 60).padStart(2, "0")}.00]linha inventada ${i}`).join("\n");
  assert.ok(L.parseLrc(many).lines.length <= L.MAX_LINES);
  const giant = L.parseLrc("[00:01.00]" + "palavra ".repeat(2000));
  assert.ok(giant.lines[0].text.length <= 500);
});

test("A14 tempos duplicados preservados; lineAt devolve a última", () => {
  const parsed = L.parseLrc("[00:02.00]primeira inventada\n[00:02.00]segunda inventada");
  assert.equal(parsed.lines.length, 2);
  assert.equal(L.lineAt(parsed.lines, 2), 1);
});

test("B1 palavra por palavra (enhanced LRC)", () => {
  const parsed = L.parseLrc(LRC_PALAVRAS);
  assert.deepEqual(
    parsed.lines[0].words.map((w) => [w.t, w.text]),
    [[1, "uma"], [1.5, "palavra"], [2, "por"], [2.5, "vez"]]
  );
  assert.equal(parsed.lines[0].text, "uma palavra por vez");
});

test("B2/B3 sem carimbo de palavra, words é null e linhas são independentes", () => {
  const parsed = L.parseLrc(LRC_PALAVRAS + "\n[00:07.00]linha comum inventada");
  assert.equal(parsed.lines[2].words, null);
  assert.ok(parsed.lines[0].words.length > 0);
});

test("B4 palavra fora de ordem é ordenada e nunca antes da linha", () => {
  const parsed = L.parseLrc("[00:05.00]<00:04.00>cedo <00:06.00>depois");
  assert.ok(parsed.lines[0].words.every((w) => w.t >= 5));
});

test("B5 pontuação e hífen ficam na palavra", () => {
  const parsed = L.parseLrc("[00:01.00]<00:01.00>coração, <00:01.50>bem-vindo");
  assert.deepEqual(parsed.lines[0].words.map((w) => w.text), ["coração,", "bem-vindo"]);
});

test("C1-C5 lineAt: antes, fronteira, depois, inválido", () => {
  const { lines } = L.parseLrc(LRC_LINHAS);
  assert.equal(L.lineAt(lines, 0.5), -1);
  assert.equal(L.lineAt(lines, 1), 0);
  assert.equal(L.lineAt(lines, 3.6), 1);
  assert.equal(L.lineAt(lines, 999), 3);
  assert.equal(L.lineAt(lines, NaN), -1);
  assert.equal(L.lineAt(lines, -1), -1);
  assert.equal(L.lineAt(lines, Infinity), -1);
  assert.equal(L.lineAt([], 1), -1);
});

test("C6 interpolação de palavra pelo comprimento da linha", () => {
  const line = { t: 2, text: "um dois tres quatro", words: null };
  assert.equal(L.wordAt(line, 2, 6, 12), 0);
  assert.ok(L.wordAt(line, 4, 6, 12) >= 1);
  assert.equal(L.wordAt(line, 5.9, 6, 12), 3);
  const times = L.wordTimes(line, 6, 12);
  assert.ok(times.every((w) => w.exact === false));
  assert.ok(times[3].end <= 6.001);
});

test("palavra exata usa carimbos reais", () => {
  const { lines } = L.parseLrc(LRC_PALAVRAS);
  assert.equal(L.wordAt(lines[0], 1.2, 4, 12), 0);
  assert.equal(L.wordAt(lines[0], 1.7, 4, 12), 1);
  assert.ok(L.wordTimes(lines[0], 4, 12).every((w) => w.exact === true));
});

test("limpeza de título mantém (Ao vivo) e tira feat./remaster", () => {
  assert.equal(
    L.cleanTitleForSearch("01 - Faixa Inventada (feat. Alguém) [Official Video]"),
    "Faixa Inventada"
  );
  assert.equal(L.cleanTitleForSearch("Faixa Inventada (Ao vivo)"), "Faixa Inventada (Ao vivo)");
  assert.equal(L.cleanTitleForSearch("Faixa Inventada - Single"), "Faixa Inventada");
});

test("pontuação de candidato: duração errada e instrumental rejeitam", () => {
  const wanted = { title: "Faixa Inventada de Teste", artist: "Artista Inventado", duration: 12 };
  const good = {
    trackName: "Faixa Inventada de Teste", artistName: "Artista Inventado",
    duration: 13, instrumental: false, syncedLyrics: LRC_LINHAS
  };
  assert.ok(L.scoreCandidate(good, wanted) >= 90);
  assert.equal(L.scoreCandidate({ ...good, duration: 300 }, wanted), -1);
  assert.equal(L.scoreCandidate({ ...good, instrumental: true }, wanted), -1);
  assert.ok(L.scoreCandidate({ ...good, trackName: "Outra Coisa" }, wanted) < 90);
});
