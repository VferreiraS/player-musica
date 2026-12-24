# Revisão do Claude — Aurora Player

Missão do General Vitor (24/12/2026): "Crie um player de música igual ao do vídeo"
(TikTok @black.hole.music.1 — player fullscreen com coverflow 3D, letra sincronizada
kinetic, glassmorphism, painel de temas).

## Por que sem o Claude Code

Claude Code (General de Divisão/CEO) foi tentado primeiro e retornou plano encerrado
(Claude Pro vencido em 22/12/2026). Pela regra do General — "se ele bater limite,
fazer na hora e atualizá-lo quando voltar para revisar" — o Capitão construiu agora
com o elenco fixo de 20 agentes em 5 frentes paralelas e registra aqui para revisão.

## O que foi feito

- 20 agentes em 5 frentes (planejamento/design/segurança/a11y-copy/testes-devops):
  relatórios em `frentes/` (fora do deploy, via .gitignore).
- App próprio em HTML/CSS/JS puro: `index.html`, `style.css`, `app.js`, `icon.svg`,
  `manifest.webmanifest`. Sem dependências, sem custo.
- Referência recriada com código e arte próprios: fundo da capa com blur, coverflow 3D,
  letra kinetic palavra a palavra, barra/dock de vidro, relógio outline com hora real,
  painel de estilo (Clássico/Cinemático/Palco, layout, outras músicas, 12 temas,
  fundo da capa), visualizador radial.
- 6 faixas demo: capas SVG geradas no código, letras originais escritas pela equipe,
  áudio ambiente gerado via WebAudio (acordes + melodia por faixa). Play/pause, seek,
  anterior/próxima, shuffle, repeat, volume, busca com acento, teclado
  (espaço/K, setas, Shift+setas, `/`, Esc), tela cheia.
- Upload de áudio do usuário: toca local via object URL, nome via textContent (sem XSS),
  nada sai do aparelho. CSP restritiva no HTML.
- Preferências (tema/estilo/layout/volume) salvas em localStorage.
- Kit de qualidade padrão copiado de `~/workspace/tools/quality-kit-template/`:
  `npm run quality` 0 erros; Playwright+axe 8/8 verdes (inclui regressão do bug de
  posição negativa no início do play, achado em print e corrigido).
- Publicado no GitHub Pages: repo VferreiraS/player-musica, branch main.
  Prints em `~/workspace/your_files/player-musica-*.png`.

## Pendências honestas para revisar

- Publicado ≠ testado no iPhone/Android do General e da Lenara (áudio WebAudio,
  upload de MP3 real, tela cheia no iOS Safari têm limites próprios).
- Spotify/YouTube Music: só prévias curtas são liberadas para players de terceiros;
  música inteira só demo do player ou arquivo do usuário. Não foi prometido o contrário.
- Letra do upload é genérica (sem .lrc ainda); capa do upload é gerada, sem ler
  metadados ID3 nem imagem embutida.
- Sem service worker/offline ainda; manifest presente para instalação básica.
- Warnings de lint (var) herdados do estilo do kit: 0 erros, warnings conhecidos.

Assinado: Capitão ARQUITETO (coordenação) · elenco de 20 agentes.

---

## v2 (24/12/2026) — cards interativos + músicas licenciadas

Ordem do General: "Coloque mais interatividade nos cards de música, e adicione
músicas conhecidas!!! Que os autores liberaram o uso" + "Adicione a equipe de
montagem". Claude Code segue com plano encerrado (Claude Pro vencido em
22/12/2026, sem decisão de renovação registrada) — pela regra do General,
feito na hora e registrado aqui para o General de Divisão revisar quando voltar.

### Constituição da Equipe de Montagem (frente 5)

Célula permanente dentro do elenco fixo de 20: recebe o que as frentes criam,
integra no código, resolve conflitos, roda qualidade/testes, publica, verifica
ao vivo com prints e participa até o fim. Ninguém publica sozinho: DEVOPS
empurra, VALIDADOR assina, Coronel JÚNIOR relata ao General. Regras: uma
integração por vez com diff conferido; conflito se resolve no código integrado;
nada de `git add .` (commit só com lista explícita); publicado ≠ funcionando.

