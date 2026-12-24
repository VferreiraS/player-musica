"use strict";

/* Aurora Player — código próprio, sem dependências.
   Faixas demo: capas SVG geradas aqui e áudio ambiente gerado via WebAudio.
   Música do usuário: toca local pelo aparelho, nada é enviado para servidor. */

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

function coverSvg(track) {
  var c = track.colors;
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
  } else {
    motif = '<circle cx="200" cy="150" r="58" fill="' + c[2] + '"/>' +
      '<path d="M-10 500 L130 285 L235 430 L320 320 L420 500Z" fill="' + c[1] + '"/>' +
      '<path d="M-10 500 L90 365 L190 500Z" fill="' + c[0] + '" opacity="0.9"/>' +
      '<path d="M130 285 l26 38 -26 12 -24-14Z" fill="#ffffff" opacity="0.9"/>';
  }
  return '<svg viewBox="0 0 400 500" role="img" aria-label="Capa de ' + track.title + '">' +
    '<defs><linearGradient id="g-' + track.id + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c[0] + '"/><stop offset="0.55" stop-color="' + c[1] + '"/>' +
    '<stop offset="1" stop-color="#1c0d07"/></linearGradient></defs>' +
    '<rect width="400" height="500" fill="url(#g-' + track.id + ')"/>' + motif + "</svg>";
}

var DEMO_TRACKS = [
  {
    id: "aurora", title: "Aurora de Domingo", artist: "Aurora Sessions", motif: "sun",
    colors: ["#ff8a3d", "#c22e2e", "#ffd23d"], duration: 56, tempo: 76, root: 261.63,
    chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]],
    lyrics: [
      "O sol nasceu na minha janela", "e pintou o quarto de dourado",
      "eu levantei sem pressa nenhuma", "com o coração descansado",
      "domingo bom é assim", "sem relógio e sem fim",
      "só a luz entrando devagar", "e a vida pedindo pra ficar"
    ]
  },
  {
    id: "mare", title: "Maré Baixa", artist: "Aurora Sessions", motif: "wave",
    colors: ["#1d7fb8", "#0b3d5c", "#ffe3a3"], duration: 60, tempo: 68, root: 220,
    chords: [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [3, 7, 10]],
    lyrics: [
      "A maré baixou na areia", "deixou concha e pegada",
      "o vento conta uma história", "que a onda já levou",
      "eu fico olhando o horizonte", "onde o azul vira céu",
      "e o meu pensamento navega", "sem âncora e sem véu"
    ]
  },
  {
    id: "neon", title: "Cidade em Neon", artist: "Aurora Sessions", motif: "city",
    colors: ["#7b3ff2", "#241254", "#ff4ecd"], duration: 52, tempo: 92, root: 293.66,
    chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]],
    lyrics: [
      "A cidade acende em neon", "cada rua é um refrão",
      "eu caminho sem destino", "com a noite na mão",
      "luz rosa, luz azul", "batendo no meu peito",
      "se a vida é um palco aberto", "eu entro do meu jeito"
    ]
  },
  {
    id: "girassol", title: "Girassol Elétrico", artist: "Aurora Sessions", motif: "flower",
    colors: ["#f2a03d", "#7a4a12", "#ffd23d"], duration: 58, tempo: 82, root: 246.94,
    chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]],
    lyrics: [
      "Meu girassol elétrico", "gira procurando o sol",
      "mesmo em dia nublado", "ele não perde o farol",
      "amarelo que acende", "o quintal inteiro",
      "quem planta luz em casa", "colhe o ano inteiro"
    ]
  },
  {
    id: "verao", title: "Noite de Verão", artist: "Aurora Sessions", motif: "moon",
    colors: ["#2b3a8f", "#141c4d", "#f4ead2"], duration: 62, tempo: 64, root: 196,
    chords: [[0, 3, 7], [-2, 2, 5], [5, 8, 12], [7, 10, 14]],
    lyrics: [
      "A lua cheia no telhado", "o calor ainda no ar",
      "a gente rindo na calçada", "sem vontade de entrar",
      "noite de verão demora", "pra caber tanta alegria",
      "e o amanhã que espere", "a gente vive o dia"
    ]
  },
  {
    id: "horizonte", title: "Horizonte Livre", artist: "Aurora Sessions", motif: "mountain",
    colors: ["#e2693a", "#5c2e4d", "#ffb35c"], duration: 54, tempo: 86, root: 329.63,
    chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]],
    lyrics: [
      "Eu subi a serra cedo", "pra ver o dia nascer",
      "o horizonte livre chama", "quem tem coragem de ir",
      "cada passo é uma promessa", "cada vento, um sinal",
      "o caminho é meu destino", "e o destino é natural"
    ]
  }
];

