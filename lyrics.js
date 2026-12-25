"use strict";

/* Aurora Player — legenda karaokê: funções puras (sem DOM, sem rede).
   Parser LRC por linha e palavra (Enhanced LRC), busca por tempo e
   pontuação de candidatos. A letra buscada é dado de terceiro: aqui ela
   só vira texto limpo e limitado; a renderização usa textContent. */

var LYRICS_MAX_INPUT = 200000;
var LYRICS_MAX_LINES = 500;
var LYRICS_MAX_LINE_CHARS = 500;
var LYRICS_MAX_WORDS = 80;

function cleanLyricText(value, max) {
  var text = String(value == null ? "" : value).split("").filter(function (ch) {
    var code = ch.charCodeAt(0);
    return code > 31 && code !== 127 && !(code >= 0x200b && code <= 0x200f) &&
      !(code >= 0x202a && code <= 0x202e) && !(code >= 0x2066 && code <= 0x2069) &&
      code !== 0xfeff;
  }).join("").replace(/\s+/g, " ").trim();
  return text.slice(0, max || LYRICS_MAX_LINE_CHARS);
}

function parseTimestamp(minutes, seconds, fraction) {
  var m = Number(minutes);
  var s = Number(seconds);
  if (!isFinite(m) || !isFinite(s) || m < 0 || s < 0 || s >= 60) { return null; }
  var frac = 0;
  if (fraction) {
    frac = Number("0." + fraction);
    if (!isFinite(frac)) { return null; }
  }
  return m * 60 + s + frac;
}

