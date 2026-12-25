"use strict";

/* Aurora Player v3.2 — código próprio, sem dependências.
   Faixas demo: capas SVG geradas aqui e áudio ambiente gerado via WebAudio.
   Faixas licenciadas: MP3 de Kevin MacLeod (CC BY 4.0), créditos no verso do
   card e no CREDITOS.md. Músicas do usuário: salvas no IndexedDB deste
   aparelho para ouvir offline; o arquivo nunca sai daqui. Letra karaokê:
   só com permissão do usuário, título/artista/duração vão ao LRCLIB e a
   letra encontrada fica salva só neste aparelho (ver lyrics.js). */

var CANONICAL_URL = "https://vferreiras.github.io/player-musica/";
var HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09' +
  'C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/></svg>';

var THEMES = [
  { id: "auto", name: "Auto", accent: null, accent2: null, swatch: "linear-gradient(135deg,#ff8a3d,#ffd23d)" },
  { id: "ember", name: "Ember", accent: "#ff7a2f", accent2: "#ffd23d", swatch: "#ff7a2f" },
  { id: "ocean", name: "Ocean", accent: "#2fb9ff", accent2: "#7df0d4", swatch: "#2fb9ff" },
  { id: "forest", name: "Forest", accent: "#4ecb71", accent2: "#d7f75b", swatch: "#4ecb71" },
  { id: "violet", name: "Violet", accent: "#9b5cff", accent2: "#ff7ad9", swatch: "#9b5cff" },
  { id: "crimson", name: "Crimson", accent: "#e63950", accent2: "#ffb3a7", swatch: "#e63950" },
  { id: "gold", name: "Gold", accent: "#d9a441", accent2: "#ffe9a8", swatch: "#d9a441" },
  { id: "mono", name: "Mono", accent: "#e8e8e8", accent2: "#ffffff", swatch: "#cfcfcf" },
  { id: "copper", name: "Copper", accent: "#c97b4a", accent2: "#f2c094", swatch: "#c97b4a" },
  { id: "bluehour", name: "Blue Hour", accent: "#4a6cff", accent2: "#a8c8ff", swatch: "#4a6cff" },
  { id: "spatial", name: "Spatial", accent: "#38e1c6", accent2: "#b8fff2", swatch: "#38e1c6" },
  { id: "graffiti", name: "Graffiti", accent: "#ff4ecd", accent2: "#c6ff4e", swatch: "linear-gradient(135deg,#ff4ecd,#c6ff4e)" }
];

/* Capa SVG gerada no código: decorativa (aria-hidden), sem interpolar título
   nem dado do usuário, e com id de gradiente único a cada uso. */
var svgUid = 0;
function safeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(value || "") ? value : fallback;
}

function coverSvg(track) {
  var c = [
    safeColor(track.colors && track.colors[0], "#ff8a3d"),
    safeColor(track.colors && track.colors[1], "#7a2e1c"),
    safeColor(track.colors && track.colors[2], "#ffd23d")
  ];
  var motif = "";
  if (track.motif === "sun") {
    motif = '<circle cx="200" cy="215" r="86" fill="' + c[2] + '"/>' +
      '<g stroke="' + c[2] + '" stroke-width="10" stroke-linecap="round" opacity="0.85">' +
      '<path d="M200 78v-34M200 352v34M63 215H29M371 215h-34M103 118l-24-24M297 312l24 24M297 118l24-24M103 312l-24 24"/></g>' +
      '<path d="M0 430 Q100 380 200 425 T400 420 V500 H0Z" fill="' + c[1] + '" opacity="0.9"/>';
  } else if (track.motif === "wave") {
    motif = '<circle cx="305" cy="110" r="46" fill="' + c[2] + '"/>' +
      '<path d="M0 300 Q70 240 140 300 T280 300 T420 300 V500 H0Z" fill="' + c[1] + '" opacity="0.75"/>' +
      '<path d="M0 360 Q70 305 140 360 T280 360 T420 360 V500 H0Z" fill="' + c[0] + '" opacity="0.9"/>' +
      '<path d="M0 425 Q70 375 140 425 T280 425 T420 425 V500 H0Z" fill="#0b2a3d" opacity="0.85"/>';
  } else if (track.motif === "city") {
    motif = '<circle cx="88" cy="92" r="34" fill="' + c[2] + '"/>' +
      '<g fill="#14102e"><rect x="28" y="250" width="62" height="250"/><rect x="104" y="180" width="74" height="320"/>' +
      '<rect x="192" y="285" width="58" height="215"/><rect x="264" y="140" width="82" height="360"/></g>' +
      '<g fill="' + c[2] + '"><rect x="122" y="210" width="12" height="12"/><rect x="148" y="240" width="12" height="12"/>' +
      '<rect x="122" y="285" width="12" height="12"/><rect x="286" y="180" width="12" height="12"/>' +
      '<rect x="312" y="225" width="12" height="12"/><rect x="286" y="285" width="12" height="12"/>' +
      '<rect x="48" y="300" width="12" height="12"/><rect x="210" y="330" width="12" height="12"/></g>';
  } else if (track.motif === "flower") {
    var petals = "";
    for (var i = 0; i < 12; i++) {
      petals += '<ellipse cx="200" cy="128" rx="34" ry="82" fill="' + c[2] + '" opacity="0.92" transform="rotate(' + (i * 30) + ' 200 225)"/>';
    }
    motif = petals + '<circle cx="200" cy="225" r="56" fill="#5b3a12"/>' +
      '<path d="M200 285 C195 360 205 430 198 500" stroke="#2e6b34" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<path d="M200 405 Q130 370 105 420 Q160 450 200 425Z" fill="#3f9e4d"/>';
  } else if (track.motif === "moon") {
    motif = '<path d="M265 90 a105 105 0 1 0 55 175 a84 84 0 1 1-55-175Z" fill="' + c[2] + '"/>' +
      '<g fill="#ffffff"><circle cx="80" cy="90" r="4"/><circle cx="140" cy="150" r="3"/><circle cx="60" cy="220" r="3.4"/>' +
      '<circle cx="330" cy="330" r="3"/><circle cx="110" cy="330" r="2.6"/><circle cx="250" cy="60" r="2.8"/></g>' +
      '<path d="M0 440 Q120 395 230 435 T400 430 V500 H0Z" fill="' + c[1] + '"/>';
  } else if (track.motif === "sneak") {
    motif = '<path d="M320 70 a58 58 0 1 0 30 96 a46 46 0 1 1-30-96Z" fill="' + c[2] + '"/>' +
      '<g fill="' + c[2] + '" opacity="0.92">' +
      '<ellipse cx="120" cy="400" rx="26" ry="42" transform="rotate(-18 120 400)"/>' +
      '<ellipse cx="205" cy="320" rx="26" ry="42" transform="rotate(14 205 320)"/>' +
      '<ellipse cx="130" cy="235" rx="24" ry="39" transform="rotate(-16 130 235)"/>' +
      '<ellipse cx="215" cy="160" rx="22" ry="36" transform="rotate(12 215 160)"/></g>' +
      '<path d="M0 462 Q120 425 230 455 T400 450 V500 H0Z" fill="' + c[1] + '"/>';
  } else if (track.motif === "monkey") {
    motif = '<circle cx="105" cy="205" r="46" fill="' + c[1] + '"/><circle cx="295" cy="205" r="46" fill="' + c[1] + '"/>' +
      '<circle cx="105" cy="205" r="24" fill="' + c[2] + '"/><circle cx="295" cy="205" r="24" fill="' + c[2] + '"/>' +
      '<circle cx="200" cy="225" r="105" fill="' + c[1] + '"/>' +
      '<ellipse cx="200" cy="268" rx="66" ry="52" fill="' + c[2] + '"/>' +
      '<circle cx="162" cy="205" r="13" fill="#241005"/><circle cx="238" cy="205" r="13" fill="#241005"/>' +
      '<path d="M168 282 Q200 306 232 282" stroke="#241005" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M200 120 q14-44 58-40" stroke="' + c[2] + '" stroke-width="11" fill="none" stroke-linecap="round"/>';
  } else if (track.motif === "kite") {
    motif = '<circle cx="86" cy="92" r="40" fill="' + c[2] + '"/>' +
      '<path d="M235 78 L318 178 L235 300 L152 178Z" fill="' + c[2] + '"/>' +
      '<path d="M235 78 L318 178 L235 190Z" fill="' + c[0] + '"/>' +
      '<path d="M235 190 L152 178 L235 300Z" fill="' + c[1] + '" opacity="0.85"/>' +
      '<path d="M235 300 Q205 360 240 405 Q272 446 238 492" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<g fill="#ffffff"><path d="M222 348l30 12-28 14Z"/><path d="M252 412l-30 10 26 16Z"/></g>';
  } else if (track.motif === "duck") {
    motif = '<ellipse cx="195" cy="315" rx="118" ry="82" fill="' + c[2] + '"/>' +
      '<circle cx="288" cy="222" r="58" fill="' + c[2] + '"/>' +
      '<path d="M332 222 q58 8 52 30 q-4 24-56 18Z" fill="#e2693a"/>' +
      '<circle cx="300" cy="208" r="10" fill="#241005"/>' +
      '<path d="M128 300 q62-58 128-12 q-58 62-128 12Z" fill="' + c[0] + '"/>' +
      '<path d="M0 428 Q70 392 140 428 T280 428 T420 428 V500 H0Z" fill="' + c[1] + '" opacity="0.9"/>';
  } else if (track.motif === "search") {
    motif = '<g fill="#ffffff" opacity="0.8"><circle cx="70" cy="90" r="4"/><circle cx="330" cy="80" r="3.4"/>' +
      '<circle cx="290" cy="150" r="2.8"/><circle cx="95" cy="180" r="3"/></g>' +
      '<circle cx="178" cy="212" r="96" fill="rgb(255 255 255 / 14%)" stroke="' + c[2] + '" stroke-width="20"/>' +
      '<path d="M248 282 L338 392" stroke="' + c[2] + '" stroke-width="34" stroke-linecap="round"/>' +
      '<path d="M138 212 q40-44 80 0 q-40 44-80 0Z" fill="' + c[2] + '"/>' +
      '<circle cx="178" cy="212" r="17" fill="#14102e"/>';
  } else if (track.motif === "pattern") {
    var diamonds = "";
    for (var row = 0; row < 5; row++) {
      for (var col = 0; col < 4; col++) {
        var x = 55 + col * 96 + (row % 2) * 48;
        var y = 62 + row * 96;
        diamonds += '<path d="M' + x + " " + (y - 34) + " L" + (x + 34) + " " + y + " L" + x + " " + (y + 34) +
          " L" + (x - 34) + " " + y + 'Z" fill="' + (row % 2 ? c[2] : c[0]) + '" opacity="0.85"/>';
      }
    }
    motif = diamonds + '<circle cx="200" cy="245" r="58" fill="' + c[1] + '"/>' +
      '<circle cx="200" cy="245" r="58" fill="none" stroke="' + c[2] + '" stroke-width="7"/>' +
      '<path d="M176 245 q24-30 48 0 q-24 30-48 0Z" fill="' + c[2] + '"/>';
  } else if (track.motif === "cipher") {
    var dots = "";
    for (var r2 = 0; r2 < 6; r2++) {
      for (var c2 = 0; c2 < 5; c2++) {
        var on = (r2 * 5 + c2 * 3) % 4 !== 0;
        dots += '<circle cx="' + (70 + c2 * 65) + '" cy="' + (85 + r2 * 66) + '" r="' + (on ? 13 : 6) +
          '" fill="' + (on ? c[2] : "#ffffff") + '" opacity="' + (on ? "0.95" : "0.4") + '"/>';
      }
    }
    motif = dots + '<path d="M70 85 L200 217 L330 151 L265 349 L135 415" stroke="' + c[0] +
      '" stroke-width="6" fill="none" opacity="0.8" stroke-linejoin="round"/>';
  } else if (track.motif === "balloon") {
    motif = '<ellipse cx="140" cy="165" rx="66" ry="84" fill="' + c[2] + '"/>' +
      '<ellipse cx="262" cy="120" rx="54" ry="70" fill="' + c[0] + '"/>' +
      '<ellipse cx="205" cy="255" rx="58" ry="74" fill="#ffffff" opacity="0.92"/>' +
      '<path d="M140 249 q-8 90 34 160 M262 190 q4 110-40 205 M205 329 q-2 70 8 120" stroke="#ffffff" ' +
      'stroke-width="5" fill="none" opacity="0.85"/>' +
      '<g fill="' + c[2] + '"><circle cx="70" cy="360" r="7"/><circle cx="330" cy="300" r="7"/>' +
      '<circle cx="310" cy="420" r="6"/><circle cx="95" cy="445" r="6"/></g>';
  } else {
    motif = '<circle cx="200" cy="150" r="58" fill="' + c[2] + '"/>' +
      '<path d="M-10 500 L130 285 L235 430 L320 320 L420 500Z" fill="' + c[1] + '"/>' +
      '<path d="M-10 500 L90 365 L190 500Z" fill="' + c[0] + '" opacity="0.9"/>' +
      '<path d="M130 285 l26 38 -26 12 -24-14Z" fill="#ffffff" opacity="0.9"/>';
  }
  svgUid += 1;
  var gid = "g" + svgUid;
  return '<svg viewBox="0 0 400 500" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c[0] + '"/><stop offset="0.55" stop-color="' + c[1] + '"/>' +
    '<stop offset="1" stop-color="#1c0d07"/></linearGradient></defs>' +
    '<rect width="400" height="500" fill="url(#' + gid + ')"/>' + motif + "</svg>";
}

var DEMO_TRACKS = [
  {
    id: "aurora", kind: "demo", title: "Aurora de Domingo", artist: "Aurora Sessions", motif: "sun",
    colors: ["#ff8a3d", "#c22e2e", "#ffd23d"], duration: 56, tempo: 76, root: 261.63,
    chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]],
    note: "Nasceu de um domingo sem despertador: o acorde maior abre como janela.",
    lyrics: [
      "O sol nasceu na minha janela", "e pintou o quarto de dourado",
      "eu levantei sem pressa nenhuma", "com o coração descansado",
      "domingo bom é assim", "sem relógio e sem fim",
      "só a luz entrando devagar", "e a vida pedindo pra ficar"
    ]
  },
  {
    id: "mare", kind: "demo", title: "Maré Baixa", artist: "Aurora Sessions", motif: "wave",
    colors: ["#1d7fb8", "#0b3d5c", "#ffe3a3"], duration: 60, tempo: 68, root: 220,
    chords: [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [3, 7, 10]],
    note: "O baixo imita a onda indo e voltando; repare no respiro entre os compassos.",
    lyrics: [
      "A maré baixou na areia", "deixou concha e pegada",
      "o vento conta uma história", "que a onda já levou",
      "eu fico olhando o horizonte", "onde o azul vira céu",
      "e o meu pensamento navega", "sem âncora e sem véu"
    ]
  },
  {
    id: "neon", kind: "demo", title: "Cidade em Neon", artist: "Aurora Sessions", motif: "city",
    colors: ["#7b3ff2", "#241254", "#ff4ecd"], duration: 52, tempo: 92, root: 293.66,
    chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]],
    note: "A mais rápida das demos — 92 BPM de luz rosa e azul.",
    lyrics: [
      "A cidade acende em neon", "cada rua é um refrão",
      "eu caminho sem destino", "com a noite na mão",
      "luz rosa, luz azul", "batendo no meu peito",
      "se a vida é um palco aberto", "eu entro do meu jeito"
    ]
  },
  {
    id: "girassol", kind: "demo", title: "Girassol Elétrico", artist: "Aurora Sessions", motif: "flower",
    colors: ["#f2a03d", "#7a4a12", "#ffd23d"], duration: 58, tempo: 82, root: 246.94,
    chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]],
    note: "Homenagem a quem planta luz em casa e colhe o ano inteiro.",
    lyrics: [
      "Meu girassol elétrico", "gira procurando o sol",
      "mesmo em dia nublado", "ele não perde o farol",
      "amarelo que acende", "o quintal inteiro",
      "quem planta luz em casa", "colhe o ano inteiro"
    ]
  },
  {
    id: "verao", kind: "demo", title: "Noite de Verão", artist: "Aurora Sessions", motif: "moon",
    colors: ["#2b3a8f", "#141c4d", "#f4ead2"], duration: 62, tempo: 64, root: 196,
    chords: [[0, 3, 7], [-2, 2, 5], [5, 8, 12], [7, 10, 14]],
    note: "A mais lenta das demos: 64 BPM para a noite demorar a passar.",
    lyrics: [
      "A lua cheia no telhado", "o calor ainda no ar",
      "a gente rindo na calçada", "sem vontade de entrar",
      "noite de verão demora", "pra caber tanta alegria",
      "e o amanhã que espere", "a gente vive o dia"
    ]
  },
  {
    id: "horizonte", kind: "demo", title: "Horizonte Livre", artist: "Aurora Sessions", motif: "mountain",
    colors: ["#e2693a", "#5c2e4d", "#ffb35c"], duration: 54, tempo: 86, root: 329.63,
    chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]],
    note: "Serra, vento e promessa — a faixa de pegar a estrada.",
    lyrics: [
      "Eu subi a serra cedo", "pra ver o dia nascer",
      "o horizonte livre chama", "quem tem coragem de ir",
      "cada passo é uma promessa", "cada vento, um sinal",
      "o caminho é meu destino", "e o destino é natural"
    ]
  }
];

/* Faixas licenciadas: Kevin MacLeod (incompetech.com), CC BY 4.0.
   Arquivos oficiais re-encodados para MP3 128 kbps (alteração indicada nos
   créditos). Capas e textos de clima são originais do Aurora Player. */
function licensedTrack(data) {
  data.kind = "licensed";
  data.artist = "Kevin MacLeod";
  data.license = "Creative Commons: By Attribution 4.0 (CC BY 4.0)";
  data.licenseUrl = "https://creativecommons.org/licenses/by/4.0/";
  data.credit = "Music: " + data.title + " by Kevin MacLeod (incompetech.com)";
  return data;
}