var UPLOAD_LYRICS = [
  "Tocando a sua música", "direto do seu aparelho",
  "nada sai daqui", "é só você e o som",
  "aumenta o volume", "e deixa a letra gigante",
  "o Aurora Player", "toca do seu jeito"
];

var state = {
  tracks: DEMO_TRACKS.slice(),
  index: 0,
  playing: false,
  shuffle: false,
  repeat: false,
  theme: "auto",
  style: "classic",
  layout: "standard",
  others: "show",
  backdrop: true,
  volume: 0.8,
  lyricLine: -1
};

var els = {};
["backdrop", "coverflow", "visualizer", "lyric-prev", "lyric-current", "lyric-next", "search",
 "search-results", "style-panel", "theme-grid", "dock-thumb", "dock-title", "dock-artist",
 "seek", "volume", "time-current", "time-total", "btn-play", "file-input", "live-status",
 "clock-date", "clock-time", "backdrop-toggle"].forEach(function (id) {
  els[id] = document.getElementById(id);
});

function currentTrack() {
  return state.tracks[state.index];
}

function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) { seconds = 0; }
  var m = Math.floor(seconds / 60);
  var s = Math.floor(seconds % 60);
  return m + ":" + (s < 10 ? "0" : "") + s;
}

/* ---------- Áudio demo (WebAudio) ---------- */

