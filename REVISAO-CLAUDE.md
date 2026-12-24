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