var LICENSED_TRACKS = [
  licensedTrack({
    id: "sneaky-snitch", title: "Sneaky Snitch", motif: "sneak",
    colors: ["#3a4a2f", "#16210f", "#e8d44d"], duration: 137, tempo: 112,
    src: "musicas/sneaky-snitch.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Sneaky%20Snitch.mp3",
    note: "A trilha clássica de espião de desenho: passos na ponta do pé e olhar de canto.",
    lyrics: ["♪ instrumental ♪", "passos leves no corredor", "olhar de canto, sem barulho",
      "a missão é não ser visto", "♪ Sneaky Snitch ♪", "crédito completo no verso do card"]
  }),
  licensedTrack({
    id: "monkeys-spinning-monkeys", title: "Monkeys Spinning Monkeys", motif: "monkey",
    colors: ["#8a5a2b", "#3d2410", "#f2c14e"], duration: 125, tempo: 124,
    src: "musicas/monkeys-spinning-monkeys.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Monkeys%20Spinning%20Monkeys.mp3",
    note: "A música do meme dos macacos girando — impossível ouvir sem balançar a cabeça.",
    lyrics: ["♪ instrumental ♪", "macaco girando sem parar", "a cabeça acompanha o ritmo",
      "bagunça boa de desenho animado", "♪ Monkeys Spinning Monkeys ♪", "crédito completo no verso do card"]
  }),
  licensedTrack({
    id: "carefree", title: "Carefree", motif: "kite",
    colors: ["#2fb9a8", "#0d4d5c", "#ffe9a8"], duration: 205, tempo: 100,
    src: "musicas/carefree.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Carefree.mp3",
    note: "Clima de pipa no céu e tarde livre: a faixa mais leve do catálogo.",
    lyrics: ["♪ instrumental ♪", "pipa subindo no céu azul", "vento bom, sem preocupação",
      "tarde livre, coração leve", "♪ Carefree ♪", "crédito completo no verso do card"]
  }),
  licensedTrack({
    id: "fluffing-a-duck", title: "Fluffing a Duck", motif: "duck",
    colors: ["#f2b84b", "#8a5a12", "#fff3d6"], duration: 67, tempo: 120,
    src: "musicas/fluffing-a-duck.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Fluffing%20a%20Duck.mp3",
    note: "Um minuto de patinho feliz — a mais curtinha e fofa das licenciadas.",
    lyrics: ["♪ instrumental ♪", "patinho afofando a pena", "passinho curto, alegria grande",
      "♪ Fluffing a Duck ♪", "crédito completo no verso do card"]
  }),
  licensedTrack({
    id: "investigations", title: "Investigations", motif: "search",
    colors: ["#4a4e69", "#1a1c2e", "#c9ada7"], duration: 93, tempo: 90,
    src: "musicas/investigations.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Investigations.mp3",
    note: "Clima de detetive: lupa na mão e cada pista conta uma história.",
    lyrics: ["♪ instrumental ♪", "lupa na mão, olho na pista", "cada detalhe conta",
      "o mistério vai se abrindo", "♪ Investigations ♪", "crédito completo no verso do card"]
  }),
  licensedTrack({
    id: "wallpaper", title: "Wallpaper", motif: "pattern",
    colors: ["#7b5ea7", "#2c1e4a", "#e0aaff"], duration: 220, tempo: 105,
    src: "musicas/wallpaper.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Wallpaper.mp3",
    note: "Eletrônica suave de fundo, feita para deixar o ambiente bonito sem roubar a cena.",
    lyrics: ["♪ instrumental ♪", "papel de parede sonoro", "cores dançando na parede",
      "fundo bonito pra qualquer hora", "♪ Wallpaper ♪", "crédito completo no verso do card"]
  }),
  licensedTrack({
    id: "cipher", title: "Cipher", motif: "cipher",
    colors: ["#1d3557", "#0a1628", "#64dfdf"], duration: 231, tempo: 96,
    src: "musicas/cipher.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Cipher2.mp3",
    note: "Código secreto em forma de música: tensão elegante do começo ao fim.",
    lyrics: ["♪ instrumental ♪", "código secreto no ar", "cada nota é uma senha",
      "tensão elegante, sem pressa", "♪ Cipher ♪", "crédito completo no verso do card"]
  }),
  licensedTrack({
    id: "hyperfun", title: "Hyperfun", motif: "balloon",
    colors: ["#ff5d8f", "#6d1b4d", "#ffd23d"], duration: 233, tempo: 128,
    src: "musicas/hyperfun.mp3",
    sourceUrl: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Hyperfun.mp3",
    note: "A mais animada das oito: balões, confete e energia de festa.",
    lyrics: ["♪ instrumental ♪", "balões subindo, confete no ar", "energia de festa boa",
      "ninguém fica parado", "♪ Hyperfun ♪", "crédito completo no verso do card"]
  })
];

/* Sem letra buscada, upload não finge letra: mostra estado honesto
   (consentimento, buscando, sem letra, offline ou erro). */
var UPLOAD_LYRICS = [];

var state = {
  tracks: DEMO_TRACKS.concat(LICENSED_TRACKS),
  index: 0,
  playing: false,
  shuffle: false,
  repeat: false,
  theme: "auto",
  style: "classic",
  layout: "standard",
  others: "show",
  backdrop: true,
  captions: true,
  lyricsConsent: null,
  volume: 0.8,
  lyricLine: -1,
  favorites: [],
  favOnly: false,
  flipped: false,
  hoverIndex: -1
};

var viewPos = 0; /* posição contínua do carrossel; state.index é o inteiro assentado */
var viewAnim = null;

var els = {};
["backdrop", "cover-zone", "coverflow", "visualizer", "beat-ring", "lyric-prev", "lyric-current",
 "lyric-next", "search", "search-results", "style-panel", "theme-grid", "dock-thumb", "dock-title",
 "dock-artist", "seek", "volume", "time-current", "time-total", "btn-play", "btn-fav", "btn-flip",
 "btn-card-menu", "btn-fav-filter", "fav-count", "card-menu", "toast", "gesture-hint", "file-audio",
 "file-input", "live-status", "card-info", "clock-date", "clock-time", "backdrop-toggle",
 "lyrics", "lyric-status", "lyric-source", "btn-lyric-action", "lyric-consent",
 "btn-lyric-consent-yes", "btn-lyric-consent-no", "btn-captions", "captions-toggle",
 "lyrics-online-toggle", "btn-clear-lyrics",
 "library-panel", "library-title", "library-list", "download-list", "library-empty",
 "library-status", "library-count", "storage-info", "storage-note", "btn-clear-library",
 "import-progress", "import-bar-fill", "offline-badge", "btn-download", "btn-upload", "undo-bar",
 "undo-text", "drop-overlay"
].forEach(function (id) {
  els[id] = document.getElementById(id);
});

function currentTrack() {
  return state.tracks[state.index];
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) { seconds = 0; }
  var m = Math.floor(seconds / 60);
  var s = Math.floor(seconds % 60);
  return m + ":" + (s < 10 ? "0" : "") + s;
}

var toastTimer = null;
function announce(message) {
  els["live-status"].textContent = message;
  var toast = els.toast;
  toast.textContent = message;
  toast.hidden = false;
  toast.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("is-on");
    toast.hidden = true;
  }, 2600);
}

/* ---------- Favoritos (catálogo e biblioteca persistem) ---------- */

var FAV_KEY = "aurora-favorites-v1";

function loadFavorites() {
  try {
    var raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    if (Array.isArray(raw)) {
      state.favorites = raw.filter(function (id) {
        return typeof id === "string" && id.length < 120;
      });
    }
  } catch (e) { state.favorites = []; }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites));
  } catch (e) { /* sem armazenamento, segue o jogo */ }
}

function isFav(id) {
  return state.favorites.indexOf(id) !== -1;
}

function favCountInTracks() {
  return state.tracks.filter(function (t) { return isFav(t.id); }).length;
}

/* ---------- Visão do carrossel (todas ou só favoritas) ---------- */

function viewIndices() {
  if (!state.favOnly) {
    return state.tracks.map(function (_, i) { return i; });
  }
  var out = [];
  state.tracks.forEach(function (t, i) {
    if (isFav(t.id)) { out.push(i); }
  });
  return out.length ? out : state.tracks.map(function (_, i) { return i; });
}

function viewPosOf(trackIndex) {
  var v = viewIndices().indexOf(trackIndex);
  return v === -1 ? 0 : v;
}

/* ---------- Áudio demo (WebAudio) ---------- */

var audio = {
  ctx: null, master: null, analyser: null, sources: [],
  timer: null, nextBarTime: 0, nextBar: 0,
  startedAt: 0, offset: 0,
  fileEl: els["file-audio"], loadedFileId: null, fileUrl: null, loadToken: 0, pendingSeek: null
};

function ensureCtx() {
  if (!audio.ctx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = state.volume * 0.9;
    audio.analyser = audio.ctx.createAnalyser();
    audio.analyser.fftSize = 128;
    audio.master.connect(audio.analyser);
    audio.analyser.connect(audio.ctx.destination);
  }
  if (audio.ctx.state === "suspended") { audio.ctx.resume(); }
}

function noteFreq(root, semitones) {
  return root * Math.pow(2, semitones / 12);
}

