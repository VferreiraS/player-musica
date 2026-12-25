"use strict";

/* Aurora Player — service worker (v3, biblioteca offline).
   Shell do app em cache versionado (descartável a cada versão);
   músicas licenciadas baixadas pelo usuário em cache estável
   (aurora-audio-v1), que NUNCA é apagado na atualização.
   Músicas do aparelho vivem no IndexedDB, fora daqui.
   Allowlist fechada: só GET, mesma origem, dentro do escopo. */

var APP_VERSION = "3.2.0";
var SHELL_CACHE = "aurora-shell-" + APP_VERSION;
var AUDIO_CACHE = "aurora-audio-v1";
var SHELL_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./lyrics.js",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-180.png",
  "./manifest.webmanifest"
];
var LICENSED_FILES = [
  "sneaky-snitch.mp3", "monkeys-spinning-monkeys.mp3", "carefree.mp3",
  "fluffing-a-duck.mp3", "investigations.mp3", "wallpaper.mp3",
  "cipher.mp3", "hyperfun.mp3"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function (cache) { return cache.addAll(SHELL_FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        /* só limpa shells antigos do Aurora; áudio baixado é intocável */
        if (name.indexOf("aurora-shell-") === 0 && name !== SHELL_CACHE) {
          return caches.delete(name);
        }
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isLicensedMp3(url) {
  var parts = url.pathname.split("/");
  return parts[parts.length - 2] === "musicas" &&
    LICENSED_FILES.indexOf(parts[parts.length - 1]) !== -1;
}

function rangeResponse(blob, rangeHeader) {
  var match = /bytes=(\d*)-(\d*)/.exec(rangeHeader || "");
  if (!match) { return null; }
  var start = match[1] ? Number(match[1]) : 0;
  var end = match[2] ? Number(match[2]) : blob.size - 1;
  if (start > end || start >= blob.size) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + blob.size }
    });
  }
  end = Math.min(end, blob.size - 1);
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": blob.type || "audio/mpeg",
      "Content-Range": "bytes " + start + "-" + end + "/" + blob.size,
      "Accept-Ranges": "bytes",
      "Content-Length": String(end - start + 1)
    }
  });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") { return; }
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) { return; }
  var scopePath = new URL(self.registration.scope).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) { return; }

  /* MP3 licenciado: se o usuário baixou, serve do aparelho (com Range
     fatiado para o seek funcionar offline, inclusive no Safari);
     se não baixou, passa direto para a rede sem guardar nada. */
  if (isLicensedMp3(url)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(function (cache) {
        return cache.match(url.href, { ignoreSearch: true });
      }).then(function (cached) {
        if (!cached) { return fetch(request); }
        var range = request.headers.get("range");
        if (!range) { return cached; }
        return cached.blob().then(function (blob) {
          return rangeResponse(blob, range) || cached;
        });
      }).catch(function () { return fetch(request); })
    );
    return;
  }

  /* Navegação: rede primeiro (versão nova chega), cache se offline. */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(SHELL_CACHE).then(function (cache) {
          cache.put("./index.html", copy);
        });
        return response;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true });
      })
    );
    return;
  }

  /* Assets do shell: cache primeiro, atualiza por trás. */
  if (/\.(?:css|js|svg|png|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(function (cache) {
        return cache.match(request, { ignoreSearch: true }).then(function (cached) {
          var network = fetch(request).then(function (response) {
            if (response && response.ok) { cache.put(request, response.clone()); }
            return response;
          }).catch(function () { return cached; });
          return cached || network;
        });
      })
    );
  }
  /* qualquer outra coisa: rede direta, sem interceptar */
});
