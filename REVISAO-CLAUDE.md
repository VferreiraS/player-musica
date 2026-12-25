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

---

## v3 (24/12/2026) — biblioteca do aparelho + offline

Ordem do General: "Adicione uma opção de adicionar músicas já baixadas no
aparelho, assim poderá ser possível ouvir off-line" + reforço "Equipe de
montagem". Claude Code tentado primeiro, plano segue encerrado — feito na
hora pelos 20 agentes em 5 frentes paralelas (arquitetura, UX/copy/a11y,
segurança/privacidade/performance/mídia, testes, equipe de montagem;
relatórios em `frentes-v3/`, fora do repo) e integrado/publicado pela
**Equipe de Montagem**, ativa e visível do início ao fim.

### Equipe de Montagem nesta missão (nominal)

Núcleo executor: Capitão **ARQUITETO** (integração e decisão de publicar) ·
1º Tenente **COBERTURA** (nada sem dono/teste) · 2º Tenente **VALIDADOR**
(só passa o que provar funcionando) · Aspirantes **FRONTEND**,
**DESIGNER UX/UI**, **MOBILE/PWA**, **MÍDIA**, **DADOS/SYNC**, **QUALIDADE**,
**TESTES E2E**, **DEVOPS**, **DOCUMENTAÇÃO** — com **CIBERSEGURANÇA**,
**PRIVACIDADE** e **PERFORMANCE** promovidos da reserva nesta missão
(service worker + arquivo pessoal). Reserva: ACESSIBILIDADE, COPY/PT-BR,
BACKEND, PRODUTO, PESQUISA/ENG. REVERSA. A montagem integrou biblioteca
offline + service worker no player v2, resolveu conflitos, rodou
quality/testes finais, publicou, verificou ao vivo e tirou os prints.

### O que entrou na v3

- **Minha biblioteca** (botão + vira a porta, com contador): botão grande
  "Adicionar músicas do aparelho", seletor múltiplo (`multiple`,
  MP3/M4A/AAC/WAV/FLAC/OGG), arrastar-e-soltar no desktop, importação
  sequencial com progresso e cancelar, duplicada por nome+tamanho pulada
  e contada, erros por arquivo em PT-BR, nota permanente do limite DRM
  (Apple Music/Spotify não são acessíveis) antes do seletor.
- **Persistência**: IndexedDB `aurora-player` v1 (stores `tracks`,
  `audioBlobs`, `downloads`); arquivo + metadados + capa re-encodada em
  JPEG 512 (nunca o APIC cru; só JPEG/PNG por magic bytes, teto 5 MB);
  parser ID3 próprio com bounds (TIT2/TPE1/APIC, v2.3/v2.4, encodings
  0–3), fallback nome do arquivo com split "Artista - Título"; validação
  por extensão + magic bytes + `canPlayType` + probe de duração antes de
  gravar; teto 100 MB/arquivo; favorito de música própria agora persiste
  (fim do filtro por catálogo); remover uma/todas com Desfazer (7 s) e
  confirmação em dois toques; espaço usado via `storage.estimate()`,
  `storage.persist()` ao adicionar/baixar e aviso honesto se o navegador
  puder limpar.
- **Offline**: `sw.js` na raiz — shell em `aurora-shell-3.0.0`
  (precache HTML/CSS/JS/ícones/manifest, navegação network-first com
  fallback, assets stale-while-revalidate) × `aurora-audio-v1` estável e
  intocável na atualização (limpeza só de shells antigos com prefixo);
  allowlist fechada (GET, mesma origem, dentro do escopo, 8 MP3 exatos);
  MP3 baixado servido do cache com Range 206 fatiado (seek offline).
  Origem `vferreiras.github.io` é compartilhada: tudo com prefixo
  `aurora-`, nenhuma limpeza genérica.
- **Baixar para offline** nas 8 licenciadas CC BY (botão no card, item no
  menu rápido e seção no painel + "Baixar todas"): fetch com progresso
  real (ReadableStream), cancelar (AbortController), bytes no Cache
  Storage + registro no IndexedDB, reprodução via blob URL (foge do bug
  de Range do Safari), remover com Desfazer, reconciliação cache×registro
  no boot, créditos mantidos no verso. CSP: `connect-src 'none'` →
  `'self'` (fetch do download), `base-uri 'none'`; nada externo.
- **Sem internet**: selo discreto "Sem internet · tocando o que está
  salvo", licenciada não baixada avisa e não finge tocar, próxima/
  aleatório pulam não salvas, busca marca "precisa de internet" e tem
  teto de 40 resultados, layout do carrossel O(n) com janela de
  visibilidade. Ícones PNG 192/512/maskable + apple-touch 180 e manifest
  completo para instalação. Atalho `B` abre a biblioteca; Esc em camadas.