Núcleo executor (toda montagem, do primeiro merge ao print final):
Capitão ARQUITETO (coordena, desempata, decide publica/não publica com o
Coronel) · 1º Tenente COBERTURA (cada item das frentes tem dono ou recusa
registrada) · 2º Tenente VALIDADOR (só passa o que provar funcionando; assina
ou barra a publicação) · Aspirante FRONTEND (integra HTML/CSS/JS) · Aspirante
DESIGNER UX/UI (encaixe visual, aprova prints) · Aspirante MOBILE/PWA (gestos,
dvh, safe-area, viewport mobile) · Aspirante MÍDIA (MP3, capas, créditos,
teto de tamanho) · Aspirante DADOS/SYNC (localStorage versionado) · Aspirante
QUALIDADE (kit gratuito, 0 erros) · Aspirante TESTES E2E (Playwright+axe) ·
Aspirante DEVOPS (git/Pages, commit limpo, rollback) · Aspirante DOCUMENTAÇÃO
(README 1ª pessoa, REVISAO-CLAUDE, CREDITOS).

Reserva acionável (convocada pelo Capitão conforme o conflito): Aspirantes
CIBERSEGURANÇA, PRIVACIDADE, ACESSIBILIDADE, PERFORMANCE, COPY/PT-BR, BACKEND,
PRODUTO e PESQUISA/ENG. REVERSA. Os 20 participam do projeto (regra de
23/12/2026); a tabela define quem executa a montagem.

### O que entrou na v2

- 5 frentes em paralelo (músicas licenciadas, interatividade, segurança/
  licenças, a11y/testes, equipe de montagem): relatórios em `frentes-v2/`
  (fora do repo, via .gitignore). A Equipe de Montagem integrou tudo.
- Músicas: 8 faixas de Kevin MacLeod (incompetech) sob CC BY 4.0, baixadas da
  fonte oficial e re-encodadas a 128 kbps (~21 MB total): Sneaky Snitch,
  Monkeys Spinning Monkeys, Carefree, Fluffing a Duck, Investigations,
  Wallpaper, Cipher, Hyperfun. Capas SVG próprias, textos de clima originais,
  crédito completo no verso do card e no `CREDITOS.md` (com takedown).
  NCS/TheFatRat/Pixabay REJEITADOS: os termos permitem uso em vídeo próprio
  com crédito, mas proíbem hospedar a música sozinha num player.
- Tipos unificados `track.kind` demo|licensed|upload; um único elemento de
  áudio de arquivo; seek/volume/ended/progresso nos três tipos; CSP apertada
  (`connect-src 'none'`, `media-src 'self' blob:` mantido).
- Interatividade: swipe/arrastar com momentum e snap (Pointer Events), tilt
  3D + glare + parallax no mouse, dois toques favorita com coração explodindo
  e partículas (persistente, chave `aurora-favorites-v1`), botão coração +
  tecla F, filtro só favoritas, flip com verso (botão ⓘ/tecla I/Esc), menu
  rápido (segurar 500 ms/clique direito/tecla M) com compartilhar por link
  `?faixa=<id>` validado, vizinhos levantam no hover/foco, pulso com o ritmo
  (analyser nas demos, tempo nos arquivos), visualizador radial com 48
  barras, `prefers-reduced-motion` com listener, alvos de 44 px, aria-live.
- Segurança: `coverSvg()` não interpola mais título (SVG decorativo, ids de
  gradiente únicos, cores validadas); prefs validadas por allowlist; upload
  com teto de 100 MB, nome limpo e título de aba genérico; compartilhar nunca
  vaza arquivo/favoritos; card reestruturado (artigo + botão principal, sem
  botão dentro de botão) para passar no axe sem violações graves.
- Testes: `quality-tests/v2.spec.mjs` novo (swipe, tilt, reduced-motion,
  dois toques + persistência, flip+Esc, menu longo, filtro, licenciada
  tocando com seek, deep link inválido, espaço sem toggle duplo, alvos 44 px,
  axe 0 graves). Servidor de teste local com Range
  (`quality-tests/server.mjs`) para o seek de MP3 igual ao Pages.
  `npm run quality` 0 erros; `npm run a11y` 22/22 verdes (v1+v2).
- `package.json` em 2.0.0; README em primeira pessoa atualizado.

### Pendências honestas da v2

- Publicado ≠ testado no celular do General (toque real, swipe com o dedo,
  dois toques, segurar, tilt no aparelho, MP3 licenciada no 4G/iOS Safari).
- Sem service worker/offline; favoritos de upload valem só na sessão.
- Visualizador/pulso de arquivo é por tempo (não roteia o MP3 pelo analyser,
  decisão de risco da frente 2 — rota B fica para depois, com teste em aparelho).

Assinado: Equipe de Montagem (Capitão ARQUITETO coordenando) · elenco de 20 agentes.