function playTone(freq, time, dur, type, gainValue, glideTo) {
  var osc = audio.ctx.createOscillator();
  var gain = audio.ctx.createGain();
  var filter = audio.ctx.createBiquadFilter();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, time);
  if (glideTo) { osc.frequency.exponentialRampToValueAtTime(glideTo, time + dur); }
  filter.type = "lowpass";
  filter.frequency.value = type === "sine" ? 1400 : 2600;
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(gainValue, time + Math.min(0.4, dur * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  osc.start(time);
  osc.stop(time + dur + 0.05);
  audio.sources.push(osc);
}

function scheduleBar(track, barIndex, barTime) {
  var beat = 60 / track.tempo;
  var barDur = beat * 4;
  var chord = track.chords[barIndex % track.chords.length];
  var i;
  for (i = 0; i < chord.length; i++) {
    playTone(noteFreq(track.root, chord[i]), barTime, barDur * 1.05, "triangle", 0.055);
    playTone(noteFreq(track.root, chord[i]) * 1.003, barTime, barDur * 1.05, "sine", 0.04);
  }
  playTone(noteFreq(track.root / 2, chord[0]), barTime, barDur * 0.95, "sine", 0.11);
  playTone(noteFreq(track.root / 2, chord[0]), barTime + beat * 2, beat * 1.8, "sine", 0.07);
  var scale = [0, 2, 4, 7, 9, 12, 14, 16];
  var seed = (barIndex * 7 + track.title.length * 3) % 11;
  for (i = 0; i < 8; i++) {
    if ((seed + i * 3) % 4 === 0) { continue; }
    var step = scale[(seed + i * 2) % scale.length];
    playTone(noteFreq(track.root * 2, step + (chord[0] % 5)), barTime + beat * i * 0.5, beat * 0.9, "sine", 0.045);
  }
}

function demoPosition() {
  if (!audio.ctx || !state.playing) { return audio.offset; }
  return Math.max(0, audio.offset + (audio.ctx.currentTime - audio.startedAt));
}

function stopDemoSources() {
  audio.sources.forEach(function (osc) {
    try { osc.stop(); } catch (e) { /* já parou */ }
  });
  audio.sources = [];
  if (audio.timer) { clearInterval(audio.timer); audio.timer = null; }
}

function startDemo(fromOffset) {
  ensureCtx();
  stopDemoSources();
  var track = currentTrack();
  var beat = 60 / track.tempo;
  var barDur = beat * 4;
  audio.offset = fromOffset;
  audio.startedAt = audio.ctx.currentTime + 0.06;
  audio.nextBar = Math.floor(fromOffset / barDur);
  audio.nextBarTime = audio.startedAt + (audio.nextBar * barDur - fromOffset);
  if (audio.nextBarTime < audio.ctx.currentTime + 0.05) {
    audio.nextBar += 1;
    audio.nextBarTime += barDur;
  }
  var pump = function () {
    while (audio.nextBarTime < audio.ctx.currentTime + 1.6) {
      scheduleBar(track, audio.nextBar, audio.nextBarTime);
      audio.nextBar += 1;
      audio.nextBarTime += barDur;
    }
    audio.sources = audio.sources.filter(function (osc) {
      return osc.playbackState !== 3;
    });
  };
  pump();
  audio.timer = setInterval(pump, 400);
}

function pauseDemo() {
  audio.offset = demoPosition();
  stopDemoSources();
}

/* ---------- Reprodução unificada (demo | licensed | upload) ---------- */

function isFileTrack(track) {
  return track.kind === "licensed" || track.kind === "upload";
}

function loadFileTrack(track) {
  if (audio.loadedFileId === track.id && audio.fileEl.src) {
    return Promise.resolve(true);
  }
  var token = ++audio.loadToken;
  audio.loadedFileId = track.id;
  audio.fileEl.pause();
  function setSrc(url) {
    if (token !== audio.loadToken) {
      if (url.indexOf("blob:") === 0) { URL.revokeObjectURL(url); }
      return false;
    }
    var old = audio.fileUrl;
    audio.fileUrl = url.indexOf("blob:") === 0 ? url : null;
    audio.fileEl.src = url;
    audio.fileEl.volume = state.volume;
    if (old && old !== url) { URL.revokeObjectURL(old); }
    if (audio.pendingSeek && audio.pendingSeek.id === track.id) {
      try { audio.fileEl.currentTime = audio.pendingSeek.time; } catch (e) { /* aplica no metadata */ }
    }
    return true;
  }
  if (track.kind === "upload") {
    return getAudioBlob(track.id).then(function (blob) {
      if (!blob) { throw new Error("arquivo não encontrado no aparelho"); }
      return setSrc(URL.createObjectURL(blob));
    });
  }
  if (track.kind === "licensed" && downloadedIds[track.id] && window.caches) {
    return caches.open(AUDIO_CACHE).then(function (cache) {
      return cache.match(licensedUrl(track));
    }).then(function (resp) {
      if (!resp) { return setSrc(track.src); }
      return resp.blob().then(function (blob) {
        return setSrc(URL.createObjectURL(blob));
      });
    }).catch(function () { return setSrc(track.src); });
  }
  return Promise.resolve(setSrc(track.src));
}

function position() {
  var track = currentTrack();
  if (isFileTrack(track)) {
    return audio.loadedFileId === track.id ? audio.fileEl.currentTime || 0 : 0;
  }
  return demoPosition();
}

function duration() {
  var track = currentTrack();
  if (isFileTrack(track)) {
    if (audio.loadedFileId === track.id && isFinite(audio.fileEl.duration) && audio.fileEl.duration > 0) {
      return audio.fileEl.duration;
    }
    return track.duration || 0;
  }
  return track.duration;
}

function setPlayingUI() {
  document.body.classList.toggle("is-playing", state.playing);
  els["btn-play"].setAttribute("aria-label", state.playing ? "Pausar" : "Tocar");
  vizSettled = false;
}

function play() {
  var track = currentTrack();
  if (isFileTrack(track) && track.kind === "licensed" && !navigator.onLine && !isDownloaded(track)) {
    state.playing = false;
    setPlayingUI();
    announce("“" + track.title + "” ainda não está salva neste aparelho. " +
      "Conecte à internet ou baixe para offline na biblioteca (botão +).");
    return;
  }
  state.playing = true;
  if (isFileTrack(track)) {
    loadFileTrack(track).then(function (ok) {
      if (!ok || currentTrack() !== track || !state.playing) { return; }
      var promise = audio.fileEl.play();
      if (promise && promise.catch) {
        promise.catch(function () {
          if (currentTrack() === track && state.playing) {
            state.playing = false;
            setPlayingUI();
            announce("Não consegui tocar “" + track.title + "” agora. Toque de novo para tentar.");
          }
        });
      }
    }).catch(function () {
      if (currentTrack() === track) {
        state.playing = false;
        setPlayingUI();
        announce("Não consegui abrir “" + track.title + "” neste aparelho.");
      }
    });
  } else {
    startDemo(audio.offset >= track.duration ? 0 : audio.offset);
  }
  setPlayingUI();
}

function pause() {
  var track = currentTrack();
  if (isFileTrack(track)) {
    audio.fileEl.pause();
  } else {
    pauseDemo();
  }
  state.playing = false;
  setPlayingUI();
}

function togglePlay() {
  if (state.playing) { pause(); } else { play(); }
}

function seekTo(seconds) {
  var track = currentTrack();
  var total = duration();
  var target = Math.max(0, Math.min(seconds, total > 0 ? total - 0.05 : seconds));
  if (isFileTrack(track)) {
    audio.pendingSeek = { id: track.id, time: target };
    loadFileTrack(track).then(function () {
      try { audio.fileEl.currentTime = target; } catch (e) { /* aplica no metadata */ }
    }).catch(function () { /* erro tratado no play */ });
  } else if (state.playing) {
    startDemo(target);
  } else {
    audio.offset = target;
  }
  state.lyricLine = -1;
  updateProgress();
  updateLyrics(target);
}

function selectTrack(index, autoplay) {
  clearTimeout(pendingTapTimer);
  pendingTapTimer = null;
  var wasPlaying = state.playing;
  if (state.playing) { pause(); }
  state.index = ((index % state.tracks.length) + state.tracks.length) % state.tracks.length;
  audio.offset = 0;
  state.lyricLine = -1;
  var track = currentTrack();
  if (isFileTrack(track)) {
    audio.pendingSeek = { id: track.id, time: 0 };
    loadFileTrack(track).catch(function () { /* erro tratado no play */ });
  } else {
    audio.fileEl.pause();
  }
  setFlipped(false);
  resetTilt();
  renderTrack();
  /* deslize visual até a nova posição (salto longo entra de 1 passo) */
  var target = viewPosOf(state.index);
  if (Math.abs(target - viewPos) > 2) {
    viewPos = target - Math.sign(target - viewPos);
    layoutCoverflow(viewPos);
  }
  snapTo(target, false);
  els["live-status"].textContent = "Tocando agora: " + track.title + ", " + track.artist;
  if (autoplay || wasPlaying) { play(); } else { setPlayingUI(); updateProgress(); }
}

function stepTrack(dir, autoplay) {
  var view = viewIndices();
  var pos = view.indexOf(state.index);
  if (pos === -1) { pos = 0; }
  var target = view[(pos + dir + view.length) % view.length];
  if (!navigator.onLine) {
    /* sem internet, pula licenciada não baixada em vez de travar nela */
    for (var step = 1; step <= view.length; step++) {
      var candidate = view[(pos + dir * step % view.length + view.length) % view.length];
      if (isAvailableOffline(state.tracks[candidate])) { target = candidate; break; }
    }
  }
  selectTrack(target, autoplay);
}

function nextTrack(autoplay) {
  var view = viewIndices();
  if (state.shuffle && view.length > 1) {
    var pool = navigator.onLine ? view : view.filter(function (i) {
      return isAvailableOffline(state.tracks[i]);
    });
    if (!pool.length) { pool = view; }
    var pick = state.index;
    var guard = 0;
    while (pick === state.index && guard < 40) {
      pick = pool[Math.floor(Math.random() * pool.length)];
      guard += 1;
    }
    selectTrack(pick, autoplay);
  } else {
    stepTrack(1, autoplay);
  }
}

function onEnded() {
  if (state.repeat) {
    seekTo(0);
    if (!state.playing) { play(); }
  } else {
    nextTrack(true);
  }
}

/* ---------- Snap do carrossel (consumido pelo tick) ---------- */

var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
var reducedMotion = reducedMotionQuery.matches;

function snapTo(targetView, commit) {
  var dist = Math.abs(targetView - viewPos);
  viewAnim = {
    from: viewPos, to: targetView, commit: commit,
    start: performance.now(),
    dur: reducedMotion ? 0 : clamp(240 + dist * 160, 240, 520)
  };
  els.coverflow.classList.add("is-snapping");
}

function cancelViewAnim() {
  viewAnim = null;
  els.coverflow.classList.remove("is-snapping");
}

function stepViewAnim(now) {
  if (!viewAnim) { return; }
  var t = viewAnim.dur === 0 ? 1 : Math.min(1, (now - viewAnim.start) / viewAnim.dur);
  var ease = 1 - Math.pow(1 - t, 3);
  viewPos = viewAnim.from + (viewAnim.to - viewAnim.from) * ease;
  layoutCoverflow(viewPos);
  if (t === 1) {
    var commit = viewAnim.commit;
    var target = viewAnim.to;
    cancelViewAnim();
    if (commit) {
      var trackIndex = viewIndices()[target];
      if (trackIndex !== undefined && trackIndex !== state.index) {
        selectTrack(trackIndex, state.playing);
      } else {
        layoutCoverflow(viewPos);
      }
    }
  }
}

/* ---------- Renderização dos cards ---------- */

function coverLabel(track) {
  /* começa pelo texto visível do card (regra label-content-name-mismatch) */
  var label = (track.kind === "licensed" ? "Licenciada " : "") + track.title + " " + track.artist;
  return label + " — tocar" + (isFav(track.id) ? ", favorita" : "");
}

function kindLabel(track) {
  if (track.kind === "licensed") { return "Música licenciada"; }
  if (track.kind === "upload") { return "Do meu aparelho"; }
  return "Demo do Aurora Player";
}

function buildCardBack(track) {
  var back = document.createElement("span");
  back.className = "card-face card-back";
  back.setAttribute("aria-hidden", "true");
  function line(cls, text) {
    var el = document.createElement("span");
    el.className = cls;
    el.textContent = text;
    back.appendChild(el);
    return el;
  }
  line("back-kicker", kindLabel(track));
  line("back-title", track.title);
  line("back-artist", track.artist);
  if (track.note) { line("back-note", track.note); }
  var meta = track.kind === "demo"
    ? formatTime(track.duration) + " · " + track.tempo + " BPM"
    : (track.duration ? formatTime(track.duration) : "Duração ao carregar");
  line("back-meta", meta);
  if (track.kind === "licensed") {
    line("back-credit", track.credit);
    var licLine = line("back-license", "Licensed under ");
    var licLink = document.createElement("a");
    licLink.href = track.licenseUrl;
    licLink.target = "_blank";
    licLink.rel = "noopener noreferrer";
    licLink.tabIndex = -1;
    licLink.textContent = track.license + " — " + track.licenseUrl;
    licLine.appendChild(licLink);
    var srcLine = line("back-license", "Fonte oficial: ");
    var srcLink = document.createElement("a");
    srcLink.href = track.sourceUrl;
    srcLink.target = "_blank";
    srcLink.rel = "noopener noreferrer";
    srcLink.tabIndex = -1;
    srcLink.textContent = track.sourceUrl;
    srcLine.appendChild(srcLink);
    line("back-license", "Alteração: áudio re-encodado para MP3 128 kbps. Capa e textos de clima são originais do Aurora Player.");
    line("back-license", isDownloaded(track)
      ? "Baixada neste aparelho: toca sem internet."
      : "Toque no botão de baixar para salvar e ouvir offline.");
  } else if (track.kind === "upload") {
    line("back-license", "Arquivo seu, salvo neste aparelho para ouvir offline. Nada é enviado para servidor nenhum.");
    if (track.fileName) { line("back-license", "Arquivo: " + track.fileName); }
  } else {
    line("back-license", "Faixa demo gerada no navegador — capa, letra e som originais do Aurora Player.");
  }
  return back;
}

function buildCoverflow() {
  els.coverflow.innerHTML = "";
  state.tracks.forEach(function (track, i) {
    var btn = document.createElement("article");
    btn.className = "cover";
    btn.dataset.index = String(i);
    btn.dataset.trackId = track.id;
    btn.dataset.kind = track.kind;
    btn.dataset.label = coverLabel(track);

    var tilt = document.createElement("span");
    tilt.className = "card-tilt";
    var inner = document.createElement("span");
    inner.className = "card-inner";
    var front = document.createElement("span");
    front.className = "card-face card-front";
    fillCover(front, track);

    var glare = document.createElement("span");
    glare.className = "card-glare";
    glare.setAttribute("aria-hidden", "true");
    front.appendChild(glare);

    if (track.kind === "licensed") {
      var seal = document.createElement("span");
      seal.className = "licensed-seal";
      seal.setAttribute("aria-hidden", "true");
      seal.textContent = "Licenciada";
      front.appendChild(seal);
      if (isDownloaded(track)) {
        var dlSeal = document.createElement("span");
        dlSeal.className = "downloaded-seal";
        dlSeal.setAttribute("aria-hidden", "true");
        dlSeal.textContent = "Baixada · offline";
        front.appendChild(dlSeal);
      }
    } else if (track.kind === "upload") {
      var ownSeal = document.createElement("span");
      ownSeal.className = "downloaded-seal";
      ownSeal.setAttribute("aria-hidden", "true");
      ownSeal.textContent = "Minha · offline";
      front.appendChild(ownSeal);
    }

    var badge = document.createElement("span");
    badge.className = "fav-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.innerHTML = HEART_SVG;
    front.appendChild(badge);

    var meta = document.createElement("span");
    meta.className = "cover-meta";
    meta.setAttribute("aria-hidden", "true");
    var strong = document.createElement("strong");
    strong.textContent = track.title;
    var span = document.createElement("span");
    span.textContent = track.artist;
    meta.appendChild(strong);
    meta.appendChild(span);
    front.appendChild(meta);

    inner.appendChild(front);
    inner.appendChild(buildCardBack(track));
    tilt.appendChild(inner);
    btn.appendChild(tilt);

    var burst = document.createElement("span");
    burst.className = "heart-burst";
    burst.setAttribute("aria-hidden", "true");
    burst.innerHTML = HEART_SVG;
    btn.appendChild(burst);

    var main = document.createElement("button");
    main.type = "button";
    main.className = "cover-main";
    main.setAttribute("aria-label", coverLabel(track));
    main.addEventListener("click", function () {
      if (i === state.index) { togglePlay(); } else { selectTrack(i, true); }
    });
    btn.appendChild(main);
    els.coverflow.appendChild(btn);
  });
  refreshFavUI();
}

function layoutCoverflow(pos) {
  if (pos === undefined) { pos = viewPos; }
  var view = viewIndices();
  var inView = {};
  view.forEach(function (idx) { inView[idx] = true; });
  var covers = els.coverflow.children;
  var dragging = els.coverflow.classList.contains("is-dragging");
  var j;
  for (j = 0; j < covers.length; j++) {
    if (!inView[j]) {
      covers[j].hidden = true;
    } else if (covers[j].hidden) {
      covers[j].hidden = false;
    }
  }
  for (var v = 0; v < view.length; v++) {
    var i = view[v];
    var el = covers[i];
    var offset = v - pos;
    var abs = Math.abs(offset);
    var near = Math.min(abs, 1);
    var lift = i === state.hoverIndex && abs > 0.5 && state.others !== "hide" ? 1 : 0;
    el.classList.toggle("is-current", i === state.index);
    el.style.transform =
      "translateX(" + offset * 58 + "%)" +
      " translateY(" + -14 * lift + "px)" +
      " rotateY(" + clamp(-offset * 34 + (offset > 0 ? 8 : -8) * lift, -68, 68) + "deg)" +
      " scale(" + (1 - 0.22 * near + 0.06 * lift) + ")";
    el.style.opacity = abs > 2.4 ? "0" : String(1 - 0.55 * near + 0.3 * lift);
    el.style.visibility = abs > 2.4 ? "hidden" : "visible";
    el.style.filter = dragging || abs < 0.05
      ? "brightness(" + (1 - 0.25 * near + 0.25 * lift) + ")"
      : "blur(" + 1.5 * near + "px) brightness(" + (1 - 0.25 * near + 0.25 * lift) + ")";
    el.style.zIndex = String(20 - Math.round(abs));
    el.style.pointerEvents = abs > 2 ? "none" : "auto";
    var mainEl = el.querySelector(".cover-main");
    if (mainEl) { mainEl.tabIndex = abs > 2 ? -1 : 0; }
  }
}

function applyColors() {
  var track = currentTrack();
  var root = document.documentElement.style;
  root.setProperty("--track-a", track.colors[0]);
  root.setProperty("--track-b", track.colors[1]);
  root.setProperty("--track-c", track.colors[2]);
  var theme = THEMES.filter(function (t) { return t.id === state.theme; })[0] || THEMES[0];
  root.setProperty("--accent", theme.accent || track.colors[0]);
  root.setProperty("--accent-2", theme.accent2 || track.colors[2]);
}

function renderTrack() {
  var track = currentTrack();
  layoutCoverflow(viewPos);
  applyColors();
  fillCover(els["dock-thumb"], track);
  els["dock-title"].textContent = track.title;
  els["dock-artist"].textContent = track.artist;
  document.title = track.kind === "upload" ? "Minha música — Aurora Player" : track.title + " — Aurora Player";
  state.lyricLine = -1;
  refreshFavUI();
  updateDownloadBtn();
  if (!els["library-panel"].hidden) { renderLibrary(); }
  ensureLyrics(track);
  updateLyrics(position());
  updateProgress();
}

/* ---------- Legenda karaokê (v3.2) ----------
   A legenda é a própria letra cinética: linha atual gigante, palavra por
   palavra (tempo real quando a fonte traz; senão estimativa rotulada),
   anterior/próxima discretas. Demos usam a letra original local;
   licenciadas Kevin MacLeod são instrumentais e nunca buscam fora;
   uploads só buscam no LRCLIB com permissão (opt-in), enviando só
   título/artista/duração. Letra encontrada vive só no IndexedDB deste
   aparelho e é renderizada sempre com textContent. */

var LYRIC_TEXT = {
  toggleOn: "Legenda karaokê ligada.",
  toggleOff: "Legenda karaokê desligada.",
  labelOn: "Desligar legenda karaokê",
  labelOff: "Ligar legenda karaokê",
  firstLoaded: "Letra sincronizada carregada. Desligue no botão CC do player, se quiser.",
  loading: "Buscando letra…",
  empty: "Não encontrei a letra desta música.",
  emptySub: "Você pode continuar ouvindo — se ela aparecer um dia, eu mostro aqui.",
  instrumental: "Instrumental — sem letra para cantar",
  offlineCached: "Letra salva neste aparelho",
  offlineEmpty: "Sem internet e sem letra salva para esta música.",
  offlineEmptySub: "Quando a internet voltar, eu busco de novo.",
  error: "Não consegui buscar a letra agora.",
  retry: "Tentar de novo",
  search: "Buscar letra",
  plain: "Sincronia aproximada",
  estimatedWord: "Sincronia por linha · palavra estimada",
  exactWord: "Sincronia palavra por palavra",
  demoSource: "Letra original do Aurora · sincronia aproximada",
  consentTitle: "Quer a letra sincronizada desta música?",
  consentSub: "É só autorizar uma vez — o arquivo continua neste aparelho.",
  unknownArtist: "Não sei o artista desta música, então não busco a letra para não trazer a errada.",
  unknownArtistSub: "Se o arquivo tiver título e artista, eu encontro aqui.",
  source: "Letra via LRCLIB"
};

var lyricView = {
  trackId: null, state: "ready", lines: [], plainLines: [],
  status: "", source: "", action: null, consentOpen: false,
  lineKey: "", generation: 0, abort: null, suppressedTrackId: null
};

function setLyricState(stateName, status, source, action) {
  lyricView.state = stateName;
  lyricView.status = status || "";
  lyricView.source = source || "";
  lyricView.action = action || null;
  lyricView.lineKey = "";
  var box = els.lyrics;
  if (box) {
    box.dataset.state = stateName;
    box.dataset.lyricsState = stateName;
    box.classList.remove("is-gap");
  }
  if (els["lyric-status"]) { els["lyric-status"].textContent = lyricView.status; }
  if (els["lyric-source"]) {
    els["lyric-source"].textContent = lyricView.source;
    els["lyric-source"].title = lyricView.source;
  }
  var btn = els["btn-lyric-action"];
  if (btn) {
    btn.hidden = !action;
    btn.textContent = action === "retry" ? LYRIC_TEXT.retry : LYRIC_TEXT.search;
  }
  if (els["lyric-consent"]) {
    els["lyric-consent"].hidden = !(stateName === "consent" && lyricView.consentOpen);
  }
}

function proportionalLines(texts, total) {
  var count = texts.length || 1;
  var span = (total > 0 ? total : 60) / count;
  return texts.map(function (text, i) {
    return { t: i * span, text: text, words: null };
  });
}

function abortLyricFetch() {
  lyricView.generation += 1;
  if (lyricView.abort) {
    try { lyricView.abort.abort(); } catch (e) { /* já cancelada */ }
    lyricView.abort = null;
  }
}

/* Ponto de entrada a cada troca de faixa / religar a legenda. */
function ensureLyrics(track, force) {
  if (!track) { return; }
  if (!state.captions) {
    abortLyricFetch();
    lyricView.trackId = track.id;
    setLyricState("off", "", "", null);
    return;
  }
  if (!force && lyricView.trackId === track.id &&
      ["ready", "plain", "loading", "instrumental", "offline-cached",
       "empty", "error", "offline-empty", "consent"].indexOf(lyricView.state) !== -1) {
    return;
  }
  abortLyricFetch();
  lyricView.trackId = track.id;
  lyricView.lines = [];
  lyricView.plainLines = [];
  lyricView.consentOpen = false;
  lyricView.message = null;
  lyricView.messageSub = null;
  state.lyricLine = -1;

  if (track.kind === "demo") {
    lyricView.lines = proportionalLines(track.lyrics, track.duration);
    setLyricState("ready", "", LYRIC_TEXT.demoSource, null);
    return;
  }
  if (track.kind === "licensed") {
    setLyricState("instrumental", LYRIC_TEXT.instrumental, "", null);
    return;
  }
  /* upload: cache local primeiro (zero rede se já buscou um dia) */
  setLyricState("loading", LYRIC_TEXT.loading, "", null);
  var generation = lyricView.generation;
  readLyricCache(track.id).then(function (cached) {
    if (generation !== lyricView.generation || lyricView.trackId !== track.id) { return; }
    if (cached && !force) { applyCachedLyrics(track, cached); return; }
    if (cached && force && cached.status !== "not-found") {
      applyCachedLyrics(track, cached);
      return;
    }
    decideUploadLyrics(track, force);
  }).catch(function () {
    if (generation !== lyricView.generation || lyricView.trackId !== track.id) { return; }
    decideUploadLyrics(track, force);
  });
}

function decideUploadLyrics(track, force) {
  if (!state.captions || lyricView.trackId !== track.id) { return; }
  var title = AuroraLyrics.cleanLyricText(track.title, 120);
  var artist = AuroraLyrics.cleanLyricText(track.artist, 120);
  if (!title || !artist || artist === "Do meu aparelho") {
    setLyricState("empty", "", "", null);
    lyricView.message = LYRIC_TEXT.unknownArtist;
    lyricView.messageSub = LYRIC_TEXT.unknownArtistSub;
    updateLyrics(position());
    return;
  }
  lyricView.message = null;
  lyricView.messageSub = null;
  if (lyricView.suppressedTrackId === track.id && !force) {
    setLyricState("empty", "", "", "search");
    updateLyrics(position());
    return;
  }
  if (state.lyricsConsent !== true) {
    lyricView.consentOpen = true;
    setLyricState("consent", "", "", null);
    updateLyrics(position());
    return;
  }
  if (!navigator.onLine) {
    setLyricState("offline-empty", "", "", "retry");
    updateLyrics(position());
    return;
  }
  fetchLyrics(track, force);
}

function applyCachedLyrics(track, cached) {
  var age = Date.now() - (cached.fetchedAt || 0);
  var ttl = cached.status === "not-found" ? 7 * 24 * 3600 * 1000 : 90 * 24 * 3600 * 1000;
  if (!(age >= 0 && age < ttl)) {
    decideUploadLyrics(track, false);
    return;
  }
  if (cached.status === "synced" && cached.lines && cached.lines.length) {
    lyricView.lines = cached.lines;
    var exact = cached.lines.some(function (l) { return l.words && l.words.length; });
    if (!navigator.onLine) {
      setLyricState("offline-cached", LYRIC_TEXT.offlineCached, LYRIC_TEXT.source, null);
    } else {
      setLyricState("ready", exact ? LYRIC_TEXT.exactWord : LYRIC_TEXT.estimatedWord,
        LYRIC_TEXT.source, null);
    }
  } else if (cached.status === "plain" && cached.plainLines && cached.plainLines.length) {
    lyricView.plainLines = cached.plainLines;
    lyricView.lines = proportionalLines(cached.plainLines, track.duration);
    setLyricState(navigator.onLine ? "plain" : "offline-cached",
      navigator.onLine ? LYRIC_TEXT.plain : LYRIC_TEXT.offlineCached, LYRIC_TEXT.source, null);
  } else if (cached.status === "instrumental") {
    setLyricState("instrumental", LYRIC_TEXT.instrumental, LYRIC_TEXT.source, null);
  } else {
    setLyricState("empty", "", "", "search");
  }
  updateLyrics(position());
}

/* ----- LRCLIB: única fonte, sem chave, requisições sequenciais ----- */

function lrclibUrl(path, params) {
  var query = Object.keys(params).map(function (key) {
    return encodeURIComponent(key) + "=" + encodeURIComponent(params[key]);
  }).join("&");
  return "https://lrclib.net" + path + "?" + query;
}

function lrclibFetch(url, signal) {
  return fetch(url, {
    method: "GET",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    signal: signal,
    headers: { "X-User-Agent": "AuroraPlayer/3.2.0 (https://vferreiras.github.io/player-musica/)" }
  }).then(function (response) {
    if (response.status === 404) { return { notFound: true }; }
    if (!response.ok) {
      var err = new Error("lrclib " + response.status);
      err.status = response.status;
      throw err;
    }
    var type = response.headers.get("content-type") || "";
    if (type.indexOf("json") === -1) { throw new Error("resposta inesperada"); }
    return response.text().then(function (text) {
      if (text.length > 262144) { throw new Error("resposta grande demais"); }
      return JSON.parse(text);
    });
  });
}

function recordToCache(track, record) {
  if (!record || typeof record !== "object") { return null; }
  var recDuration = Number(record.duration);
  if (isFinite(recDuration) && track.duration > 0 &&
      Math.abs(recDuration - track.duration) > 10) {
    return null; /* provável versão errada: letra errada é pior que nenhuma */
  }
  var base = {
    trackId: track.id,
    lrclibId: typeof record.id === "number" ? record.id : null,
    matchedTitle: AuroraLyrics.cleanLyricText(record.trackName, 120),
    matchedArtist: AuroraLyrics.cleanLyricText(record.artistName, 120),
    matchedDuration: isFinite(recDuration) ? recDuration : null,
    fetchedAt: Date.now(),
    source: "lrclib"
  };
  if (record.instrumental === true) {
    base.status = "instrumental";
    return base;
  }
  if (typeof record.syncedLyrics === "string" && record.syncedLyrics.trim() &&
      record.syncedLyrics.length <= AuroraLyrics.MAX_INPUT) {
    var parsed = AuroraLyrics.parseLrc(record.syncedLyrics);
    var last = parsed.lines.length ? parsed.lines[parsed.lines.length - 1].t : 0;
    var sung = parsed.lines.filter(function (l) { return l.text; }).length;
    if (sung >= 1 && (!track.duration || last <= track.duration + 5)) {
      base.status = "synced";
      base.lines = parsed.lines;
      return base;
    }
  }
  if (typeof record.plainLyrics === "string" && record.plainLyrics.trim() &&
      record.plainLyrics.length <= AuroraLyrics.MAX_INPUT) {
    var plain = AuroraLyrics.parsePlain(record.plainLyrics);
    if (plain.length) {
      base.status = "plain";
      base.plainLines = plain;
      return base;
    }
  }
  return null;
}

function fetchLyrics(track, force) {
  var generation = ++lyricView.generation;
  var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  lyricView.abort = controller;
  var timeout = setTimeout(function () {
    if (controller) { try { controller.abort(); } catch (e) { /* segue */ } }
  }, 8000);
  setLyricState("loading", LYRIC_TEXT.loading, "", null);
  updateLyrics(position());

  var title = AuroraLyrics.cleanLyricText(track.title, 120);
  var artist = AuroraLyrics.cleanLyricText(track.artist, 120);
  var durationSec = Math.round(track.duration || 0);
  var signal = controller ? controller.signal : undefined;
  var wanted = { title: title, artist: artist, duration: durationSec };

  function alive() {
    return generation === lyricView.generation && lyricView.trackId === track.id &&
      state.captions;
  }
  function getBySignature(t, a) {
    var params = { track_name: t, artist_name: a };
    if (durationSec >= 1 && durationSec <= 3600) { params.duration = String(durationSec); }
    return lrclibFetch(lrclibUrl("/api/get", params), signal);
  }
  function finish(record) {
    clearTimeout(timeout);
    if (!alive()) { return; }
    var cached = record ? recordToCache(track, record) : null;
    if (!cached) {
      cached = {
        trackId: track.id, lrclibId: null, status: "not-found",
        matchedTitle: title, matchedArtist: artist,
        matchedDuration: durationSec || null, fetchedAt: Date.now(), source: "lrclib"
      };
    }
    writeLyricCache(cached).catch(function () { /* cache é bônus, não trava */ });
    applyCachedLyrics(track, cached);
    if ((cached.status === "synced" || cached.status === "plain")) {
      try {
        if (!localStorage.getItem("aurora-lyric-hint-seen")) {
          localStorage.setItem("aurora-lyric-hint-seen", "1");
          announce(LYRIC_TEXT.firstLoaded);
        }
      } catch (e) { /* sem armazenamento, segue */ }
    }
  }
  function fail() {
    clearTimeout(timeout);
    if (!alive()) { return; }
    if (!navigator.onLine) {
      setLyricState("offline-empty", "", "", "retry");
    } else {
      setLyricState("error", "", "", "retry");
    }
    updateLyrics(position());
  }

  getBySignature(title, artist).then(function (record) {
    if (!alive()) { return null; }
    if (record && !record.notFound) { finish(record); return null; }
    var cleaned = AuroraLyrics.cleanTitleForSearch(title);
    var step = cleaned && cleaned !== title
      ? getBySignature(cleaned, artist)
      : Promise.resolve({ notFound: true });
    return step.then(function (second) {
      if (!alive()) { return null; }
      if (second && !second.notFound) { finish(second); return null; }
      return lrclibFetch(lrclibUrl("/api/search", {
        track_name: cleaned || title, artist_name: artist
      }), signal).then(function (list) {
        if (!alive()) { return; }
        if (!Array.isArray(list)) { finish(null); return; }
        var scored = list.slice(0, 20).map(function (candidate) {
          return { candidate: candidate, score: AuroraLyrics.scoreCandidate(candidate, wanted) };
        }).filter(function (item) { return item.score >= 90; })
          .sort(function (a, b) { return b.score - a.score; });
        if (scored.length && (scored.length === 1 || scored[0].score - scored[1].score >= 10)) {
          finish(scored[0].candidate);
        } else {
          finish(null);
        }
      });
    });
  }).catch(function (err) {
    if (err && err.name === "AbortError" && !alive()) { clearTimeout(timeout); return; }
    fail();
  });
}

/* ----- Cache local (IndexedDB, store lyrics) ----- */

function sanitizeCachedLines(lines) {
  if (!Array.isArray(lines)) { return []; }
  return lines.slice(0, AuroraLyrics.MAX_LINES).map(function (line) {
    if (!line || typeof line.t !== "number" || !isFinite(line.t) || line.t < 0) { return null; }
    var words = null;
    if (Array.isArray(line.words) && line.words.length) {
      words = line.words.slice(0, 80).map(function (w) {
        if (!w || typeof w.t !== "number" || !isFinite(w.t)) { return null; }
        return { t: Math.max(line.t, w.t), text: AuroraLyrics.cleanLyricText(w.text, 80) };
      }).filter(function (w) { return w && w.text; });
      if (!words.length) { words = null; }
    }
    return {
      t: line.t,
      text: AuroraLyrics.cleanLyricText(line.text, 500),
      words: words
    };
  }).filter(Boolean).sort(function (a, b) { return a.t - b.t; });
}

function readLyricCache(trackId) {
  return idbOpen().then(function (db) {
    if (!db.objectStoreNames.contains("lyrics")) { return null; }
    return idbRequest(db.transaction("lyrics", "readonly").objectStore("lyrics").get(trackId));
  }).then(function (record) {
    if (!record || typeof record !== "object") { return null; }
    if (["synced", "plain", "instrumental", "not-found"].indexOf(record.status) === -1) {
      return null;
    }
    record.lines = sanitizeCachedLines(record.lines);
    record.plainLines = Array.isArray(record.plainLines)
      ? record.plainLines.slice(0, AuroraLyrics.MAX_LINES)
        .map(function (l) { return AuroraLyrics.cleanLyricText(l, 500); })
        .filter(Boolean)
      : [];
    if (record.status === "synced" && !record.lines.length) { return null; }
    if (record.status === "plain" && !record.plainLines.length) { return null; }
    return record;
  });
}

function writeLyricCache(record) {
  return idbTx(["lyrics"], "readwrite", function (tx) {
    tx.objectStore("lyrics").put(record);
  });
}

function clearLyricCache() {
  return idbTx(["lyrics"], "readwrite", function (tx) {
    tx.objectStore("lyrics").clear();
  });
}

function setCaptions(on, announceChange) {
  state.captions = !!on;
  document.body.classList.toggle("lyrics-off", !state.captions);
  var btn = els["btn-captions"];
  if (btn) {
    btn.setAttribute("aria-pressed", String(state.captions));
    btn.setAttribute("aria-label", state.captions ? LYRIC_TEXT.labelOn : LYRIC_TEXT.labelOff);
  }
  if (els["captions-toggle"]) { els["captions-toggle"].checked = state.captions; }
  savePrefs();
  var track = currentTrack();
  if (state.captions) {
    lyricView.trackId = null; /* força reavaliar a faixa atual */
    ensureLyrics(track);
  } else {
    ensureLyrics(track);
  }
  updateLyrics(position());
  if (announceChange) {
    announce(state.captions ? LYRIC_TEXT.toggleOn : LYRIC_TEXT.toggleOff);
  }
}

function setLyricsConsent(granted) {
  state.lyricsConsent = granted ? true : false;
  if (els["lyrics-online-toggle"]) { els["lyrics-online-toggle"].checked = !!granted; }
  savePrefs();
}

/* ----- Render da linha/palavra ----- */

function messageForState() {
  switch (lyricView.state) {
    case "loading": return { main: "♪", sub: "" };
    case "instrumental": return { main: "♪ instrumental ♪", sub: "" };
    case "empty":
      return {
        main: lyricView.message || LYRIC_TEXT.empty,
        sub: lyricView.messageSub || LYRIC_TEXT.emptySub
      };
    case "offline-empty":
      return { main: LYRIC_TEXT.offlineEmpty, sub: LYRIC_TEXT.offlineEmptySub };
    case "error": return { main: LYRIC_TEXT.error, sub: "" };
    case "consent":
      return { main: LYRIC_TEXT.consentTitle, sub: LYRIC_TEXT.consentSub };
    default: return null;
  }
}

function renderLyricMessage(main, sub) {
  var key = "msg|" + lyricView.state + "|" + main + "|" + sub;
  if (lyricView.lineKey === key) { return; }
  lyricView.lineKey = key;
  state.lyricLine = -1;
  els["lyric-prev"].textContent = "";
  els["lyric-next"].textContent = sub || "";
  var current = els["lyric-current"];
  current.innerHTML = "";
  current.classList.remove("is-long", "is-xlong");
  current.textContent = main;
  els.lyrics.classList.remove("is-gap");
}

function updateLyrics(pos) {
  if (!state.captions) { return; }
  var track = currentTrack();
  if (!track) { return; }
  if (lyricView.trackId !== track.id) { ensureLyrics(track); }
  var message = messageForState();
  if (message) { renderLyricMessage(message.main, message.sub); return; }
  var lines = lyricView.lines;
  if (!lines.length) { renderLyricMessage("♪", ""); return; }
  var total = duration() || track.duration || 60;
  var index = AuroraLyrics.lineAt(lines, pos);
  var box = els.lyrics;

  if (index === -1) {
    /* antes da primeira linha: prévia discreta, sem fingir que já começou */
    var first = lines.filter(function (l) { return l.text; })[0];
    renderLyricMessage("♪", first ? first.text : "");
    box.classList.add("is-gap");
    return;
  }
  var line = lines[index];
  var nextLine = index + 1 < lines.length ? lines[index + 1] : null;
  var nextT = nextLine ? nextLine.t : total;

  if (!line.text) {
    /* pausa instrumental dentro da música */
    var prevSung = "";
    for (var p = index - 1; p >= 0; p--) {
      if (lines[p].text) { prevSung = lines[p].text; break; }
    }
    var nextSung = "";
    for (var n = index + 1; n < lines.length; n++) {
      if (lines[n].text) { nextSung = lines[n].text; break; }
    }
    var gapKey = "gap|" + index;
    if (lyricView.lineKey !== gapKey) {
      lyricView.lineKey = gapKey;
      state.lyricLine = index;
      els["lyric-prev"].textContent = prevSung;
      els["lyric-next"].textContent = nextSung;
      var gapEl = els["lyric-current"];
      gapEl.innerHTML = "";
      gapEl.classList.remove("is-long", "is-xlong");
      gapEl.textContent = "♪ ♪ ♪";
    }
    box.classList.add("is-gap");
    return;
  }
  box.classList.remove("is-gap");

  var key = "line|" + lyricView.trackId + "|" + index + "|" + line.text;
  if (lyricView.lineKey !== key) {
    lyricView.lineKey = key;
    state.lyricLine = index;
    var prevText = "";
    for (var pi = index - 1; pi >= 0; pi--) {
      if (lines[pi].text) { prevText = lines[pi].text; break; }
    }
    var nextText = "";
    for (var ni = index + 1; ni < lines.length; ni++) {
      if (lines[ni].text) { nextText = lines[ni].text; break; }
    }
    els["lyric-prev"].textContent = prevText;
    els["lyric-next"].textContent = nextText;
    var current = els["lyric-current"];
    current.innerHTML = "";
    current.classList.toggle("is-long", line.text.length > 42 && line.text.length <= 64);
    current.classList.toggle("is-xlong", line.text.length > 64);
    var tokens = line.text.split(" ").filter(Boolean);
    tokens.forEach(function (word, wi) {
      if (wi > 0) { current.appendChild(document.createTextNode(" ")); }
      var span = document.createElement("span");
      span.className = "word" + (wi === tokens.length - 1 && tokens.length > 2 ? " big" : "");
      span.textContent = word;
      current.appendChild(span);
    });
  }

  var times = AuroraLyrics.wordTimes(line, nextT, total);
  var active = AuroraLyrics.wordAt(line, pos, nextT, total);
  var spans = els["lyric-current"].querySelectorAll(".word");
  for (var i = 0; i < spans.length; i++) {
    spans[i].classList.toggle("done", i < active);
    spans[i].classList.toggle("now", i === active);
    if (i === active && times[i]) {
      var spanDur = Math.max(0.05, times[i].end - times[i].t);
      var progress = Math.max(0, Math.min(1, (pos - times[i].t) / spanDur));
      spans[i].style.setProperty("--word-p", reducedMotion ? "1" : String(progress));
    } else {
      spans[i].style.removeProperty("--word-p");
    }
  }
}

function updateProgress() {
  var pos = position();
  var total = duration();
  els["time-current"].textContent = formatTime(pos);
  els["time-total"].textContent = formatTime(total);
  if (document.activeElement !== els.seek && total > 0) {
    els.seek.value = String(Math.round((pos / total) * 1000));
  }
}

/* ---------- Visualizador radial + pulso + tilt (um rAF só) ---------- */

var vizBars = [];
var vizRadius = 160;
var vizSettled = false;
(function buildVisualizer() {
  for (var i = 0; i < 48; i++) {
    var bar = document.createElement("i");
    bar.style.setProperty("--i", String(i));
    els.visualizer.appendChild(bar);
    vizBars.push(bar);
  }
  function measure() {
    vizRadius = els.visualizer.clientWidth / 2 || 160;
    vizSettled = false;
  }
  measure();
  if (window.ResizeObserver) {
    new ResizeObserver(measure).observe(els.visualizer);
  }
  window.addEventListener("resize", measure);
})();

var freqData = new Uint8Array(64);
var pulse = { level: 0, avg: 0, lastBeat: 0 };
var tilt = { x: 0, y: 0, tx: 0, ty: 0, glare: 0, tGlare: 0, press: 1, tPress: 1 };

function resetTilt() {
  tilt.tx = 0;
  tilt.ty = 0;
  tilt.tGlare = 0;
  tilt.tPress = 1;
}

function updateVisualizer(time) {
  if (vizSettled && !state.playing) { return; }
  var levels = null;
  if (audio.analyser && state.playing && currentTrack().kind === "demo") {
    audio.analyser.getByteFrequencyData(freqData);
    levels = freqData;
  }
  for (var i = 0; i < vizBars.length; i++) {
    var angle = (i / vizBars.length) * Math.PI * 2;
    var level;
    if (levels) {
      level = levels[Math.floor((i / vizBars.length) * 40)] / 255;
    } else if (state.playing && !reducedMotion) {
      level = 0.38 + 0.32 * Math.sin(time / 260 + i * 0.85);
    } else {
      level = 0.12;
    }
    var scaleY = 0.16 + level * 1.05;
    vizBars[i].style.opacity = String(0.22 + level * 0.72);
    vizBars[i].style.transform =
      "translate(-50%,-50%) rotate(" + angle + "rad) translateY(" + -vizRadius + "px) scaleY(" + scaleY + ")";
  }
  if (!state.playing) { vizSettled = true; }
}

function beatRing() {
  var ring = els["beat-ring"];
  if (!ring || !ring.animate || reducedMotion) { return; }
  ring.animate(
    [{ transform: "scale(0.92)", opacity: 0.55 }, { transform: "scale(1.18)", opacity: 0 }],
    { duration: 520, easing: "ease-out" }
  );
}

function updatePulse(now) {
  var target = 0;
  var track = currentTrack();
  if (state.playing && !reducedMotion) {
    if (audio.analyser && track.kind === "demo") {
      var bass = 0;
      for (var i = 1; i <= 6; i++) { bass += freqData[i]; }
      target = bass / (6 * 255);
    } else {
      var phase = (position() * (track.tempo || 100) / 60) % 1;
      target = Math.exp(-phase * 4) * 0.8;
    }
  }
  pulse.level += (target - pulse.level) * (target > pulse.level ? 0.55 : 0.12);
  pulse.avg += (target - pulse.avg) * 0.02;
  if (target > 0.55 && target > pulse.avg * 1.35 && now - pulse.lastBeat > 240) {
    pulse.lastBeat = now;
    beatRing();
  }
}

function stepTiltAndPulse() {
  tilt.x += (tilt.tx - tilt.x) * 0.12;
  tilt.y += (tilt.ty - tilt.y) * 0.12;
  tilt.glare += (tilt.tGlare - tilt.glare) * 0.15;
  tilt.press += (tilt.tPress - tilt.press) * 0.25;
  var card = els.coverflow.children[state.index];
  if (!card) { return; }
  var layer = card.querySelector(".card-tilt");
  if (!layer) { return; }
  var scale = reducedMotion ? 1 : (1.02 + pulse.level * 0.035) * tilt.press;
  layer.style.transform =
    "rotateX(" + tilt.x.toFixed(2) + "deg) rotateY(" + tilt.y.toFixed(2) + "deg)" +
    " scale(" + scale.toFixed(4) + ")";
  var tilting = Math.abs(tilt.x) > 0.4 || Math.abs(tilt.y) > 0.4;
  if (card.dataset.tilting !== String(tilting)) {
    card.dataset.tilting = String(tilting);
  }
  var glare = card.querySelector(".card-glare");
  if (glare) { glare.style.opacity = (tilt.glare * 0.9).toFixed(3); }
}

function tick(time) {
  var now = time || performance.now();
  stepViewAnim(now);
  if (state.playing) {
    var total = duration();
    if (total > 0 && position() >= total - 0.05 && currentTrack().kind === "demo") {
      onEnded();
    }
    updateProgress();
    updateLyrics(position());
  }
  updateVisualizer(now);
  updatePulse(now);
  stepTiltAndPulse();
  requestAnimationFrame(tick);
}

/* ---------- Relógio ---------- */

function updateClock() {
  var now = new Date();
  var days = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
  var months = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  els["clock-date"].textContent = days[now.getDay()] + " " + months[now.getMonth()] + " " + now.getDate();
  var h = now.getHours();
  var m = now.getMinutes();
  els["clock-time"].textContent = h + ":" + (m < 10 ? "0" : "") + m;
}

/* ---------- Favoritos: UI, alternar e filtro ---------- */

function refreshFavUI() {
  var covers = els.coverflow.children;
  for (var i = 0; i < covers.length; i++) {
    var track = state.tracks[i];
    if (!track) { continue; }
    var fav = isFav(track.id);
    covers[i].classList.toggle("is-fav", fav);
    var mainBtn = covers[i].querySelector(".cover-main");
    if (mainBtn) { mainBtn.setAttribute("aria-label", coverLabel(track)); }
  }
  var current = currentTrack();
  var currentFav = current ? isFav(current.id) : false;
  els["btn-fav"].setAttribute("aria-pressed", String(currentFav));
  els["btn-fav"].setAttribute("aria-label", current
    ? (currentFav ? "Tirar " + current.title + " das favoritas" : "Favoritar " + current.title)
    : "Favoritar música atual");
  var count = favCountInTracks();
  els["btn-fav-filter"].setAttribute("aria-pressed", String(state.favOnly));
  els["btn-fav-filter"].setAttribute("aria-label",
    count > 0 && !state.favOnly
      ? count + " favoritas. Mostrar só as favoritas"
      : state.favOnly ? "Mostrar todas as músicas" : "Mostrar só as favoritas (0)");
  els["fav-count"].textContent = String(count);
  els["fav-count"].hidden = count === 0;
}

function burstHeart(index) {
  var card = els.coverflow.children[index];
  if (!card) { return; }
  var el = card.querySelector(".heart-burst");
  if (el && el.animate) {
    var frames = reducedMotion
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }]
      : [
          { transform: "scale(0.3) rotate(-8deg)", opacity: 0 },
          { transform: "scale(1.22) rotate(3deg)", opacity: 1, offset: 0.35 },
          { transform: "scale(1) rotate(0deg)", opacity: 1, offset: 0.55 },
          { transform: "scale(1.06) translateY(-14px)", opacity: 0 }
        ];
    el.animate(frames, { duration: reducedMotion ? 500 : 780, easing: "ease-out" });
  }
  if (reducedMotion) { return; }
  for (var i = 0; i < 8; i++) {
    var particle = document.createElement("span");
    particle.className = "heart-particle";
    particle.setAttribute("aria-hidden", "true");
    particle.innerHTML = HEART_SVG;
    card.appendChild(particle);
    var angle = (i / 8) * Math.PI * 2 + Math.random() * 0.5;
    var dx = Math.cos(angle) * 78;
    var dy = Math.sin(angle) * 78 - 18;
    var anim = particle.animate(
      [
        { transform: "translate(-50%,-50%) scale(0.9)", opacity: 1 },
        { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(0.25)", opacity: 0 }
      ],
      { duration: 620, easing: "ease-out" }
    );
    anim.onfinish = (function (node) {
      return function () { node.remove(); };
    })(particle);
  }
}