var audio = {
  ctx: null, master: null, analyser: null, sources: [],
  timer: null, nextBarTime: 0, nextBar: 0,
  startedAt: 0, offset: 0, uploadEl: null, uploadUrl: null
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
  if (!audio.ctx) { return audio.offset; }
  if (!state.playing) { return audio.offset; }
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

/* ---------- Reprodução unificada ---------- */

function position() {
  var track = currentTrack();
  if (track.upload) {
    return audio.uploadEl ? audio.uploadEl.currentTime : 0;
  }
  return demoPosition();
}

function duration() {
  var track = currentTrack();
  if (track.upload) {
    return audio.uploadEl && isFinite(audio.uploadEl.duration) ? audio.uploadEl.duration : 0;
  }
  return track.duration;
}

function setPlayingUI() {
  document.body.classList.toggle("is-playing", state.playing);
  els["btn-play"].setAttribute("aria-label", state.playing ? "Pausar" : "Tocar");
}

function play() {
  var track = currentTrack();
  state.playing = true;
  if (track.upload) {
    if (audio.uploadEl) { audio.uploadEl.play(); }
  } else {
    startDemo(audio.offset >= track.duration ? 0 : audio.offset);
  }
  setPlayingUI();
}

function pause() {
  var track = currentTrack();
  if (track.upload) {
    if (audio.uploadEl) { audio.uploadEl.pause(); }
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
  if (track.upload) {
    if (audio.uploadEl) { audio.uploadEl.currentTime = target; }
  } else if (state.playing) {
    startDemo(target);
  } else {
    audio.offset = target;
  }
  state.lyricLine = -1;
  updateProgress();
}

function selectTrack(index, autoplay) {
  var wasPlaying = state.playing;
  if (state.playing) { pause(); }
  state.index = ((index % state.tracks.length) + state.tracks.length) % state.tracks.length;
  audio.offset = 0;
  state.lyricLine = -1;
  var track = currentTrack();
  if (track.upload && audio.uploadEl) {
    audio.uploadEl.currentTime = 0;
  }
  renderTrack();
  els["live-status"].textContent = "Tocando agora: " + track.title + ", " + track.artist;
  if (autoplay || wasPlaying) { play(); } else { setPlayingUI(); updateProgress(); }
}

function nextTrack(autoplay) {
  if (state.shuffle && state.tracks.length > 1) {
    var pick = state.index;
    while (pick === state.index) {
      pick = Math.floor(Math.random() * state.tracks.length);
    }
    selectTrack(pick, autoplay);
  } else {
    selectTrack(state.index + 1, autoplay);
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

/* ---------- Renderização ---------- */

function buildCoverflow() {
  els.coverflow.innerHTML = "";
  state.tracks.forEach(function (track, i) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cover";
    btn.dataset.index = String(i);
    btn.setAttribute("aria-label", "Tocar " + track.title + ", " + track.artist);
    btn.innerHTML = coverSvg(track);
    var meta = document.createElement("span");
    meta.className = "cover-meta";
    var strong = document.createElement("strong");
    strong.textContent = track.title;
    var span = document.createElement("span");
    span.textContent = track.artist;
    meta.appendChild(strong);
    meta.appendChild(span);
    btn.appendChild(meta);
    btn.addEventListener("click", function () {
      if (i === state.index) { togglePlay(); } else { selectTrack(i, true); }
    });
    els.coverflow.appendChild(btn);
  });
}

function layoutCoverflow() {
  var covers = els.coverflow.children;
  for (var i = 0; i < covers.length; i++) {
    var offset = i - state.index;
    var abs = Math.abs(offset);
    var el = covers[i];
    el.classList.toggle("is-current", offset === 0);
    el.style.transform =
      "translateX(" + offset * 58 + "%) rotateY(" + (-offset * 34) + "deg) scale(" + (offset === 0 ? 1 : 0.78) + ")";
    el.style.opacity = abs > 2 ? "0" : offset === 0 ? "1" : "0.45";
    el.style.filter = offset === 0 ? "none" : "blur(1.5px) brightness(0.75)";
    el.style.zIndex = String(20 - abs);
    el.style.pointerEvents = abs > 2 ? "none" : "auto";
    el.tabIndex = abs > 2 ? -1 : 0;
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
  layoutCoverflow();
  applyColors();
  els["dock-thumb"].innerHTML = coverSvg(track);
  els["dock-title"].textContent = track.title;
  els["dock-artist"].textContent = track.artist;
  document.title = track.title + " — Aurora Player";
  state.lyricLine = -1;
  updateLyrics(position());
  updateProgress();
}

function lyricsOf(track) {
  return track.upload ? UPLOAD_LYRICS : track.lyrics;
}

function updateLyrics(pos) {
  var track = currentTrack();
  var lines = lyricsOf(track);
  var total = duration() || track.duration || 60;
  var lineDur = total / lines.length;
  var line = Math.max(0, Math.min(lines.length - 1, Math.floor(pos / lineDur)));
  var lineProgress = (pos - line * lineDur) / lineDur;
  if (line !== state.lyricLine) {
    state.lyricLine = line;
    els["lyric-prev"].textContent = line > 0 ? lines[line - 1] : "";
    els["lyric-next"].textContent = line < lines.length - 1 ? lines[line + 1] : "";
    els["lyric-current"].innerHTML = "";
    lines[line].split(" ").forEach(function (word, wi, arr) {
      var span = document.createElement("span");
      span.className = "word" + (wi === arr.length - 1 && arr.length > 2 ? " big" : "");
      span.textContent = word;
      els["lyric-current"].appendChild(span);
    });
  }
  var words = els["lyric-current"].children;
  var active = Math.floor(lineProgress * words.length);
  for (var i = 0; i < words.length; i++) {
    words[i].classList.toggle("done", i < active);
    words[i].classList.toggle("now", i === active && state.playing);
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

/* ---------- Visualizador radial ---------- */

var vizBars = [];
(function buildVisualizer() {
  for (var i = 0; i < 36; i++) {
    var bar = document.createElement("i");
    els.visualizer.appendChild(bar);
    vizBars.push(bar);
  }
})();

var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var freqData = new Uint8Array(64);

function updateVisualizer(time) {
  var radius = els.visualizer.clientWidth / 2;
  var levels = null;
  if (audio.analyser && state.playing && !currentTrack().upload) {
    audio.analyser.getByteFrequencyData(freqData);
    levels = freqData;
  }
  for (var i = 0; i < vizBars.length; i++) {
    var angle = (i / vizBars.length) * Math.PI * 2;
    var level;
    if (levels) {
      level = levels[Math.floor((i / vizBars.length) * 40)] / 255;
    } else if (state.playing && !reducedMotion) {
      level = 0.35 + 0.3 * Math.sin(time / 280 + i * 0.9);
    } else {
      level = 0.12;
    }
    var len = 6 + level * 30;
    vizBars[i].style.height = len + "px";
    vizBars[i].style.opacity = String(0.25 + level * 0.65);
    vizBars[i].style.transform =
      "translate(-50%,-50%) rotate(" + angle + "rad) translateY(" + (-radius) + "px)";
  }
}

function tick(time) {
  if (state.playing) {
    var total = duration();
    if (total > 0 && position() >= total - 0.05 && !currentTrack().upload) {
      onEnded();
    }
    updateProgress();
    updateLyrics(position());
  }
  updateVisualizer(time || 0);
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

/* ---------- Busca ---------- */

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function renderSearch(query) {
  var box = els["search-results"];
  box.innerHTML = "";
  var q = normalize(query.trim());
  var matches = state.tracks
    .map(function (track, i) { return { track: track, i: i }; })
    .filter(function (item) {
      return !q || normalize(item.track.title + " " + item.track.artist).indexOf(q) !== -1;
    });
  if (!matches.length) {
    var empty = document.createElement("li");
    empty.className = "search-empty";
    empty.textContent = "Nenhuma música encontrada. Adicione um arquivo seu no botão +.";
    box.appendChild(empty);
  }
  matches.forEach(function (item) {
    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "search-item" + (item.i === state.index ? " is-current" : "");
    var thumb = document.createElement("span");
    thumb.className = "search-thumb";
    thumb.innerHTML = coverSvg(item.track);
    var text = document.createElement("span");
    var strong = document.createElement("strong");
    strong.textContent = item.track.title;
    var span = document.createElement("span");
    span.textContent = item.track.artist;
    text.appendChild(strong);
    text.appendChild(span);
    btn.appendChild(thumb);
    btn.appendChild(text);
    btn.addEventListener("click", function () {
      box.hidden = true;
      els.search.value = "";
      selectTrack(item.i, true);
    });
    li.appendChild(btn);
    box.appendChild(li);
  });
  box.hidden = false;
}

/* ---------- Upload local ---------- */

function addUpload(file) {
  if (!file) { return; }
  if (audio.uploadUrl) { URL.revokeObjectURL(audio.uploadUrl); }
  audio.uploadUrl = URL.createObjectURL(file);
  if (!audio.uploadEl) {
    audio.uploadEl = new Audio();
    audio.uploadEl.addEventListener("ended", onEnded);
    audio.uploadEl.addEventListener("loadedmetadata", updateProgress);
  }
  audio.uploadEl.src = audio.uploadUrl;
  audio.uploadEl.volume = state.volume;
  var name = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "Minha música";
  var palettes = [
    ["#ff8a3d", "#7a2e5c", "#ffd23d"], ["#2fb9ff", "#123a6d", "#7df0d4"],
    ["#9b5cff", "#2c1454", "#ff7ad9"], ["#4ecb71", "#14532d", "#d7f75b"]
  ];
  var palette = palettes[state.tracks.length % palettes.length];
  var motifs = ["sun", "wave", "moon", "flower"];
  var track = {
    id: "upload-" + Date.now(), title: name, artist: "Do meu aparelho",
    motif: motifs[state.tracks.length % motifs.length], colors: palette,
    duration: 0, tempo: 80, root: 261.63, chords: [[0, 4, 7]], lyrics: UPLOAD_LYRICS, upload: true
  };
  state.tracks = state.tracks.filter(function (t) { return !t.upload; });
  state.tracks.push(track);
  buildCoverflow();
  selectTrack(state.tracks.length - 1, true);
}

/* ---------- Preferências ---------- */

function savePrefs() {
  try {
    localStorage.setItem("aurora-player", JSON.stringify({
      theme: state.theme, style: state.style, layout: state.layout,
      others: state.others, backdrop: state.backdrop, volume: state.volume
    }));
  } catch (e) { /* sem armazenamento, segue o jogo */ }
}

function loadPrefs() {
  try {
    var saved = JSON.parse(localStorage.getItem("aurora-player") || "null");
    if (!saved) { return; }
    ["theme", "style", "layout", "others", "backdrop", "volume"].forEach(function (key) {
      if (saved[key] !== undefined) { state[key] = saved[key]; }
    });
  } catch (e) { /* preferências inválidas são ignoradas */ }
}

function applyPrefs() {
  document.body.dataset.style = state.style;
  document.body.dataset.layout = state.layout;
  document.body.classList.toggle("hide-others", state.others === "hide");
  document.body.classList.toggle("no-backdrop", !state.backdrop);
  els["backdrop-toggle"].checked = state.backdrop;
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

/* ---------- Eventos ---------- */

function bindEvents() {
  els["btn-play"].addEventListener("click", togglePlay);
  document.getElementById("btn-next").addEventListener("click", function () { nextTrack(state.playing); });
  document.getElementById("btn-forward").addEventListener("click", function () { nextTrack(state.playing); });
  document.getElementById("btn-prev").addEventListener("click", function () { selectTrack(state.index - 1, state.playing); });
  document.getElementById("btn-back").addEventListener("click", function () { selectTrack(state.index - 1, state.playing); });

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

  els.seek.addEventListener("input", function () {
    var total = duration();
    if (total > 0) { seekTo((Number(els.seek.value) / 1000) * total); }
  });
  els.volume.addEventListener("input", function () {
    state.volume = Number(els.volume.value) / 100;
    if (audio.master) { audio.master.gain.value = state.volume * 0.9; }
    if (audio.uploadEl) { audio.uploadEl.volume = state.volume; }
    savePrefs();
  });

  var styleBtn = document.getElementById("btn-style");
  var panel = els["style-panel"];
  function setPanel(open) {
    panel.hidden = !open;
    styleBtn.setAttribute("aria-expanded", String(open));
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

  els.search.addEventListener("input", function () { renderSearch(els.search.value); });
  els.search.addEventListener("focus", function () { renderSearch(els.search.value); });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".search-wrap")) { els["search-results"].hidden = true; }
  });

  document.getElementById("btn-upload").addEventListener("click", function () {
    els["file-input"].click();
  });
  els["file-input"].addEventListener("change", function () {
    addUpload(els["file-input"].files[0]);
    els["file-input"].value = "";
  });

  document.getElementById("btn-fullscreen").addEventListener("click", function () {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  });

  document.addEventListener("keydown", function (event) {
    var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (event.key === "/" && !typing) {
      event.preventDefault();
      els.search.focus();
      return;
    }
    if (typing) { return; }
    if (event.key === " " || event.key.toLowerCase() === "k") {
      event.preventDefault();
      togglePlay();
    } else if (event.key === "ArrowRight") {
      if (event.shiftKey) { seekTo(position() + 10); } else { nextTrack(state.playing); }
    } else if (event.key === "ArrowLeft") {
      if (event.shiftKey) { seekTo(position() - 10); } else { selectTrack(state.index - 1, state.playing); }
    } else if (event.key === "Escape") {
      setPanel(false);
      els["search-results"].hidden = true;
    }
  });
}

/* ---------- Início ---------- */

loadPrefs();
buildThemes();
buildCoverflow();
bindEvents();
applyPrefs();
renderTrack();
updateClock();
setInterval(updateClock, 20000);
requestAnimationFrame(tick);
