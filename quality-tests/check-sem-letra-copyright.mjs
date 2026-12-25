// Guarda anti-copyright: nenhuma letra comercial entra no repo.
// Falha se houver arquivo .lrc/.srt/.ttml, snapshot JSON de provedor,
// campo de letra fora da allowlist, ou letra embutida nova no app.js
// além das demos originais, textos de clima licenciados e UPLOAD_LYRICS.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const ALLOW_FIELD_FILES = new Set([
  "app.js",
  "lyrics.js",
  "quality-tests/legendas.spec.mjs",
  "quality-tests/unit/legendas-parser.mjs",
  "quality-tests/check-sem-letra-copyright.mjs"
]);
// 6 demos originais + 8 textos de clima Kevin MacLeod + UPLOAD_LYRICS (vazia)
const MAX_EMBEDDED_LYRICS = 15;

let files;
try {
  files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8"
  }).split("\n").filter(Boolean);
} catch {
  files = [];
}

const problems = [];
for (const file of files) {
  if (/\.(lrc|srt|ttml)$/i.test(file)) {
    problems.push(`${file}: arquivo de legenda versionado é proibido`);
    continue;
  }
  if (!/\.(js|mjs|json|html|md)$/i.test(file)) { continue; }
  let text;
  try { text = readFileSync(file, "utf8"); } catch { continue; }
  if (/\.json$/i.test(file) && /syncedLyrics|plainLyrics/.test(text)) {
    problems.push(`${file}: snapshot de resposta de provedor de letras é proibido`);
  }
  if (/syncedLyrics|plainLyrics/.test(text) && !ALLOW_FIELD_FILES.has(file)) {
    problems.push(`${file}: campo de letra fora da allowlist (mock inventado mora no spec)`);
  }
  if ((file === "quality-tests/legendas.spec.mjs" ||
       file === "quality-tests/unit/legendas-parser.mjs") &&
      /syncedLyrics|plainLyrics/.test(text) &&
      !text.includes("LETRA INVENTADA DE TESTE")) {
    problems.push(`${file}: fixture de letra sem a marca LETRA INVENTADA DE TESTE`);
  }
}

try {
  const app = readFileSync("app.js", "utf8");
  const embedded = (app.match(/lyrics:\s*\[/g) || []).length +
    (app.match(/var UPLOAD_LYRICS = \[/g) || []).length;
  if (embedded > MAX_EMBEDDED_LYRICS) {
    problems.push(
      `app.js: ${embedded} blocos de letra embutida (teto ${MAX_EMBEDDED_LYRICS}); ` +
      "letra nova só se for original/licenciada e atualizando esta guarda de propósito"
    );
  }
} catch { /* app.js ausente: outros testes pegam */ }

if (problems.length) {
  console.error("Guarda anti-copyright REPROVOU:");
  for (const problem of problems) { console.error(" - " + problem); }
  process.exit(1);
}
console.log("Guarda anti-copyright OK: nenhuma letra comercial no repo.");