function afterFavChange(changedIndex) {
  refreshFavUI();
  if (!state.favOnly) {
    layoutCoverflow(viewPos);
    return;
  }
  var view = viewIndices();
  if (favCountInTracks() === 0) {
    state.favOnly = false;
    refreshFavUI();
    viewPos = viewPosOf(state.index);
    layoutCoverflow(viewPos);
    return;
  }
  if (view.indexOf(state.index) === -1) {
    /* a atual saiu do filtro: assenta na favorita vizinha */
    var target = view[Math.min(changedIndex, view.length - 1)];
    selectTrack(target, state.playing);
  } else {
    snapTo(viewPosOf(state.index), false);
    layoutCoverflow(viewPos);
  }
}

function toggleFavorite(index, withBurst) {
  var track = state.tracks[index];
  if (!track) { return; }
  var viewBefore = viewIndices();
  var posBefore = viewBefore.indexOf(index);
  if (isFav(track.id)) {
    state.favorites = state.favorites.filter(function (id) { return id !== track.id; });
    saveFavorites();
    var emptied = state.favOnly && favCountInTracks() === 0;
    announce("Tirei “" + track.title + "” das favoritas." + (emptied ? " Nenhuma favorita restou; mostrando todas." : ""));
  } else {
    state.favorites.push(track.id);
    saveFavorites();
    if (withBurst) { burstHeart(index); }
    announce("Adicionei “" + track.title + "” às favoritas.");
  }
  afterFavChange(posBefore === -1 ? 0 : posBefore);
}