- **Testes**: `quality-tests/v3.spec.mjs` novo (9 testes: adicionar 1 e
  várias + duplicada + não-áudio, persistência e favorito pós-reload,
  remover/desfazer/remover todas, MP3 real com ID3, SW + offline abre e
  música salva toca, licenciada baixada toca e faz seek offline e não
  baixada avisa, remover download com desfazer, axe 0 graves + alvos
  44 px). `npm run quality` **0 erros**; suíte completa **31/31 verdes**
  (v1+v2+v3). Bugs achados e corrigidos na montagem: `btn-upload` fora da
  lista de elementos (quebrava a inicialização) e limpar o input antes de
  copiar a lista de arquivos (importação vazia).

### Pendências honestas da v3

- Publicado ≠ testado no iPhone do General: seletor de arquivos do iOS
  (só entrega o que ele escolher), IndexedDB/SW no Safari e no app
  instalado (armazenamentos separados — biblioteca não migra entre eles),
  despejo de dados do iOS após dias sem uso em aba, tela cheia.
- Primeira visita precisa de internet para o service worker guardar o app.
- M4A/OGG/FLAC entram sem título/artista/capa embutidos (só ID3/MP3 lê
  metadados nesta versão); letra da música própria segue genérica.
- Sem sincronização entre aparelhos (por desenho: nada sai do aparelho).

Assinado: Equipe de Montagem (Capitão ARQUITETO coordenando) · elenco de 20 agentes.

## v3.1 (24/12/2026) — privacidade e créditos no app (pacote custo-zero, frente 3/5)

Auditoria dos 35 itens (`auditoria-35/frentes/frente3-aurora-segundocerebro.md`):
Aurora sem página de privacidade/contato dentro do app (itens 1, 5, 26, 32, 35),
crédito CC BY completo mas sem link clicável (item 11) e sem LICENSE do código
próprio (item 23). Claude Code segue no plano encerrado; feito na hora pela
regra do General, registrado aqui para revisão quando voltar. Custo zero.

### O que entrou na v3.1

- **Seção "Privacidade e créditos" no painel de estilo** (`index.html`,
  `#privacy-block`): tudo fica no aparelho (IndexedDB/localStorage/cache de
  downloads), sem conta/e-mail/cookies/rastreadores — conferido no código
  antes de afirmar (sem `document.cookie`/analytics; `fetch` só para a faixa
  licenciada da própria origem; CSP `default-src 'self'`). Prazo de guarda
  (até remover/limpar dados do site), GitHub Pages como hospedeiro que pode
  registrar IP/logs, responsabilidade pelos arquivos que o usuário adiciona,
  "como está" sem garantia, contato/takedown pelas issues do GitHub (canal já
  público no `CREDITOS.md`; nenhum e-mail pessoal inventado) e nota
  "revisão jurídica pendente" — não é termo jurídico revisado.
- **Links clicáveis CC BY**: no painel (licença, `CREDITOS.md`, issues) e no
  verso do card licenciado (URL da licença e fonte oficial viram `<a>` com
  `target="_blank" rel="noopener noreferrer"`). Verso visível sai do
  `aria-hidden`, links ganham `tabindex=0` só quando o verso está aberto
  (voltam a `-1` ao fechar), overlay de toque do card sai da frente no verso
  e o gesto ignora clique em link (não toca/pausa nem favorita ao clicar).
- **LICENSE MIT** do código próprio e das demos originais, em nome do projeto
  ("Aurora Player", sem dado pessoal), com nota de escopo: músicas de Kevin
  MacLeod seguem CC BY 4.0 (ver `CREDITOS.md`); arquivos do usuário não fazem
  parte do projeto. `package.json`: `license: MIT`, versão 3.1.0; service
  worker `APP_VERSION` 3.1.0 (cache de shell novo, `aurora-audio-v1` intacto).
- **README**: seção "Privacidade e créditos" espelhando o app.
- **Testes**: 2 novos em `quality-tests/v2.spec.mjs` (seção de privacidade com
  links + axe 0 graves com painel aberto; verso com link clicável que abre
  nova aba sem tocar). `npm run quality` **0 erros**; suíte completa
  **33/33 verdes**.

### Pendências honestas da v3.1

- Texto de privacidade é informativo, sem revisão jurídica — revisar com
  advogado antes de qualquer cobrança/produto para terceiros (hoje é grátis).
- Publicado ≠ testado no iPhone do General: conferir painel de estilo e link
  do verso no aparelho real.

## v3.2.0 (25/12/2026) — legenda karaokê (LRCLIB com opt-in)

