# 🎣 Maré Mansa

Pesca relaxante em pixel art, direto no navegador. Lance a isca, brigue com o peixe, complete missões, suba de nível e monte seu álbum com **100 espécies** em 6 cenários — da lagoa ao mar aberto, com ciclo de dia/noite, clima e temporadas.

▶️ **Jogue no itch.io:** https://edgarj-pereira.itch.io/mare-mansa (v4.6, PT/EN)

## Como jogar

- **Espaço / toque** — lançar e fisgar
- **P** — pausar · **M** — som · **F** — tela cheia · **Esc** — fechar painel
- Venda o balde para ganhar moedas, compre varas, iscas e veículos melhores e desbloqueie cenários novos.

## Tecnologias

HTML5 Canvas + JavaScript puro (sem framework, sem build), WebAudio procedural para sons e música, save em `localStorage`. Código modular em `js/` (mundo, pesca, render, UI, missões, i18n…).

> As trilhas em áudio (`.ogg`) da versão publicada não estão neste repositório; o jogo roda sem elas, com a música procedural.

## Rodar localmente

Abra `index.html` no navegador ou sirva a pasta: `python3 -m http.server`.