function setFavOnly(on) {
  if (on && favCountInTracks() === 0) {
    announce("Nenhuma favorita ainda. Toque duas vezes numa capa ou use o coração para curtir.");
    refreshFavUI();
    return;
  }
  state.favOnly = on;
  refreshFavUI();
  if (on) {
    announce("Mostrando só as favoritas (" + favCountInTracks() + ").");
    if (!isFav(currentTrack().id)) {
      selectTrack(viewIndices()[0], state.playing);
    } else {
      snapTo(viewPosOf(state.index), false);
      layoutCoverflow(viewPos);
    }
  } else {
    announce("Mostrando todas as músicas.");
    snapTo(viewPosOf(state.index), false);
    layoutCoverflow(viewPos);
  }
}

/* ---------- Flip (verso do card) ---------- */

function cardInfoText(track) {
  var parts = [track.title + ", " + track.artist + ".", kindLabel(track) + "."];
  if (track.duration) { parts.push("Duração " + formatTime(track.duration) + "."); }
  if (track.note) { parts.push(track.note); }
  if (track.kind === "licensed") {
    parts.push(track.credit + ". Licensed under " + track.license + " " + track.licenseUrl);
  } else if (track.kind === "upload") {
    parts.push("Arquivo seu, salvo neste aparelho para ouvir offline.");
  } else {
    parts.push("Faixa demo gerada no navegador, capa, letra e som originais do Aurora Player.");
  }
  return parts.join(" ");
}

function setFlipped(on) {
  state.flipped = on;
  var covers = els.coverflow.children;
  for (var i = 0; i < covers.length; i++) {
    var isCurrent = i === state.index;
    covers[i].classList.toggle("is-flipped", on && isCurrent);
    var back = covers[i].querySelector(".card-back");
    if (back) {
      var visivel = on && isCurrent;
      back.setAttribute("aria-hidden", visivel ? "false" : "true");
      var links = back.querySelectorAll("a");
      for (var j = 0; j < links.length; j++) { links[j].tabIndex = visivel ? 0 : -1; }
    }
  }
  els["btn-flip"].setAttribute("aria-pressed", String(on));
  els["btn-flip"].setAttribute("aria-label", on
    ? "Voltar para a capa de " + currentTrack().title
    : "Ver informações e créditos de " + currentTrack().title);
  if (on) {
    resetTilt();
    els["card-info"].textContent = cardInfoText(currentTrack());
  }
}

/* ---------- Compartilhar ---------- */

function shareTrack(index) {
  var track = state.tracks[index];
  var url = track.kind === "upload" ? CANONICAL_URL : CANONICAL_URL + "?faixa=" + track.id;
  var text = track.kind === "upload"
    ? "Conheça o Aurora Player, meu player de música em tela cheia"
    : "Estou ouvindo " + track.title + " — " + track.artist + " no Aurora Player";
  function copyFallback() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + " " + url).then(function () {
        announce("Link copiado para compartilhar.");
      }, function () {
        announce("Link para compartilhar: " + url);
      });
    } else {
      announce("Link para compartilhar: " + url);
    }
  }
  if (navigator.share) {
    navigator.share({ title: "Aurora Player", text: text, url: url }).catch(function (err) {
      if (!err || err.name !== "AbortError") { copyFallback(); }
    });
  } else {
    copyFallback();
  }
}

/* ---------- Menu rápido do card ---------- */

var menuIndex = -1;
var menuReturnFocus = null;
var menuLongpressAt = 0;

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen();
  }
}

function openCardMenu(index, x, y, returnFocus, viaLongpress) {
  menuIndex = index;
  menuLongpressAt = viaLongpress ? performance.now() : 0;
  var menu = els["card-menu"];
  var track = state.tracks[index];
  menu.setAttribute("aria-label", "Opções de " + track.title);
  menu.querySelector('[data-menu="play"]').textContent =
    index === state.index && state.playing ? "Pausar" : "Tocar";
  menu.querySelector('[data-menu="fav"]').textContent =
    isFav(track.id) ? "Tirar das favoritas" : "Favoritar";
  menu.querySelector('[data-menu="flip"]').textContent =
    state.flipped && index === state.index ? "Ver capa do card" : "Ver verso do card";
  menu.querySelector('[data-menu="fullscreen"]').hidden = !document.fullscreenEnabled;
  var dlItem = menu.querySelector('[data-menu="download"]');
  var rmItem = menu.querySelector('[data-menu="remove"]');
  dlItem.hidden = track.kind !== "licensed";
  if (track.kind === "licensed") {
    dlItem.textContent = downloading[track.id]
      ? "Cancelar download (" + downloading[track.id].pct + "%)"
      : isDownloaded(track) ? "Remover download offline" : "Baixar para offline";
  }
  rmItem.hidden = track.kind !== "upload";
  els["style-panel"].hidden = true;
  document.getElementById("btn-style").setAttribute("aria-expanded", "false");
  menu.hidden = false;
  els["btn-card-menu"].setAttribute("aria-expanded", "true");
  var w = menu.offsetWidth;
  var h = menu.offsetHeight;
  menu.style.left = clamp(x, 12, Math.max(12, window.innerWidth - w - 12)) + "px";
  menu.style.top = clamp(y, 12, Math.max(12, window.innerHeight - h - 12)) + "px";
  menuReturnFocus = returnFocus || document.activeElement;
  var first = menu.querySelector("button:not([hidden])");
  if (first) { first.focus(); }
}

function closeCardMenu(restoreFocus) {
  if (els["card-menu"].hidden) { return; }
  els["card-menu"].hidden = true;
  els["btn-card-menu"].setAttribute("aria-expanded", "false");
  menuIndex = -1;
  if (restoreFocus && menuReturnFocus) {
    var target = menuReturnFocus.querySelector
      ? menuReturnFocus.querySelector(".cover-main") || menuReturnFocus
      : menuReturnFocus;
    if (target.focus) { target.focus(); }
  }
  menuReturnFocus = null;
}

function runMenuAction(action) {
  var index = menuIndex;
  closeCardMenu(false);
  if (index < 0) { return; }
  if (action === "play") {
    if (index === state.index) { togglePlay(); } else { selectTrack(index, true); }
  } else if (action === "fav") {
    toggleFavorite(index, true);
  } else if (action === "flip") {
    if (index !== state.index) { selectTrack(index, state.playing); }
    setFlipped(!state.flipped || index !== state.index);
  } else if (action === "download") {
    var dlTrack = state.tracks[index];
    if (downloading[dlTrack.id]) { cancelDownload(dlTrack); }
    else if (isDownloaded(dlTrack)) { removeDownload(dlTrack); }
    else { downloadLicensed(dlTrack); }
  } else if (action === "remove") {
    removeLibraryTrack(state.tracks[index].id);
  } else if (action === "share") {
    shareTrack(index);
  } else if (action === "fullscreen") {
    toggleFullscreen();
  }
}

/* ---------- Busca ---------- */

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function renderSearch(query) {
  var box = els["search-results"];
  box.innerHTML = "";
  var q = normalize(query.trim());
  var matches = state.tracks
    .map(function (track, i) { return { track: track, i: i }; })
    .filter(function (item) {
      if (state.favOnly && !isFav(item.track.id)) { return false; }
      return !q || normalize(item.track.title + " " + item.track.artist).indexOf(q) !== -1;
    });
  if (!matches.length) {
    var empty = document.createElement("li");
    empty.className = "search-empty";
    empty.textContent = state.favOnly
      ? "Nenhuma favorita com esse nome. Mostre todas as músicas ou confira a escrita."
      : "Nenhuma música encontrada. Adicione arquivos seus no botão + (Minha biblioteca).";
    box.appendChild(empty);
  }
  matches.slice(0, 40).forEach(function (item) {
    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "search-item" + (item.i === state.index ? " is-current" : "");
    var thumb = document.createElement("span");
    thumb.className = "search-thumb";
    fillCover(thumb, item.track);
    var text = document.createElement("span");
    var strong = document.createElement("strong");
    strong.textContent = item.track.title + (isFav(item.track.id) ? " ♥" : "");
    var span = document.createElement("span");
    span.textContent = item.track.artist +
      (item.track.kind === "licensed"
        ? isDownloaded(item.track) ? " · Licenciada · baixada" : " · Licenciada"
        : item.track.kind === "upload" ? " · Minha · offline" : "") +
      (!navigator.onLine && !isAvailableOffline(item.track) ? " · precisa de internet" : "");
    text.appendChild(strong);
    text.appendChild(span);
    btn.appendChild(thumb);
    btn.appendChild(text);
    btn.addEventListener("click", function () {
      box.hidden = true;
      els.search.value = "";
      if (state.favOnly && !isFav(item.track.id)) {
        state.favOnly = false;
        refreshFavUI();
      }
      selectTrack(item.i, true);
    });
    li.appendChild(btn);
    box.appendChild(li);
  });
  box.hidden = false;
}

/* ---------- Biblioteca pessoal offline (v3) ----------
   Músicas do aparelho ficam no IndexedDB (arquivo + metadados + capa
   re-encodada) e tocam sem internet. Licenciadas baixadas ficam no
   Cache Storage (aurora-audio-v1) com registro no IndexedDB.
   O arquivo nunca sai do aparelho; letra só com opt-in (LRCLIB). */

var DB_NAME = "aurora-player";
var AUDIO_CACHE = "aurora-audio-v1";
var MAX_FILE_BYTES = 100 * 1024 * 1024;
var libraryTracks = [];
var downloadedIds = {};
var downloading = {};
var importState = null;
var pendingUndo = null;
var undoTimer = null;
var dbPromise = null;
var clearConfirmTimer = null;

function cleanText(value, max) {
  var text = String(value || "").split("").filter(function (ch) {
    var code = ch.charCodeAt(0);
    return code > 31 && code !== 127 && !(code >= 0x200b && code <= 0x200f) &&
      !(code >= 0x202a && code <= 0x202e) && !(code >= 0x2066 && code <= 0x2069);
  }).join("").replace(/\s+/g, " ").trim();
  return text.slice(0, max || 90);
}

function formatBytes(bytes) {
  if (!bytes || bytes < 0) { return "0 MB"; }
  if (bytes < 1024 * 1024) { return Math.max(1, Math.round(bytes / 1024)) + " KB"; }
  var mb = bytes / (1024 * 1024);
  if (mb < 1024) { return mb.toFixed(mb < 10 ? 1 : 0).replace(".", ",") + " MB"; }
  return (mb / 1024).toFixed(1).replace(".", ",") + " GB";
}

function idbOpen() {
  if (dbPromise) { return dbPromise; }
  dbPromise = new Promise(function (resolve, reject) {
    if (!window.indexedDB) { reject(new Error("IndexedDB indisponível")); return; }
    var req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains("tracks")) { db.createObjectStore("tracks", { keyPath: "id" }); }
      if (!db.objectStoreNames.contains("audioBlobs")) { db.createObjectStore("audioBlobs"); }
      if (!db.objectStoreNames.contains("downloads")) { db.createObjectStore("downloads", { keyPath: "id" }); }
      /* v2 (karaokê): só adiciona a store de letras; nada existente é tocado */
      if (!db.objectStoreNames.contains("lyrics")) { db.createObjectStore("lyrics", { keyPath: "trackId" }); }
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
  return dbPromise;
}

function idbRequest(req) {
  return new Promise(function (resolve, reject) {
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}

function idbTx(stores, mode, work) {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(stores, mode);
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
      tx.onabort = function () { reject(tx.error || new Error("Transação cancelada")); };
      try { work(tx); } catch (e) { try { tx.abort(); } catch (ignored) { /* já abortada */ } reject(e); }
    });
  });
}

function idbGetAll(store) {
  return idbOpen().then(function (db) {
    return idbRequest(db.transaction(store, "readonly").objectStore(store).getAll());
  });
}

function saveLibraryTrack(track, file) {
  var record = {
    id: track.id, title: track.title, artist: track.artist, duration: track.duration,
    fileName: track.fileName, size: track.size, addedAt: track.addedAt,
    colors: track.colors, motif: track.motif, coverBlob: track.coverBlob || null
  };
  function write(data) {
    return idbTx(["tracks", "audioBlobs"], "readwrite", function (tx) {
      tx.objectStore("tracks").put(record);
      tx.objectStore("audioBlobs").put({ data: data, type: file.type || "audio/mpeg" }, track.id);
    });
  }
  return write(file).catch(function () {
    /* Safari antigo pode recusar Blob no IndexedDB: guarda os bytes. */
    return file.arrayBuffer().then(function (buffer) { return write(buffer); });
  });
}

function getAudioBlob(id) {
  return idbOpen().then(function (db) {
    return idbRequest(db.transaction("audioBlobs", "readonly").objectStore("audioBlobs").get(id));
  }).then(function (saved) {
    if (!saved) { return null; }
    if (saved.data instanceof Blob) { return saved.data; }
    if (saved.data) { return new Blob([saved.data], { type: saved.type || "audio/mpeg" }); }
    return null;
  });
}

function deleteLibraryRecord(id) {
  /* a letra salva apaga junto da música */
  return idbTx(["tracks", "audioBlobs", "lyrics"], "readwrite", function (tx) {
    tx.objectStore("tracks").delete(id);
    tx.objectStore("audioBlobs").delete(id);
    tx.objectStore("lyrics").delete(id);
  });
}

function trackFromRecord(record) {
  return {
    id: record.id, kind: "upload", title: record.title, artist: record.artist,
    motif: record.motif || "sun", colors: record.colors || ["#ff8a3d", "#7a2e5c", "#ffd23d"],
    duration: record.duration || 0, tempo: 100, lyrics: UPLOAD_LYRICS,
    note: "Sua música, salva neste aparelho para ouvir offline.",
    fileName: record.fileName, size: record.size, addedAt: record.addedAt,
    coverBlob: record.coverBlob || null, coverUrl: null
  };
}

function coverUrlOf(track) {
  if (track.coverBlob && !track.coverUrl) {
    track.coverUrl = URL.createObjectURL(track.coverBlob);
  }
  return track.coverUrl || null;
}

function fillCover(el, track) {
  var url = coverUrlOf(track);
  el.innerHTML = "";
  if (url) {
    var img = document.createElement("img");
    img.className = "cover-photo";
    img.alt = "";
    img.src = url;
    el.appendChild(img);
  } else {
    el.innerHTML = coverSvg(track);
  }
}

function rebuildTracks(keepId, fallbackIndex) {
  var currentId = keepId || (currentTrack() && currentTrack().id);
  state.tracks = DEMO_TRACKS.concat(LICENSED_TRACKS).concat(libraryTracks);
  var found = state.tracks.findIndex(function (t) { return t.id === currentId; });
  state.index = found !== -1 ? found : clamp(fallbackIndex || 0, 0, state.tracks.length - 1);
  buildCoverflow();
  viewPos = viewPosOf(state.index);
  renderTrack();
  layoutCoverflow(viewPos);
  renderLibrary();
  updateLibraryCount();
}

function updateLibraryCount() {
  var badge = els["library-count"];
  if (!badge) { return; }
  badge.textContent = String(libraryTracks.length);
  badge.hidden = libraryTracks.length === 0;
  els["btn-upload"].setAttribute("aria-label",
    libraryTracks.length
      ? libraryTracks.length + " suas salvas. Minha biblioteca: adicionar músicas do aparelho e ouvir offline"
      : "Minha biblioteca: adicionar músicas do aparelho e ouvir offline");
}

function loadLibrary() {
  return idbGetAll("tracks").then(function (records) {
    records.sort(function (a, b) { return (a.addedAt || 0) - (b.addedAt || 0); });
    libraryTracks = records.map(trackFromRecord);
    var keepId = currentTrack() && currentTrack().id;
    rebuildTracks(keepId, state.index);
  }).catch(function () {
    renderLibrary();
    updateLibraryCount();
  });
}

/* ---------- Metadados ID3 (parser próprio, com limites) ---------- */

