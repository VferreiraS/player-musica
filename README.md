# Aurora Player 🎵

Eu criei o Aurora Player: meu player de música em tela cheia, inspirado num vídeo que vi e recriado com código próprio, do meu jeito.

O que ele faz:

- Fundo desfocado com as cores da capa, que muda a cada música
- Cards interativos: arraste para trocar de música (com embalo e encaixe), o card inclina e brilha seguindo o mouse, pulsa com o ritmo e as capas dos lados levantam quando você passa por cima
- Dois toques no card favorita com coração explodindo; suas favoritas ficam salvas no aparelho e o coração da barra de cima mostra só elas
- Botão **ⓘ** vira o card e mostra o verso: informações, curiosidade e créditos completos da música
- Segure o card (ou clique com o botão direito) para abrir o menu rápido: tocar, favoritar, ver o verso, compartilhar e tela cheia
- Letra gigante sincronizada, destacando palavra por palavra — nas minhas músicas, o botão **CC** liga/desliga a legenda karaokê (tecla `C` também): com a minha permissão, o player busca a letra sincronizada no serviço público LRCLIB enviando só título, artista e duração (o arquivo nunca sai do aparelho), mostra a linha atual com a palavra acendendo e guarda a letra só neste aparelho para ouvir offline. Demos têm letra original local e as licenciadas são instrumentais, sem busca fora
- Barra de busca e dock de vidro, relógio grande na tela
- Painel de estilo: Clássico, Cinemático ou Palco; foco na letra; 12 temas de cor
- 6 faixas demo com capas e sons gerados pelo próprio player
- 8 músicas conhecidas de Kevin MacLeod que o autor liberou com crédito (CC BY 4.0): Sneaky Snitch, Monkeys Spinning Monkeys, Carefree, Fluffing a Duck, Investigations, Wallpaper, Cipher e Hyperfun — créditos completos no verso de cada card e no [CREDITOS.md](CREDITOS.md)
- Botão **+** abre **Minha biblioteca**: "Adicionar músicas do aparelho" guarda vários arquivos de uma vez (MP3, M4A, AAC, WAV, FLAC — ou arraste e solte no computador), com título/artista/capa lidos do arquivo quando existem. Suas músicas ficam **salvas no aparelho** (IndexedDB), favoritam de verdade, dá para remover uma ou todas (com Desfazer) e ver o espaço usado — o arquivo nunca é enviado para servidor nenhum
- **Offline de verdade**: depois da primeira visita, o player abre sem internet (service worker); suas músicas salvas e as demos tocam offline, e as 8 licenciadas têm botão **Baixar para offline** (com progresso, cancelar e remover) para ficarem salvas também. Sem internet aparece um selo discreto e o que não está salvo avisa em vez de travar
- Instale na tela de início (ícone próprio) para abrir como app; a biblioteca é do navegador/aparelho onde você adicionou
- Compartilhar manda só o link público da música; suas favoritas e arquivos nunca saem do aparelho (a única exceção, com permissão, é título/artista/duração na busca da letra)
- Teclado: espaço toca/pausa, setas trocam de música, Shift+setas avança/volta 10s, `/` busca, `F` favorita, `Shift+F` só favoritas, `I` vira o card, `M` abre o menu, `B` abre a biblioteca, `C` liga/desliga a legenda karaokê, `Esc` volta

Limite honesto: serviços como o Spotify só liberam prévias curtas para players de fora, e músicas famosas de canais "no copyright" (NCS, TheFatRat) só podem ser usadas em vídeos com crédito — hospedar o MP3 num player é proibido pelos termos deles, então eu não coloquei. Música inteira aqui é demo do player, faixa licenciada com crédito ou o arquivo que eu mesmo adiciono. Músicas baixadas dentro do Apple Music ou do Spotify ficam guardadas nesses apps (proteção DRM) e não dá para trazer para cá — só entram arquivos que eu escolher. Se eu limpar os dados do site no navegador, a biblioteca salva some daqui (os arquivos originais continuam no aparelho).

## Privacidade e créditos

Tudo fica no aparelho: músicas adicionadas, favoritas, preferências e faixas baixadas para offline são guardadas só no navegador/aparelho, até você remover no app ou limpar os dados do site. Sem conta, sem e-mail, sem cookies e sem rastreadores/analytics; compartilhar manda só o link público. **Exceção com permissão:** se você autorizar a legenda karaokê, título, artista e duração da música do seu aparelho vão ao LRCLIB (lrclib.net) para achar a letra — o arquivo de música nunca sai daqui, a letra encontrada fica salva só neste aparelho (até 90 dias; “não achei”, até 7 dias), apaga junto da música e dá para apagar todas ou desligar a busca no painel de estilo. Desligado, nada sai do aparelho. A página é hospedada no GitHub Pages, que como hospedeiro pode registrar dados técnicos de acesso (IP/navegador). A seção completa está dentro do app, no painel de estilo ("Privacidade e créditos") — texto informativo, revisão jurídica pendente.

Créditos: letras buscadas vêm do LRCLIB (crédito “Letra via LRCLIB” na tela; os direitos da letra são dos compositores/editoras e nenhuma letra comercial fica guardada neste repositório). Faixas licenciadas de Kevin MacLeod (incompetech.com) sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), com crédito completo no verso de cada card e no [CREDITOS.md](CREDITOS.md). Contato/remoção de faixa: [issues do GitHub do projeto](https://github.com/VferreiraS/player-musica/issues). O código próprio e as demos originais estão sob a licença [MIT](LICENSE); as músicas licenciadas seguem a CC BY 4.0 dos titulares.

Feito com HTML, CSS e JavaScript puros, sem custo e sem dependências.