/* Extrai palavras com carimbo <mm:ss.xx>texto (Enhanced LRC). */
function parseWords(text, lineTime, offset) {
  var words = [];
  var re = /<(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?>/g;
  var match;
  var lastIndex = 0;
  var lastTime = null;
  var sawTag = false;
  function pushWord(raw, t) {
    var word = cleanLyricText(raw, 80);
    if (!word || t == null || words.length >= LYRICS_MAX_WORDS) { return; }
    /* a palavra pode trazer espaços internos: cada token vira uma palavra */
    word.split(" ").forEach(function (token) {
      if (token && words.length < LYRICS_MAX_WORDS) {
        words.push({ t: Math.max(lineTime, t), text: token });
      }
    });
  }
  match = re.exec(text);
  while (match !== null) {
    sawTag = true;
    if (lastTime != null) {
      pushWord(text.slice(lastIndex, match.index), lastTime);
    } else if (match.index > 0) {
      /* texto antes do primeiro carimbo pertence ao início da linha */
      pushWord(text.slice(0, match.index), lineTime);
    }
    var t = parseTimestamp(match[1], match[2], match[3]);
    lastTime = t == null ? lineTime : Math.max(0, t + offset);
    lastIndex = re.lastIndex;
    match = re.exec(text);
  }
  if (!sawTag) { return null; }
  pushWord(text.slice(lastIndex), lastTime);
  if (!words.length) { return null; }
  words.sort(function (a, b) { return a.t - b.t; });
  return words;
}

function stripWordTags(text) {
  return text.replace(/<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>/g, " ");
}

/* parseLrc(texto) -> { meta, lines: [{t, text, words|null}], plain: [..] }
   Linha vazia com carimbo é pausa (preservada). Sem carimbo nenhum,
   devolve plain e nunca inventa tempos. Nunca lança exceção. */
function parseLrc(input) {
  var result = { meta: {}, lines: [], plain: [] };
  if (typeof input !== "string" || !input.trim()) { return result; }
  var text = input.slice(0, LYRICS_MAX_INPUT).replace(/^\uFEFF/, "");
  var offset = 0;
  var rawLines = text.split(/\r\n|\r|\n/);
  var timed = [];
  var plain = [];
  var lineRe = /^\s*((?:\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\])+)\s?(.*)$/;
  var stampRe = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  var metaRe = /^\s*\[([a-zA-Z#]+):([^\]]*)\]\s*$/;

  rawLines.forEach(function (raw) {
    var meta = metaRe.exec(raw);
    if (meta && !/^\d+$/.test(meta[1])) {
      var key = meta[1].toLowerCase();
      var value = cleanLyricText(meta[2], 160);
      if (key === "offset") {
        var parsed = Number(value.replace(/[^\d+-.]/g, ""));
        if (isFinite(parsed)) { offset = clampOffset(parsed / 1000); }
      } else if (["ti", "ar", "al", "by", "length"].indexOf(key) !== -1) {
        result.meta[key] = value;
      }
      return;
    }
    var m = lineRe.exec(raw);
    if (m) {
      var stamps = [];
      var sm;
      stampRe.lastIndex = 0;
      sm = stampRe.exec(m[1]);
      while (sm !== null) {
        var t = parseTimestamp(sm[1], sm[2], sm[3]);
        if (t != null) { stamps.push(t); }
        sm = stampRe.exec(m[1]);
      }
      if (!stamps.length) { return; }
      stamps.forEach(function (stamp) {
        timed.push({ rawTime: stamp, rawText: m[2] || "" });
      });
      return;
    }
    var clean = cleanLyricText(stripWordTags(raw));
    if (clean) { plain.push(clean); }
  });

  timed.sort(function (a, b) { return a.rawTime - b.rawTime; });
  timed.slice(0, LYRICS_MAX_LINES).forEach(function (entry) {
    var t = Math.max(0, entry.rawTime + offset);
    var words = parseWords(entry.rawText, t, offset);
    var lineText = words
      ? words.map(function (w) { return w.text; }).join(" ")
      : cleanLyricText(stripWordTags(entry.rawText));
    result.lines.push({ t: t, text: lineText.slice(0, LYRICS_MAX_LINE_CHARS), words: words });
  });
  result.lines.sort(function (a, b) { return a.t - b.t; });
  result.plain = plain.slice(0, LYRICS_MAX_LINES);
  return result;
}

function clampOffset(seconds) {
  if (!isFinite(seconds)) { return 0; }
  return Math.max(-30, Math.min(30, seconds));
}

/* Letra simples (sem tempos) -> linhas limpas, com tetos. */
function parsePlain(input) {
  if (typeof input !== "string" || !input.trim()) { return []; }
  return input.slice(0, LYRICS_MAX_INPUT)
    .replace(/^\uFEFF/, "")
    .split(/\r\n|\r|\n/)
    .map(function (line) { return cleanLyricText(stripWordTags(line)); })
    .filter(function (line) { return line.length > 0; })
    .slice(0, LYRICS_MAX_LINES);
}

/* Índice da linha ativa (última com t <= pos); -1 antes da primeira. */
function lineAt(lines, pos) {
  if (!Array.isArray(lines) || !lines.length || typeof pos !== "number" ||
      !isFinite(pos) || pos < 0) {
    return -1;
  }
  var lo = 0;
  var hi = lines.length - 1;
  var found = -1;
  while (lo <= hi) {
    var mid = Math.floor((lo + hi) / 2);
    if (lines[mid].t <= pos) { found = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  return found;
}

/* Tempos de cada palavra da linha: reais (enhanced) ou estimados
   distribuindo o intervalo da linha pelo comprimento das palavras. */
function wordTimes(line, nextT, duration) {
  var tokens = line && line.text ? line.text.split(" ").filter(Boolean) : [];
  if (!tokens.length) { return []; }
  if (line.words && line.words.length) {
    return line.words.map(function (w, i) {
      var end = i + 1 < line.words.length ? line.words[i + 1].t : lineEnd(line, nextT, duration);
      return { t: w.t, end: Math.max(end, w.t + 0.05), text: w.text, exact: true };
    });
  }
  var start = line.t || 0;
  var end = lineEnd(line, nextT, duration);
  var totalChars = tokens.reduce(function (sum, w) { return sum + w.length + 1; }, 0);
  var cursor = start;
  return tokens.map(function (token) {
    var span = (end - start) * ((token.length + 1) / totalChars);
    var item = { t: cursor, end: cursor + span, text: token, exact: false };
    cursor += span;
    return item;
  });
}

function lineEnd(line, nextT, duration) {
  var start = line && isFinite(line.t) ? line.t : 0;
  if (isFinite(nextT) && nextT > start) { return nextT; }
  if (isFinite(duration) && duration > start) { return duration; }
  return start + 4;
}

function wordAt(line, pos, nextT, duration) {
  var times = wordTimes(line, nextT, duration);
  if (!times.length || typeof pos !== "number" || !isFinite(pos)) { return -1; }
  var index = 0;
  for (var i = 0; i < times.length; i++) {
    if (pos >= times[i].t) { index = i; }
  }
  return index;
}

function normalizeKey(value) {
  return String(value || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/* Limpeza conservadora do título para a 2ª tentativa de busca:
   tira feat./vídeo oficial/remaster/single, mantém "(Ao vivo)". */
function cleanTitleForSearch(title) {
  var text = cleanLyricText(title, 120);
  text = text.replace(/^\d{1,3}\s*[-._]\s*/, "");
  text = text.replace(/\s*[\[(][^\])]*(?:feat\.?|ft\.?|official|video|vídeo|audio|áudio|lyrics?|remaster(?:ed)?|explicit)[^\])]*[\])]/gi, "");
  text = text.replace(/\s+-\s+(?:single|ep)$/i, "");
  return cleanLyricText(text, 120);
}

/* Pontua candidato do /api/search; -1 = rejeitado (versão errada). */
function scoreCandidate(candidate, wanted) {
  if (!candidate || typeof candidate !== "object") { return -1; }
  if (candidate.instrumental === true) { return -1; }
  var candDuration = Number(candidate.duration);
  var wantedDuration = Number(wanted && wanted.duration);
  var score = 0;
  if (isFinite(candDuration) && isFinite(wantedDuration) && wantedDuration > 0) {
    var diff = Math.abs(candDuration - wantedDuration);
    if (diff > 10) { return -1; }
    if (diff <= 2) { score += 30; } else if (diff <= 5) { score += 15; }
  }
  var title = normalizeKey(candidate.trackName);
  var wantedTitle = normalizeKey(wanted && wanted.title);
  if (title && wantedTitle) {
    if (title === wantedTitle) { score += 50; }
    else if (title.indexOf(wantedTitle) !== -1 || wantedTitle.indexOf(title) !== -1) { score += 25; }
  }
  var artist = normalizeKey(candidate.artistName);
  var wantedArtist = normalizeKey(wanted && wanted.artist);
  if (artist && wantedArtist) {
    if (artist === wantedArtist) { score += 40; }
    else if (artist.indexOf(wantedArtist) !== -1 || wantedArtist.indexOf(artist) !== -1) { score += 20; }
  }
  if (typeof candidate.syncedLyrics === "string" && candidate.syncedLyrics.trim()) { score += 10; }
  return score;
}

var AuroraLyrics = {
  parseLrc: parseLrc,
  parsePlain: parsePlain,
  lineAt: lineAt,
  wordAt: wordAt,
  wordTimes: wordTimes,
  cleanLyricText: cleanLyricText,
  cleanTitleForSearch: cleanTitleForSearch,
  normalizeKey: normalizeKey,
  scoreCandidate: scoreCandidate,
  MAX_INPUT: LYRICS_MAX_INPUT,
  MAX_LINES: LYRICS_MAX_LINES
};

if (typeof window !== "undefined") { window.AuroraLyrics = Object.freeze(AuroraLyrics); }
if (typeof module !== "undefined" && module.exports) { module.exports = AuroraLyrics; }