function decodeId3Text(bytes, encoding) {
  var view = bytes;
  try {
    if (encoding === 3) { return new TextDecoder("utf-8").decode(view); }
    if (encoding === 1 || encoding === 2) {
      var label = "utf-16le";
      if (view.length >= 2 && view[0] === 0xfe && view[1] === 0xff) { label = "utf-16be"; }
      return new TextDecoder(label).decode(view);
    }
    return new TextDecoder("iso-8859-1").decode(view);
  } catch (e) {
    return "";
  }
}

function reencodeCover(blob) {
  if (!window.createImageBitmap || !document.createElement("canvas").toBlob) {
    return Promise.resolve(null);
  }
  return createImageBitmap(blob).then(function (bitmap) {
    var size = 512;
    var canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext("2d");
    var scale = Math.max(size / bitmap.width, size / bitmap.height);
    var w = bitmap.width * scale;
    var h = bitmap.height * scale;
    ctx.drawImage(bitmap, (size - w) / 2, (size - h) / 2, w, h);
    if (bitmap.close) { bitmap.close(); }
    return new Promise(function (resolve) {
      canvas.toBlob(function (out) { resolve(out || null); }, "image/jpeg", 0.85);
    });
  }).catch(function () { return null; });
}

function parseId3(file) {
  var empty = { title: "", artist: "", coverBlob: null };
  if (!/\.mp3$/i.test(file.name) && file.type !== "audio/mpeg") {
    return Promise.resolve(empty);
  }
  return file.slice(0, 10).arrayBuffer().then(function (headBuffer) {
    var head = new Uint8Array(headBuffer);
    if (head.length < 10 || head[0] !== 0x49 || head[1] !== 0x44 || head[2] !== 0x33) {
      return empty;
    }
    var major = head[3];
    var tagSize = ((head[6] & 0x7f) << 21) | ((head[7] & 0x7f) << 14) |
      ((head[8] & 0x7f) << 7) | (head[9] & 0x7f);
    if (tagSize <= 0 || tagSize > 16 * 1024 * 1024) { return empty; }
    return file.slice(10, 10 + Math.min(tagSize, file.size - 10)).arrayBuffer()
      .then(function (buffer) {
        var bytes = new Uint8Array(buffer);
        var out = { title: "", artist: "", coverBlob: null };
        var pos = 0;
        var frames = 0;
        while (pos + 10 <= bytes.length && frames < 200) {
          var id = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
          if (!/^[A-Z0-9]{4}$/.test(id)) { break; }
          var size;
          if (major === 4) {
            size = ((bytes[pos + 4] & 0x7f) << 21) | ((bytes[pos + 5] & 0x7f) << 14) |
              ((bytes[pos + 6] & 0x7f) << 7) | (bytes[pos + 7] & 0x7f);
          } else {
            size = (bytes[pos + 4] << 24) | (bytes[pos + 5] << 16) |
              (bytes[pos + 6] << 8) | bytes[pos + 7];
          }
          if (size <= 0 || pos + 10 + size > bytes.length) { break; }
          var frame = bytes.subarray(pos + 10, pos + 10 + size);
          frames += 1;
          if ((id === "TIT2" || id === "TPE1") && frame.length > 1) {
            var text = cleanText(decodeId3Text(frame.subarray(1), frame[0]).replace(/\0/g, " "), 90);
            if (id === "TIT2" && text) { out.title = text; }
            if (id === "TPE1" && text) { out.artist = text; }
          } else if (id === "APIC" && frame.length > 4 && !out.coverBlob) {
            var encoding = frame[0];
            var cursor = 1;
            while (cursor < frame.length && frame[cursor] !== 0) { cursor += 1; }
            cursor += 2; /* fim do mime + tipo da imagem */
            if (encoding === 1 || encoding === 2) {
              while (cursor + 1 < frame.length && !(frame[cursor] === 0 && frame[cursor + 1] === 0)) {
                cursor += 2;
              }
              cursor += 2;
            } else {
              while (cursor < frame.length && frame[cursor] !== 0) { cursor += 1; }
              cursor += 1;
            }
            if (cursor < frame.length) {
              var image = frame.subarray(cursor);
              var isJpeg = image[0] === 0xff && image[1] === 0xd8;
              var isPng = image[0] === 0x89 && image[1] === 0x50 && image[2] === 0x4e && image[3] === 0x47;
              if ((isJpeg || isPng) && image.length <= 5 * 1024 * 1024) {
                out.coverBlob = new Blob([image.slice()], { type: isJpeg ? "image/jpeg" : "image/png" });
              }
            }
          }
          pos += 10 + size;
        }
        if (out.coverBlob) {
          return reencodeCover(out.coverBlob).then(function (safe) {
            out.coverBlob = safe;
            return out;
          });
        }
        return out;
      });
  }).catch(function () { return empty; });
}

/* ---------- Importação ---------- */

var AUDIO_TYPES = {
  mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav",
  flac: "audio/flac", ogg: "audio/ogg", opus: "audio/ogg; codecs=opus"
};

function fileExtension(name) {
  var match = /\.([^.]+)$/.exec(name || "");
  return match ? match[1].toLowerCase() : "";
}

function looksLikeAudio(bytes) {
  if (bytes.length < 4) { return false; }
  var text4 = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) { return true; }
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) { return true; }
  if (text4 === "RIFF" || text4 === "fLaC" || text4 === "OggS") { return true; }
  if (bytes.length >= 8 && String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]) === "ftyp") {
    return true;
  }
  return false;
}

function probeDuration(file) {
  return new Promise(function (resolve) {
    var url = URL.createObjectURL(file);
    var probe = document.createElement("audio");
    var done = false;
    function finish(value) {
      if (done) { return; }
      done = true;
      probe.removeAttribute("src");
      URL.revokeObjectURL(url);
      resolve(value);
    }
    probe.preload = "metadata";
    probe.addEventListener("loadedmetadata", function () {
      finish(isFinite(probe.duration) && probe.duration > 0 ? probe.duration : 0);
    });
    probe.addEventListener("error", function () { finish(0); });
    setTimeout(function () { finish(0); }, 8000);
    probe.src = url;
  });
}

function titleFromFileName(name) {
  var raw = cleanText(name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " "), 90);
  var parts = raw.split(/\s+-\s+/);
  if (parts.length >= 2 && parts[0] && parts.slice(1).join(" - ")) {
    return { artist: cleanText(parts[0], 90), title: cleanText(parts.slice(1).join(" - "), 90) };
  }
  return { artist: "", title: raw || "Minha música" };
}

function setLibraryStatus(message) {
  var box = els["library-status"];
  if (!box) { return; }
  box.textContent = message || "";
  box.hidden = !message;
}

function requestPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () { /* segue sem garantia */ });
  }
}

function addFiles(fileList) {
  var files = Array.prototype.slice.call(fileList || []);
  if (!files.length || importState) { return Promise.resolve(); }
  importState = { cancelled: false, total: files.length, done: 0 };
  els["import-progress"].hidden = false;
  els["import-bar-fill"].style.width = "0%";
  setLibraryStatus("Adicionando " + files.length + (files.length === 1 ? " música…" : " músicas…"));
  requestPersistentStorage();

  var added = [];
  var skipped = 0;
  var errors = [];
  var seen = {};
  libraryTracks.forEach(function (t) { seen[(t.fileName || "").toLowerCase() + "|" + t.size] = true; });

  function step(index) {
    if (importState.cancelled || index >= files.length) {
      return finishImport(added, skipped, errors, importState.cancelled);
    }
    var file = files[index];
    importState.done = index;
    els["import-bar-fill"].style.width = Math.round((index / files.length) * 100) + "%";
    setLibraryStatus("Adicionando " + (index + 1) + " de " + files.length + ": " + cleanText(file.name, 60));

    return importOne(file, seen).then(function (result) {
      if (result.track) { added.push(result.track); }
      else if (result.duplicate) { skipped += 1; }
      else if (result.error) { errors.push(cleanText(file.name, 50) + " — " + result.error); }
      return step(index + 1);
    });
  }
  return step(0);
}

function importOne(file, seen) {
  var ext = fileExtension(file.name);
  var mime = AUDIO_TYPES[ext] || file.type || "";
  if (!AUDIO_TYPES[ext] && file.type.indexOf("audio/") !== 0) {
    return Promise.resolve({ error: "não é um arquivo de música (use MP3, M4A, AAC, WAV ou FLAC)" });
  }
  if (file.size > MAX_FILE_BYTES) {
    return Promise.resolve({ error: "arquivo grande demais (limite de 100 MB por música)" });
  }
  if (file.size === 0) {
    return Promise.resolve({ error: "arquivo vazio" });
  }
  var fingerprint = file.name.toLowerCase() + "|" + file.size;
  if (seen[fingerprint]) { return Promise.resolve({ duplicate: true }); }
  seen[fingerprint] = true;
  var probeEl = document.createElement("audio");
  if (mime && probeEl.canPlayType && probeEl.canPlayType(mime) === "") {
    return Promise.resolve({ error: "este navegador não toca esse formato" });
  }
  return file.slice(0, 16).arrayBuffer().then(function (buffer) {
    if (!looksLikeAudio(new Uint8Array(buffer))) {
      return { error: "não parece um arquivo de música válido" };
    }
    return probeDuration(file).then(function (duration) {
      if (!duration) {
        return { error: "não consegui ler essa música neste navegador" };
      }
      return parseId3(file).then(function (meta) {
        var fromName = titleFromFileName(file.name);
        var palettes = [
          ["#ff8a3d", "#7a2e5c", "#ffd23d"], ["#2fb9ff", "#123a6d", "#7df0d4"],
          ["#9b5cff", "#2c1454", "#ff7ad9"], ["#4ecb71", "#14532d", "#d7f75b"],
          ["#ff5d8f", "#6d1b4d", "#ffd23d"], ["#d9a441", "#4a2c0a", "#ffe9a8"]
        ];
        var motifs = ["sun", "wave", "moon", "flower"];
        var seed = libraryTracks.length;
        var track = {
          id: "u_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 9),
          kind: "upload",
          title: meta.title || fromName.title,
          artist: meta.artist || fromName.artist || "Do meu aparelho",
          motif: motifs[seed % motifs.length],
          colors: palettes[seed % palettes.length],
          duration: duration, tempo: 100, lyrics: UPLOAD_LYRICS,
          note: "Sua música, salva neste aparelho para ouvir offline.",
          fileName: file.name, size: file.size, addedAt: Date.now(),
          coverBlob: meta.coverBlob || null, coverUrl: null
        };
        return saveLibraryTrack(track, file).then(function () {
          libraryTracks.push(track);
          return { track: track };
        }).catch(function () {
          return { error: "sem espaço neste aparelho para salvar" };
        });
      });
    });
  }).catch(function () {
    return { error: "não consegui ler esse arquivo" };
  });
}

function finishImport(added, skipped, errors, cancelled) {
  importState = null;
  els["import-progress"].hidden = true;
  els["import-bar-fill"].style.width = "100%";
  var parts = [];
  if (added.length) {
    parts.push(added.length === 1
      ? "“" + added[0].title + "” salva neste aparelho. Já dá para ouvir offline."
      : added.length + " músicas salvas neste aparelho. Já dá para ouvir offline.");
  }
  if (skipped) {
    parts.push(skipped === 1 ? "1 já estava na biblioteca e foi pulada."
      : skipped + " já estavam na biblioteca e foram puladas.");
  }
  if (cancelled) { parts.push("Importação cancelada; o que já entrou ficou salvo."); }
  errors.forEach(function (line) { parts.push("Não entrou: " + line + "."); });
  if (!parts.length) { parts.push("Nenhuma música nova entrou."); }
  var summary = parts.join("\n");
  setLibraryStatus(summary);
  announce(parts[0]);
  updateStorageInfo();
  if (added.length) {
    var firstId = added[0].id;
    rebuildTracks(firstId, state.index);
    var idx = state.tracks.findIndex(function (t) { return t.id === firstId; });
    if (idx !== -1) { selectTrack(idx, added.length === 1); }
  } else {
    renderLibrary();
    updateLibraryCount();
  }
  return Promise.resolve();
}

/* ---------- Remover + desfazer ---------- */

function showUndo(message, undoFn) {
  clearTimeout(undoTimer);
  pendingUndo = undoFn;
  els["undo-text"].textContent = message;
  els["undo-bar"].hidden = false;
  undoTimer = setTimeout(hideUndo, 7000);
}

function hideUndo() {
  pendingUndo = null;
  els["undo-bar"].hidden = true;
}

function removeLibraryTrack(id) {
  var track = libraryTracks.filter(function (t) { return t.id === id; })[0];
  if (!track) { return; }
  var wasCurrent = currentTrack() && currentTrack().id === id;
  var wasPlaying = state.playing;
  var fallback = state.index;
  getAudioBlob(id).then(function (blob) {
    if (wasCurrent) { pause(); }
    libraryTracks = libraryTracks.filter(function (t) { return t.id !== id; });
    state.favorites = state.favorites.filter(function (fav) { return fav !== id; });
    saveFavorites();
    if (audio.loadedFileId === id) { audio.loadedFileId = null; }
    return deleteLibraryRecord(id).then(function () {
      rebuildTracks(wasCurrent ? null : (currentTrack() && currentTrack().id), fallback);
      if (wasCurrent && wasPlaying) { play(); }
      updateStorageInfo();
      announce("Removi “" + track.title + "” do aparelho.");
      showUndo("“" + track.title + "” removida.", function () {
        if (!blob) { return; }
        var file = new File([blob], track.fileName || track.title, { type: blob.type });
        saveLibraryTrack(track, file).then(function () {
          libraryTracks.push(track);
          libraryTracks.sort(function (a, b) { return (a.addedAt || 0) - (b.addedAt || 0); });
          rebuildTracks(track.id, state.index);
          announce("“" + track.title + "” voltou para a biblioteca.");
          updateStorageInfo();
        });
      });
    });
  }).catch(function () {
    announce("Não consegui remover “" + track.title + "” agora.");
  });
}

function clearLibrary() {
  if (!libraryTracks.length) {
    announce("Sua biblioteca já está vazia.");
    return;
  }
  var removed = libraryTracks.slice();
  var wasCurrentUpload = currentTrack() && currentTrack().kind === "upload";
  var fallback = state.index;
  Promise.all(removed.map(function (t) {
    return getAudioBlob(t.id).then(function (blob) { return { track: t, blob: blob }; });
  })).then(function (saved) {
    if (wasCurrentUpload) { pause(); }
    var ids = removed.map(function (t) { return t.id; });
    libraryTracks = [];
    state.favorites = state.favorites.filter(function (fav) { return ids.indexOf(fav) === -1; });
    saveFavorites();
    audio.loadedFileId = null;
    return Promise.all(ids.map(deleteLibraryRecord)).then(function () {
      rebuildTracks(wasCurrentUpload ? null : (currentTrack() && currentTrack().id), fallback);
      updateStorageInfo();
      announce("Removi todas as suas músicas deste aparelho.");
      showUndo("Todas as suas músicas foram removidas.", function () {
        Promise.all(saved.map(function (item) {
          if (!item.blob) { return null; }
          var file = new File([item.blob], item.track.fileName || item.track.title,
            { type: item.blob.type });
          return saveLibraryTrack(item.track, file);
        })).then(function () {
          libraryTracks = removed.slice();
          rebuildTracks(currentTrack() && currentTrack().id, state.index);
          announce("Suas músicas voltaram para a biblioteca.");
          updateStorageInfo();
        });
      });
    });
  }).catch(function () {
    announce("Não consegui remover tudo agora.");
  });
}

/* ---------- Downloads das licenciadas ---------- */

function licensedUrl(track) {
  return new URL(track.src, window.location.href).href;
}

function isDownloaded(track) {
  return !!downloadedIds[track.id];
}

function isAvailableOffline(track) {
  return track.kind !== "licensed" || isDownloaded(track);
}

function reconcileDownloads() {
  if (!window.caches) { renderLibrary(); return Promise.resolve(); }
  return caches.open(AUDIO_CACHE).then(function (cache) {
    return Promise.all(LICENSED_TRACKS.map(function (track) {
      return cache.match(licensedUrl(track)).then(function (resp) {
        if (!resp) { return null; }
        return resp.blob().then(function (blob) {
          downloadedIds[track.id] = blob.size;
          return idbTx(["downloads"], "readwrite", function (tx) {
            tx.objectStore("downloads").put({ id: track.id, bytes: blob.size, at: Date.now() });
          }).catch(function () { /* registro é só apoio */ });
        });
      });
    }));
  }).then(function () {
    buildCoverflow();
    layoutCoverflow(viewPos);
    renderLibrary();
    updateDownloadBtn();
    updateStorageInfo();
  }).catch(function () { renderLibrary(); });
}

function downloadLicensed(track) {
  if (isDownloaded(track) || downloading[track.id]) { return Promise.resolve(); }
  if (!navigator.onLine) {
    announce("Sem internet agora. Conecte para baixar “" + track.title + "” e ouvir offline depois.");
    return Promise.resolve();
  }
  if (!window.caches || !window.fetch) {
    announce("Este navegador não guarda downloads offline.");
    return Promise.resolve();
  }
  requestPersistentStorage();
  var controller = window.AbortController ? new AbortController() : null;
  downloading[track.id] = { pct: 0, controller: controller };
  renderLibrary();
  updateDownloadBtn();
  announce("Baixando “" + track.title + "” para ouvir offline…");
  return fetch(track.src, controller ? { signal: controller.signal } : undefined)
    .then(function (response) {
      if (!response.ok) { throw new Error("HTTP " + response.status); }
      var total = Number(response.headers.get("content-length")) || 0;
      if (!response.body || !response.body.getReader) {
        return response.blob();
      }
      var reader = response.body.getReader();
      var chunks = [];
      var received = 0;
      function pump() {
        return reader.read().then(function (result) {
          if (result.done) { return new Blob(chunks, { type: "audio/mpeg" }); }
          chunks.push(result.value);
          received += result.value.length;
          if (total > 0 && downloading[track.id]) {
            var pct = Math.min(99, Math.round((received / total) * 100));
            if (pct !== downloading[track.id].pct) {
              downloading[track.id].pct = pct;
              renderLibrary();
              updateDownloadBtn();
            }
          }
          return pump();
        });
      }
      return pump();
    })
    .then(function (blob) {
      return caches.open(AUDIO_CACHE).then(function (cache) {
        return cache.put(licensedUrl(track), new Response(blob, {
          headers: { "Content-Type": "audio/mpeg", "Content-Length": String(blob.size) }
        }));
      }).then(function () {
        downloadedIds[track.id] = blob.size;
        return idbTx(["downloads"], "readwrite", function (tx) {
          tx.objectStore("downloads").put({ id: track.id, bytes: blob.size, at: Date.now() });
        }).catch(function () { /* registro é só apoio */ });
      });
    })
    .then(function () {
      delete downloading[track.id];
      buildCoverflow();
      layoutCoverflow(viewPos);
      renderLibrary();
      updateDownloadBtn();
      updateStorageInfo();
      announce("“" + track.title + "” baixada. Agora toca sem internet.");
    })
    .catch(function (err) {
      var wasCancelled = downloading[track.id] && downloading[track.id].cancelled;
      delete downloading[track.id];
      renderLibrary();
      updateDownloadBtn();
      if (wasCancelled || (err && err.name === "AbortError")) {
        announce("Download de “" + track.title + "” cancelado.");
      } else {
        announce("Não consegui baixar “" + track.title + "”. Confira a internet e tente de novo.");
      }
    });
}