Claude Code tentado de novo nesta missão: plano encerrado/pagamento
pendente (desde 22/12). Equipe de montagem fez na hora pela regra do
General e registra aqui para o Claude Code revisar quando voltar.
Especificações das 5 frentes em `frentes-legendas/` (fora do repo).

### O que entrou

- **Fonte única LRCLIB** (`lrclib.net`, sem chave, custo zero), só para
  faixas do aparelho (`upload`), sob demanda e com **opt-in na primeira
  busca**: o aviso explica que título, artista e duração vão ao LRCLIB e
  o arquivo nunca sai do aparelho. Desligado/sem permissão = zero rede.
  Demos (letra original local) e Kevin MacLeod (instrumentais) nunca
  buscam fora; licenciada mostra “♪ instrumental ♪” honesto.
- **Busca**: `/api/get` (duração ±2 s), retry com título limpo
  (feat./official/remaster/single fora; “(Ao vivo)” mantido), depois
  `/api/search` pontuado localmente (aceita ≥90 com margem ≥10; duração
  divergente >10 s rejeita). Sequencial, 1 em voo, timeout 8 s,
  AbortController ao trocar de faixa/desligar, header `X-User-Agent`,
  `credentials: omit`, sem retry em loop (429/500 viram erro com botão).
- **Karaokê na própria letra cinética** (`lyrics.js` puro + `app.js`):
  linha atual gigante, palavra por palavra (Enhanced LRC exato quando
  houver; senão interpolação por comprimento rotulada “palavra
  estimada”), anterior/próxima discretas, pausa instrumental, linha
  longa encolhe sem truncar, sublinhado de progresso na palavra.
  Botão **CC 44 px** no dock (`aria-pressed`), tecla **C**, toggle no
  painel de estilo, preferência salva; desligado não busca e a capa
  recentraliza. Estados: buscando, plain (“Sincronia aproximada”), sem
  letra, instrumental, offline com/sem cache, erro com “Tentar de
  novo”, consentimento. Crédito “Letra via LRCLIB” na tela.
- **Cache só no aparelho**: IndexedDB v1→v2 aditivo, store `lyrics`
  (linhas parseadas e validadas, nunca resposta crua), positivo 90 dias,
  “não achei” 7 dias, apaga junto da faixa/biblioteca, botão “Apagar
  letras salvas” (sem rebuscar na hora). Nada no Cache Storage/repo.
- **Segurança/privacidade**: CSP libera só `https://lrclib.net` em
  `connect-src` (404.html sem CSP própria, conferido); render só com
  `textContent`; parser com tetos (200 KB, 500 linhas, 500 chars/linha),
  sem caracteres de controle/bidi; texto de privacidade do app e do
  README atualizado (a promessa “nada sai” agora nomeia a exceção com
  permissão); CREDITOS.md ganhou a seção LRCLIB. **Nenhuma letra
  comercial no repo** — mocks inventados e marcados, guarda automática.
- **Versão**: 3.2.0 em `package.json` + `APP_VERSION` do `sw.js`
  (`lyrics.js` no shell; `aurora-audio-v1` intocado).
- **Testes**: unitário do parser (`node:test`, 21 casos), guarda
  anti-copyright, E2E mockado sem rede real (12 testes: opt-in,
  sincronização/seek, estimada, plain, instrumental/sem letra/duração
  errada, erro+retry, XSS como texto, demo/licenciada zero rede, cache
  + apagar, offline com cache, CC/C/persistência, resposta atrasada
  descartada, CSP + axe). Scripts `test:unit`/`test:guard` novos;
  `quality:full` inclui os dois. Bônus: badge de contagem dos botões
  +/favoritas ganhou label-in-name (axe serious que o E2E novo expôs).

### Pendências honestas da v3.2.0

- Publicado ≠ testado no iPhone/Android do General: conferir busca real
  com uma música dele, consentimento, CC e letra salva offline no
  aparelho. Acerto real de título/artista/duração no LRCLIB é
  conferência manual (a suíte prova o nosso lado com mock).
- Letra exibida é obra dos compositores/editoras; o desenho (sob
  demanda, cache privado, opt-in, crédito, nada hospedado) reduz
  exposição, mas não é parecer jurídico. Se um dia cobrar/anunciar,
  trocar para fonte licenciada (Musixmatch/LyricFind) antes.
- Sem importar `.lrc` do usuário nesta versão (complemento futuro);
  artista desconhecido (“Do meu aparelho”) não busca para não trazer
  letra errada; palavra exata só quando a fonte traz Enhanced LRC
  (o `lyricsfile` do LRCLIB não é parseado nesta fase).