function cancelDownload(track) {
  var entry = downloading[track.id];
  if (entry) {
    entry.cancelled = true;
    if (entry.controller) { entry.controller.abort(); }
  }
}

function removeDownload(track) {
  if (!window.caches) { return; }
  caches.open(AUDIO_CACHE).then(function (cache) {
    return cache.match(licensedUrl(track)).then(function (resp) {
      return resp ? resp.blob() : null;
    }).then(function (blob) {
      return cache.delete(licensedUrl(track)).then(function () { return blob; });
    });
  }).then(function (blob) {
    delete downloadedIds[track.id];
    if (audio.loadedFileId === track.id) { audio.loadedFileId = null; }
    idbTx(["downloads"], "readwrite", function (tx) {
      tx.objectStore("downloads").delete(track.id);
    }).catch(function () { /* registro é só apoio */ });
    buildCoverflow();
    layoutCoverflow(viewPos);
    renderLibrary();
    updateDownloadBtn();
    updateStorageInfo();
    announce("Download de “" + track.title + "” removido deste aparelho.");
    if (blob) {
      showUndo("Download de “" + track.title + "” removido.", function () {
        caches.open(AUDIO_CACHE).then(function (cache) {
          return cache.put(licensedUrl(track), new Response(blob, {
            headers: { "Content-Type": "audio/mpeg", "Content-Length": String(blob.size) }
          }));
        }).then(function () {
          downloadedIds[track.id] = blob.size;
          buildCoverflow();
          layoutCoverflow(viewPos);
          renderLibrary();
          updateDownloadBtn();
          announce("“" + track.title + "” voltou a ficar salva offline.");
        });
      });
    }
  }).catch(function () {
    announce("Não consegui remover o download agora.");
  });
}

var downloadAllCancelled = false;
function downloadAllLicensed() {
  var pending = LICENSED_TRACKS.filter(function (t) { return !isDownloaded(t); });
  if (!pending.length) {
    announce("Todas as licenciadas já estão baixadas neste aparelho.");
    return;
  }
  if (!navigator.onLine) {
    announce("Sem internet agora. Conecte para baixar as licenciadas.");
    return;
  }
  downloadAllCancelled = false;
  announce("Baixando " + pending.length + " músicas licenciadas para offline…");
  function step(index) {
    if (downloadAllCancelled || index >= pending.length) {
      renderLibrary();
      return;
    }
    downloadLicensed(pending[index]).then(function () { step(index + 1); });
  }
  step(0);
}

/* ---------- Painel da biblioteca ---------- */

function libraryRow(track, kind) {
  var li = document.createElement("li");
  li.className = "library-item" + (currentTrack() && currentTrack().id === track.id ? " is-current" : "");
  li.dataset.trackId = track.id;
  var thumb = document.createElement("span");
  thumb.className = "library-thumb";
  thumb.setAttribute("aria-hidden", "true");
  fillCover(thumb, track);
  li.appendChild(thumb);

  var meta = document.createElement("span");
  meta.className = "library-meta";
  var strong = document.createElement("strong");
  strong.textContent = track.title;
  var span = document.createElement("span");
  if (kind === "own") {
    span.textContent = track.artist + " · " + formatTime(track.duration) + " · " + formatBytes(track.size);
  } else if (isDownloaded(track)) {
    span.textContent = track.artist + " · Baixada · offline · " + formatBytes(downloadedIds[track.id]);
  } else if (downloading[track.id]) {
    span.textContent = track.artist + " · Baixando " + downloading[track.id].pct + "%";
  } else {
    span.textContent = track.artist + " · " + formatTime(track.duration) +
      (navigator.onLine ? "" : " · precisa de internet");
  }
  meta.appendChild(strong);
  meta.appendChild(span);
  li.appendChild(meta);

  var playBtn = document.createElement("button");
  playBtn.type = "button";
  playBtn.className = "icon-btn";
  playBtn.dataset.libAction = "play";
  playBtn.dataset.trackId = track.id;
  var isCurrentPlaying = currentTrack() && currentTrack().id === track.id && state.playing;
  playBtn.setAttribute("aria-label", (isCurrentPlaying ? "Pausar " : "Tocar ") + track.title);
  playBtn.innerHTML = isCurrentPlaying
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>';
  li.appendChild(playBtn);

  if (kind === "own") {
    var favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.className = "icon-btn";
    favBtn.dataset.libAction = "fav";
    favBtn.dataset.trackId = track.id;
    favBtn.setAttribute("aria-pressed", String(isFav(track.id)));
    favBtn.setAttribute("aria-label", (isFav(track.id) ? "Tirar " : "Favoritar ") + track.title);
    favBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    li.appendChild(favBtn);

    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "icon-btn";
    removeBtn.dataset.libAction = "remove";
    removeBtn.dataset.trackId = track.id;
    removeBtn.setAttribute("aria-label", "Remover " + track.title + " do aparelho");
    removeBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2m-7 0 1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    li.appendChild(removeBtn);
  } else {
    var dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "download-btn";
    dlBtn.dataset.trackId = track.id;
    if (downloading[track.id]) {
      dlBtn.dataset.libAction = "cancel-download";
      dlBtn.textContent = "Cancelar " + downloading[track.id].pct + "%";
      dlBtn.setAttribute("aria-label", "Cancelar download de " + track.title);
    } else if (isDownloaded(track)) {
      dlBtn.dataset.libAction = "remove-download";
      dlBtn.textContent = "Baixada ✓";
      dlBtn.setAttribute("aria-pressed", "true");
      dlBtn.setAttribute("aria-label", track.title + " baixada para offline. Toque para remover o download");
    } else {
      dlBtn.dataset.libAction = "download";
      dlBtn.textContent = "Baixar";
      dlBtn.setAttribute("aria-pressed", "false");
      dlBtn.setAttribute("aria-label", "Baixar " + track.title + " para ouvir offline");
      if (!navigator.onLine) { dlBtn.disabled = true; }
    }
    li.appendChild(dlBtn);
  }
  return li;
}

function renderLibrary() {
  var list = els["library-list"];
  var downloads = els["download-list"];
  if (!list || !downloads) { return; }
  list.innerHTML = "";
  libraryTracks.forEach(function (track) { list.appendChild(libraryRow(track, "own")); });
  els["library-empty"].hidden = libraryTracks.length > 0;
  downloads.innerHTML = "";
  LICENSED_TRACKS.forEach(function (track) { downloads.appendChild(libraryRow(track, "licensed")); });
  var clearBtn = els["btn-clear-library"];
  clearBtn.hidden = libraryTracks.length === 0;
}

function updateStorageInfo() {
  var ownBytes = libraryTracks.reduce(function (sum, t) { return sum + (t.size || 0); }, 0);
  var dlBytes = Object.keys(downloadedIds).reduce(function (sum, id) {
    return sum + (downloadedIds[id] || 0);
  }, 0);
  var total = ownBytes + dlBytes;
  var base = libraryTracks.length + (libraryTracks.length === 1 ? " música sua" : " músicas suas") +
    " · " + formatBytes(total) + " neste aparelho";
  var info = els["storage-info"];
  if (navigator.storage && navigator.storage.estimate) {
    navigator.storage.estimate().then(function (est) {
      var extra = est && est.quota ? " de " + formatBytes(est.quota) + " disponíveis para o site" : "";
      info.textContent = "Espaço usado: " + base + extra + ".";
    }).catch(function () { info.textContent = "Espaço usado: " + base + "."; });
    if (navigator.storage.persisted) {
      navigator.storage.persisted().then(function (persisted) {
        els["storage-note"].hidden = !!persisted;
      }).catch(function () { els["storage-note"].hidden = false; });
    }
  } else {
    info.textContent = "Espaço usado: " + base + ".";
  }
}

var libraryReturnFocus = null;
function setLibraryPanel(open) {
  var panel = els["library-panel"];
  panel.hidden = !open;
  els["btn-upload"].setAttribute("aria-expanded", String(open));
  if (open) {
    els["style-panel"].hidden = true;
    document.getElementById("btn-style").setAttribute("aria-expanded", "false");
    closeCardMenu(false);
    renderLibrary();
    updateStorageInfo();
    libraryReturnFocus = document.activeElement;
    els["library-title"].focus();
  } else if (libraryReturnFocus && libraryReturnFocus.focus) {
    libraryReturnFocus.focus();
    libraryReturnFocus = null;
  }
}

function updateDownloadBtn() {
  var btn = els["btn-download"];
  if (!btn) { return; }
  var track = currentTrack();
  if (!track || track.kind !== "licensed") {
    btn.hidden = true;
    return;
  }
  btn.hidden = false;
  if (downloading[track.id]) {
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Baixando " + track.title + ": " + downloading[track.id].pct +
      "%. Toque para cancelar");
  } else if (isDownloaded(track)) {
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("aria-label", track.title + " baixada para offline. Toque para remover o download");
  } else {
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Baixar " + track.title + " para ouvir offline");
  }
}

function updateOfflineUI() {
  var offline = !navigator.onLine;
  document.body.classList.toggle("is-offline", offline);
  els["offline-badge"].hidden = !offline;
  renderLibrary();
  updateDownloadBtn();
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) { return; }
  var secure = window.location.protocol === "https:" ||
    window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
  if (!secure) { return; }
  var hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then(function () {
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (hadController) {
        announce("Nova versão do Aurora pronta. Suas músicas salvas continuam aqui.");
      }
      hadController = true;
    });
  }).catch(function () { /* sem SW, a biblioteca no aparelho continua valendo */ });
}

/* ---------- Preferências (validadas) ---------- */

function savePrefs() {
  try {
    localStorage.setItem("aurora-player", JSON.stringify({
      theme: state.theme, style: state.style, layout: state.layout,
      others: state.others, backdrop: state.backdrop, volume: state.volume,
      captions: state.captions, lyricsConsent: state.lyricsConsent
    }));
  } catch (e) { /* sem armazenamento, segue o jogo */ }
}

function loadPrefs() {
  try {
    var saved = JSON.parse(localStorage.getItem("aurora-player") || "null");
    if (!saved || typeof saved !== "object") { return; }
    if (THEMES.some(function (t) { return t.id === saved.theme; })) { state.theme = saved.theme; }
    if (["classic", "cinematic", "stage"].indexOf(saved.style) !== -1) { state.style = saved.style; }
    if (["standard", "lyric"].indexOf(saved.layout) !== -1) { state.layout = saved.layout; }
    if (["show", "hide"].indexOf(saved.others) !== -1) { state.others = saved.others; }
    if (typeof saved.backdrop === "boolean") { state.backdrop = saved.backdrop; }
    if (typeof saved.captions === "boolean") { state.captions = saved.captions; }
    if (typeof saved.lyricsConsent === "boolean") { state.lyricsConsent = saved.lyricsConsent; }
    if (typeof saved.volume === "number" && isFinite(saved.volume)) {
      state.volume = clamp(saved.volume, 0, 1);
    }
  } catch (e) { /* preferências inválidas são ignoradas */ }
}

function applyPrefs() {
  document.body.dataset.style = state.style;
  document.body.dataset.layout = state.layout;
  document.body.classList.toggle("hide-others", state.others === "hide");
  document.body.classList.toggle("no-backdrop", !state.backdrop);
  els["backdrop-toggle"].checked = state.backdrop;
  document.body.classList.toggle("lyrics-off", !state.captions);
  if (els["captions-toggle"]) { els["captions-toggle"].checked = state.captions; }
  if (els["lyrics-online-toggle"]) {
    els["lyrics-online-toggle"].checked = state.lyricsConsent === true;
  }
  if (els["btn-captions"]) {
    els["btn-captions"].setAttribute("aria-pressed", String(state.captions));
    els["btn-captions"].setAttribute("aria-label",
      state.captions ? LYRIC_TEXT.labelOn : LYRIC_TEXT.labelOff);
  }
  els.volume.value = String(Math.round(state.volume * 100));
  document.querySelectorAll("[data-style-option]").forEach(function (btn) {
    btn.setAttribute("aria-pressed", String(btn.dataset.styleOption === state.style));
  });
  document.querySelectorAll("[data-layout-option]").forEach(function (btn) {
    btn.setAttribute("aria-pressed", String(btn.dataset.layoutOption === state.layout));
  });
  document.querySelectorAll("[data-others-option]").forEach(function (btn) {
    btn.setAttribute("aria-pressed", String(btn.dataset.othersOption === state.others));
  });
  document.querySelectorAll("[data-theme]").forEach(function (btn) {
    btn.setAttribute("aria-pressed", String(btn.dataset.theme === state.theme));
  });
  applyColors();
  layoutCoverflow(viewPos);
}

function buildThemes() {
  THEMES.forEach(function (theme) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-swatch";
    btn.dataset.theme = theme.id;
    btn.setAttribute("aria-pressed", String(theme.id === state.theme));
    btn.setAttribute("aria-label", "Tema " + theme.name);
    var dot = document.createElement("i");
    dot.style.background = theme.swatch;
    var label = document.createElement("span");
    label.textContent = theme.name;
    btn.appendChild(dot);
    btn.appendChild(label);
    btn.addEventListener("click", function () {
      state.theme = theme.id;
      applyPrefs();
      savePrefs();
    });
    els["theme-grid"].appendChild(btn);
  });
}

/* ---------- Gestos dos cards (swipe, dois toques, segurar, tilt) ---------- */

var gesture = null;
var suppressNextClick = false;
var suppressClickTimer = null;
function suppressClick() {
  suppressNextClick = true;
  clearTimeout(suppressClickTimer);
  suppressClickTimer = setTimeout(function () { suppressNextClick = false; }, 1500);
}
var lastTap = { index: -1, time: 0 };
var pendingTapTimer = null;
var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

function hideGestureHint() {
  if (!els["gesture-hint"].hidden) {
    els["gesture-hint"].hidden = true;
    try { localStorage.setItem("aurora-hint-seen", "1"); } catch (e) { /* segue */ }
  }
}

function pxPerStep() {
  var card = els.coverflow.children[state.index];
  var width = card ? card.clientWidth : els.coverflow.clientWidth;
  return Math.max(60, width * 0.58);
}

function handleTap(g) {
  var now = performance.now();
  var isDouble = lastTap.index === g.index && now - lastTap.time < 400;
  lastTap = { index: g.index, time: now };
  hideGestureHint();
  if (isDouble) {
    clearTimeout(pendingTapTimer);
    pendingTapTimer = null;
    lastTap = { index: -1, time: 0 };
    suppressClick();
    toggleFavorite(g.index, true);
    return;
  }
  if (g.index === state.index) {
    /* espera o possível 2º toque antes de tocar/pausar */
    suppressClick();
    clearTimeout(pendingTapTimer);
    pendingTapTimer = setTimeout(function () { togglePlay(); }, 270);
  }
  /* vizinho: o clique nativo do botão seleciona e toca na hora */
}

function initCardGestures() {
  var zone = els.coverflow;

  zone.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest("a")) { return; }
    if (gesture || (e.pointerType === "mouse" && e.button !== 0)) { return; }
    var card = e.target.closest(".cover");
    if (!card || card.hidden) { return; }
    cancelViewAnim();
    gesture = {
      id: e.pointerId, type: e.pointerType,
      index: Number(card.dataset.index),
      startX: e.clientX, startY: e.clientY,
      startPos: viewPos, mode: "pending", startTime: performance.now(),
      samples: [{ x: e.clientX, t: performance.now() }],
      longTimer: null
    };
    tilt.tPress = 0.98;
    gesture.longTimer = setTimeout(function () {
      if (gesture && gesture.mode === "pending") {
        gesture.mode = "longpress";
        suppressClick();
        tilt.tPress = 1;
        if (navigator.vibrate) { navigator.vibrate(10); }
        hideGestureHint();
        openCardMenu(gesture.index, gesture.startX, gesture.startY, card, true);
      }
    }, 500);
  });

  zone.addEventListener("pointermove", function (e) {
    if (!gesture || e.pointerId !== gesture.id) { return; }
    var dx = e.clientX - gesture.startX;
    var dy = e.clientY - gesture.startY;
    if (gesture.mode === "pending") {
      var threshold = gesture.type === "mouse" ? 6 : 10;
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) { return; }
      clearTimeout(gesture.longTimer);
      tilt.tPress = 1;
      if (Math.abs(dy) > Math.abs(dx) * 1.2) { gesture = null; return; }
      gesture.mode = "dragging";
      zone.classList.add("is-dragging");
      try { zone.setPointerCapture(e.pointerId); } catch (err) { /* captura opcional */ }
      setFlipped(false);
      hideGestureHint();
    }
    if (gesture.mode === "longpress" && Math.abs(dx) > 24) {
      /* arrastou depois do menu abrir: o arrasto assume */
      closeCardMenu(false);
      gesture.mode = "dragging";
      zone.classList.add("is-dragging");
      try { zone.setPointerCapture(e.pointerId); } catch (err) { /* captura opcional */ }
      setFlipped(false);
    }
    if (gesture.mode !== "dragging") { return; }
    var now = performance.now();
    gesture.samples.push({ x: e.clientX, t: now });
    while (gesture.samples.length > 2 && now - gesture.samples[0].t > 100) {
      gesture.samples.shift();
    }
    var maxPos = viewIndices().length - 1;
    var raw = gesture.startPos - dx / pxPerStep();
    viewPos = raw < 0 ? raw * 0.35 : raw > maxPos ? maxPos + (raw - maxPos) * 0.35 : raw;
    layoutCoverflow(viewPos);
    if (!reducedMotion) { tilt.ty = clamp(-dx * 0.02, -7, 7); }
  });

  function endGesture(e, cancelled) {
    if (!gesture || e.pointerId !== gesture.id) { return; }
    clearTimeout(gesture.longTimer);
    var g = gesture;
    gesture = null;
    tilt.tPress = 1;
    zone.classList.remove("is-dragging");
    if (g.mode === "dragging") {
      suppressClick();
      tilt.ty = 0;
      var s = g.samples;
      var dt = Math.max(1, s[s.length - 1].t - s[0].t);
      var vx = (s[s.length - 1].x - s[0].x) / dt * 1000;
      var projected = clamp(viewPos - (vx / pxPerStep()) * 0.18, viewPos - 1.2, viewPos + 1.2);
      var target = clamp(Math.round(projected), 0, viewIndices().length - 1);
      target = clamp(target, Math.floor(g.startPos) - 2, Math.ceil(g.startPos) + 2);
      snapTo(target, true);
    } else if (g.mode === "pending" && !cancelled) {
      var moved = Math.abs(e.clientX - g.startX) + Math.abs(e.clientY - g.startY);
      if (moved > 12 || performance.now() - g.startTime > 450) {
        suppressClick();
        snapTo(clamp(Math.round(viewPos), 0, viewIndices().length - 1), true);
      } else {
        handleTap(g);
      }
    }
  }
  zone.addEventListener("pointerup", function (e) { endGesture(e, false); });
  zone.addEventListener("pointercancel", function (e) { endGesture(e, true); });

  zone.addEventListener("click", function (e) {
    if (suppressNextClick && e.detail !== 0) {
      suppressNextClick = false;
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  zone.addEventListener("contextmenu", function (e) {
    var card = e.target.closest(".cover");
    if (!card) { return; }
    e.preventDefault();
    openCardMenu(Number(card.dataset.index), e.clientX, e.clientY, card);
  });

  /* vizinho levanta no hover/foco */
  zone.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") { return; }
    var card = e.target.closest(".cover");
    var idx = card ? Number(card.dataset.index) : -1;
    if (idx !== state.hoverIndex) {
      state.hoverIndex = idx;
      layoutCoverflow(viewPos);
    }
  });
  zone.addEventListener("pointerleave", function () {
    state.hoverIndex = -1;
    layoutCoverflow(viewPos);
    resetTilt();
  });
  zone.addEventListener("focusin", function (e) {
    var card = e.target.closest(".cover");
    if (card) {
      state.hoverIndex = Number(card.dataset.index);
      layoutCoverflow(viewPos);
    }
  });
  zone.addEventListener("focusout", function () {
    state.hoverIndex = -1;
    layoutCoverflow(viewPos);
  });

  /* tilt + glare + parallax seguindo o mouse sobre o card atual */
  els["cover-zone"].addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") { return; }
    if (!finePointer.matches || reducedMotion || state.flipped || gesture) { return; }
    var card = els.coverflow.children[state.index];
    if (!card) { return; }
    var r = card.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width - 0.5;
    var py = (e.clientY - r.top) / r.height - 0.5;
    if (Math.abs(px) > 0.62 || Math.abs(py) > 0.62) {
      tilt.tx = 0; tilt.ty = 0; tilt.tGlare = 0;
      return;
    }
    tilt.ty = px * 20;
    tilt.tx = -py * 16;
    tilt.tGlare = 1;
    card.style.setProperty("--mx", ((px + 0.5) * 100) + "%");
    card.style.setProperty("--my", ((py + 0.5) * 100) + "%");
    card.style.setProperty("--par-x", (-px * 12) + "px");
    card.style.setProperty("--par-y", (-py * 12) + "px");
  }, { passive: true });
  els["cover-zone"].addEventListener("pointerleave", resetTilt);
}

/* ---------- Eventos ---------- */

function bindEvents() {
  els["btn-play"].addEventListener("click", togglePlay);
  document.getElementById("btn-next").addEventListener("click", function () { nextTrack(state.playing); });
  document.getElementById("btn-forward").addEventListener("click", function () { nextTrack(state.playing); });
  document.getElementById("btn-prev").addEventListener("click", function () { stepTrack(-1, state.playing); });
  document.getElementById("btn-back").addEventListener("click", function () { stepTrack(-1, state.playing); });

  var shuffleBtn = document.getElementById("btn-shuffle");
  shuffleBtn.addEventListener("click", function () {
    state.shuffle = !state.shuffle;
    shuffleBtn.setAttribute("aria-pressed", String(state.shuffle));
  });
  var repeatBtn = document.getElementById("btn-repeat");
  repeatBtn.addEventListener("click", function () {
    state.repeat = !state.repeat;
    repeatBtn.setAttribute("aria-pressed", String(state.repeat));
  });

  els["btn-fav"].addEventListener("click", function () {
    toggleFavorite(state.index, true);
  });
  els["btn-flip"].addEventListener("click", function () {
    setFlipped(!state.flipped);
  });
  els["btn-fav-filter"].addEventListener("click", function () {
    setFavOnly(!state.favOnly);
  });
  els["btn-card-menu"].addEventListener("click", function () {
    if (els["card-menu"].hidden) {
      var r = els["btn-card-menu"].getBoundingClientRect();
      openCardMenu(state.index, r.left, r.top - 290, els["btn-card-menu"]);
    } else {
      closeCardMenu(true);
    }
  });
  els["card-menu"].addEventListener("click", function (e) {
    var item = e.target.closest("[data-menu]");
    if (!item) { return; }
    /* soltar o dedo que abriu o menu não pode ativar o item embaixo dele */
    if (e.detail !== 0 && menuLongpressAt && performance.now() - menuLongpressAt < 900) {
      menuLongpressAt = 0;
      return;
    }
    runMenuAction(item.dataset.menu);
  });
  els["card-menu"].addEventListener("keydown", function (e) {
    var items = Array.prototype.slice.call(
      els["card-menu"].querySelectorAll("button:not([hidden])")
    );
    var pos = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(pos + 1) % items.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(pos - 1 + items.length) % items.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1].focus();
    } else if (e.key === "Tab") {
      closeCardMenu(false);
    }
  });
  document.addEventListener("pointerdown", function (e) {
    if (!els["card-menu"].hidden &&
        !e.target.closest("#card-menu") && !e.target.closest("#btn-card-menu")) {
      closeCardMenu(false);
    }
  }, true);

  audio.fileEl.addEventListener("seeked", function () {
    if (isFileTrack(currentTrack()) && audio.loadedFileId === currentTrack().id) {
      updateLyrics(position());
    }
  });
  audio.fileEl.addEventListener("timeupdate", function () {
    if (!state.playing && isFileTrack(currentTrack()) &&
        audio.loadedFileId === currentTrack().id) {
      updateLyrics(position());
    }
  });
  audio.fileEl.addEventListener("ended", function () {
    if (isFileTrack(currentTrack()) && audio.loadedFileId === currentTrack().id) {
      onEnded();
    }
  });
  audio.fileEl.addEventListener("loadedmetadata", function () {
    if (audio.pendingSeek && audio.pendingSeek.id === audio.loadedFileId) {
      try { audio.fileEl.currentTime = audio.pendingSeek.time; } catch (e) { /* segue */ }
      audio.pendingSeek = null;
    }
    updateProgress();
    var track = currentTrack();
    if (isFileTrack(track) && audio.loadedFileId === track.id) {
      var card = els.coverflow.children[state.index];
      var meta = card && card.querySelector(".back-meta");
      if (meta && isFinite(audio.fileEl.duration)) {
        meta.textContent = formatTime(audio.fileEl.duration);
      }
    }
  });
  audio.fileEl.addEventListener("error", function () {
    var track = currentTrack();
    if (isFileTrack(track) && audio.loadedFileId === track.id && state.playing) {
      state.playing = false;
      setPlayingUI();
      announce("Não consegui tocar “" + track.title + "” neste navegador.");
    }
  });

  els.seek.addEventListener("input", function () {
    var total = duration();
    if (total > 0) { seekTo((Number(els.seek.value) / 1000) * total); }
  });
  els.volume.addEventListener("input", function () {
    state.volume = Number(els.volume.value) / 100;
    if (audio.master) { audio.master.gain.value = state.volume * 0.9; }
    audio.fileEl.volume = state.volume;
    savePrefs();
  });

  var styleBtn = document.getElementById("btn-style");
  var panel = els["style-panel"];
  function setPanel(open) {
    panel.hidden = !open;
    styleBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      closeCardMenu(false);
      if (!els["library-panel"].hidden) { setLibraryPanel(false); }
    }
  }
  styleBtn.addEventListener("click", function () { setPanel(panel.hidden); });
  document.getElementById("btn-close-panel").addEventListener("click", function () { setPanel(false); });

  document.querySelectorAll("[data-style-option]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.style = btn.dataset.styleOption;
      applyPrefs();
      savePrefs();
    });
  });
  document.querySelectorAll("[data-layout-option]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.layout = btn.dataset.layoutOption;
      applyPrefs();
      savePrefs();
    });
  });
  document.querySelectorAll("[data-others-option]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.others = btn.dataset.othersOption;
      applyPrefs();
      savePrefs();
    });
  });
  els["backdrop-toggle"].addEventListener("change", function () {
    state.backdrop = els["backdrop-toggle"].checked;
    applyPrefs();
    savePrefs();
  });
  els["btn-captions"].addEventListener("click", function () {
    setCaptions(!state.captions, true);
  });
  els["captions-toggle"].addEventListener("change", function () {
    setCaptions(els["captions-toggle"].checked, false);
  });
  els["lyrics-online-toggle"].addEventListener("change", function () {
    var granted = els["lyrics-online-toggle"].checked;
    setLyricsConsent(granted);
    var track = currentTrack();
    if (!granted) {
      abortLyricFetch();
      if (track && track.kind === "upload" &&
          ["loading", "error", "offline-empty"].indexOf(lyricView.state) !== -1) {
        lyricView.consentOpen = true;
        setLyricState("consent", "", "", null);
        updateLyrics(position());
      }
    } else if (track && track.kind === "upload" && state.captions &&
        ["consent", "empty", "error", "offline-empty"].indexOf(lyricView.state) !== -1) {
      lyricView.suppressedTrackId = null;
      lyricView.trackId = null;
      ensureLyrics(track, true);
    }
  });
  els["btn-lyric-consent-yes"].addEventListener("click", function () {
    setLyricsConsent(true);
    lyricView.consentOpen = false;
    lyricView.suppressedTrackId = null;
    var track = currentTrack();
    if (track) { decideUploadLyrics(track, true); }
  });
  els["btn-lyric-consent-no"].addEventListener("click", function () {
    setLyricsConsent(false);
    lyricView.consentOpen = false;
    setLyricState("empty", "", "", "search");
    lyricView.message = null;
    lyricView.messageSub = null;
    updateLyrics(position());
  });
  els["btn-lyric-action"].addEventListener("click", function () {
    var track = currentTrack();
    if (!track || track.kind !== "upload") { return; }
    lyricView.suppressedTrackId = null;
    if (state.lyricsConsent !== true) {
      lyricView.consentOpen = true;
      setLyricState("consent", "", "", null);
      updateLyrics(position());
      els["btn-lyric-consent-yes"].focus();
      return;
    }
    decideUploadLyrics(track, true);
  });
  els["btn-clear-lyrics"].addEventListener("click", function () {
    clearLyricCache().then(function () {
      var track = currentTrack();
      if (track && track.kind === "upload") {
        /* não rebusca na hora: apagar é apagar (botão Buscar traz de volta) */
        lyricView.suppressedTrackId = track.id;
        lyricView.lines = [];
        lyricView.plainLines = [];
        setLyricState("empty", "", "", "search");
        updateLyrics(position());
      }
      announce("Letras salvas apagadas deste aparelho.");
    }).catch(function () {
      announce("Não consegui apagar as letras salvas agora.");
    });
  });

  els.search.addEventListener("input", function () { renderSearch(els.search.value); });
  els.search.addEventListener("focus", function () { renderSearch(els.search.value); });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".search-wrap")) { els["search-results"].hidden = true; }
  });

  document.getElementById("btn-upload").addEventListener("click", function () {
    setLibraryPanel(els["library-panel"].hidden);
  });
  document.getElementById("btn-close-library").addEventListener("click", function () {
    setLibraryPanel(false);
  });
  document.getElementById("btn-add-music").addEventListener("click", function () {
    els["file-input"].click();
  });
  els["file-input"].addEventListener("change", function () {
    var chosen = Array.prototype.slice.call(els["file-input"].files || []);
    els["file-input"].value = "";
    addFiles(chosen);
  });
  document.getElementById("btn-cancel-import").addEventListener("click", function () {
    if (importState) { importState.cancelled = true; }
  });
  document.getElementById("btn-download-all").addEventListener("click", downloadAllLicensed);
  els["btn-download"].addEventListener("click", function () {
    var track = currentTrack();
    if (!track || track.kind !== "licensed") { return; }
    if (downloading[track.id]) { cancelDownload(track); }
    else if (isDownloaded(track)) { removeDownload(track); }
    else { downloadLicensed(track); }
  });
  document.getElementById("btn-undo").addEventListener("click", function () {
    var fn = pendingUndo;
    hideUndo();
    if (fn) { fn(); }
  });
  els["btn-clear-library"].addEventListener("click", function () {
    var btn = els["btn-clear-library"];
    if (!btn.classList.contains("is-confirm")) {
      btn.classList.add("is-confirm");
      btn.textContent = "Confirmar: remover todas as minhas músicas";
      clearTimeout(clearConfirmTimer);
      clearConfirmTimer = setTimeout(function () {
        btn.classList.remove("is-confirm");
        btn.textContent = "Remover todas as minhas músicas";
      }, 5000);
      return;
    }
    clearTimeout(clearConfirmTimer);
    btn.classList.remove("is-confirm");
    btn.textContent = "Remover todas as minhas músicas";
    clearLibrary();
  });
  function libraryClick(event) {
    var btn = event.target.closest("[data-lib-action]");
    if (!btn) { return; }
    var id = btn.dataset.trackId;
    var index = state.tracks.findIndex(function (t) { return t.id === id; });
    var track = state.tracks[index];
    if (!track) { return; }
    var action = btn.dataset.libAction;
    if (action === "play") {
      if (index === state.index) { togglePlay(); } else { selectTrack(index, true); }
      renderLibrary();
    } else if (action === "fav") {
      toggleFavorite(index, false);
      renderLibrary();
    } else if (action === "remove") {
      removeLibraryTrack(id);
    } else if (action === "download") {
      downloadLicensed(track);
    } else if (action === "cancel-download") {
      downloadAllCancelled = true;
      cancelDownload(track);
    } else if (action === "remove-download") {
      removeDownload(track);
    }
  }
  els["library-list"].addEventListener("click", libraryClick);
  els["download-list"].addEventListener("click", libraryClick);

  /* arrastar-e-soltar (desktop): soltar arquivos em qualquer lugar */
  var dragDepth = 0;
  window.addEventListener("dragenter", function (event) {
    if (event.dataTransfer && Array.prototype.indexOf.call(event.dataTransfer.types, "Files") !== -1) {
      dragDepth += 1;
      els["drop-overlay"].hidden = false;
    }
  });
  window.addEventListener("dragover", function (event) { event.preventDefault(); });
  window.addEventListener("dragleave", function () {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) { els["drop-overlay"].hidden = true; }
  });
  window.addEventListener("drop", function (event) {
    event.preventDefault();
    dragDepth = 0;
    els["drop-overlay"].hidden = true;
    if (event.dataTransfer && event.dataTransfer.files.length) {
      setLibraryPanel(true);
      addFiles(event.dataTransfer.files);
    }
  });

  window.addEventListener("online", function () {
    updateOfflineUI();
    announce("Internet de volta.");
    var track = currentTrack();
    if (track && track.kind === "upload" && state.captions &&
        state.lyricsConsent === true && lyricView.state === "offline-empty") {
      decideUploadLyrics(track, true);
    }
  });
  window.addEventListener("offline", function () {
    updateOfflineUI();
    announce("Sem internet. Tocando o que está salvo neste aparelho.");
    var track = currentTrack();
    if (track && track.kind === "upload" && state.captions &&
        lyricView.state === "loading") {
      abortLyricFetch();
      lyricView.trackId = track.id;
      setLyricState("offline-empty", "", "", "retry");
      updateLyrics(position());
    } else if (track && track.kind === "upload" && state.captions &&
        (lyricView.state === "ready" || lyricView.state === "plain") &&
        lyricView.source === LYRIC_TEXT.source) {
      setLyricState("offline-cached", LYRIC_TEXT.offlineCached, LYRIC_TEXT.source, null);
      updateLyrics(position());
    }
  });

  document.getElementById("btn-fullscreen").addEventListener("click", toggleFullscreen);

  if (reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener("change", function (e) {
      reducedMotion = e.matches;
      resetTilt();
      pulse.level = 0;
      vizSettled = false;
    });
  }

  document.addEventListener("keydown", function (event) {
    var active = document.activeElement;
    var typing = active && /INPUT|TEXTAREA|SELECT/.test(active.tagName);
    if (event.key === "/" && !typing) {
      event.preventDefault();
      els.search.focus();
      return;
    }
    if (typing) { return; }
    var key = event.key.toLowerCase();
    if (event.key === " " || key === "k") {
      /* espaço com botão focado é ativação nativa do botão, sem toggle duplo */
      if (event.key === " " && active && active.tagName === "BUTTON") { return; }
      event.preventDefault();
      togglePlay();
    } else if (event.key === "ArrowRight") {
      if (els["card-menu"].hidden) {
        if (event.shiftKey) { seekTo(position() + 10); } else { nextTrack(state.playing); }
      }
    } else if (event.key === "ArrowLeft") {
      if (els["card-menu"].hidden) {
        if (event.shiftKey) { seekTo(position() - 10); } else { stepTrack(-1, state.playing); }
      }
    } else if (key === "c" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      setCaptions(!state.captions, true);
    } else if (key === "b") {
      setLibraryPanel(els["library-panel"].hidden);
    } else if (key === "f" && event.shiftKey) {
      setFavOnly(!state.favOnly);
    } else if (key === "f") {
      toggleFavorite(state.index, true);
    } else if (key === "i") {
      setFlipped(!state.flipped);
    } else if (key === "m" || event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
      event.preventDefault();
      var card = els.coverflow.children[state.index];
      var r = card ? card.getBoundingClientRect() : { left: 40, top: 120 };
      openCardMenu(state.index, r.left + 24, r.top + 24, card || active);
    } else if (event.key === "Home") {
      selectTrack(viewIndices()[0], state.playing);
    } else if (event.key === "End") {
      var view = viewIndices();
      selectTrack(view[view.length - 1], state.playing);
    } else if (event.key === "Escape") {
      if (!els["card-menu"].hidden) {
        closeCardMenu(true);
      } else if (!els["library-panel"].hidden) {
        setLibraryPanel(false);
      } else if (state.flipped) {
        setFlipped(false);
      } else {
        setPanel(false);
        els["search-results"].hidden = true;
      }
    }
  });
}

/* ---------- Início ---------- */

loadPrefs();
loadFavorites();
buildThemes();
buildCoverflow();
bindEvents();
initCardGestures();
applyPrefs();

/* link compartilhado ?faixa=<id>: só ids do catálogo, sem refletir valor cru */
try {
  var faixa = new URLSearchParams(window.location.search).get("faixa");
  var faixaIndex = faixa ? state.tracks.findIndex(function (t) { return t.id === faixa; }) : -1;
  if (faixaIndex > 0) {
    state.index = faixaIndex;
    viewPos = viewPosOf(faixaIndex);
  }
} catch (e) { /* parâmetro inválido é ignorado */ }

try {
  if (!localStorage.getItem("aurora-hint-seen")) {
    els["gesture-hint"].hidden = false;
    setTimeout(hideGestureHint, 7000);
  }
} catch (e) { /* segue sem dica */ }

renderTrack();
layoutCoverflow(viewPos);
updateOfflineUI();
renderLibrary();
updateLibraryCount();
loadLibrary().then(reconcileDownloads);
registerServiceWorker();
updateClock();
setInterval(updateClock, 20000);
requestAnimationFrame(tick);
