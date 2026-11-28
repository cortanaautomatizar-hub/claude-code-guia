---
world: sinalizacao-metro
---
# Design: Guia Claude Code (site)

Mundo visual: **sinalização de metrô brasileira**. Seções são linhas; tópicos são estações. O mundo ocupa a moldura (cabeçalho, menu, placa da estação, mapa, navegação); a coluna de leitura fica calma.

## Cor

Estratégia: contida. Fundo neutro e seis cores de linha usadas **só** em traços, círculos numerados e estações.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--placa-bg` | #16181b | #16181b | Cabeçalho e painel de destaque (igual nos dois temas) |
| `--l1` Azul | #0455a1 | #4a95e6 | Linha 1 Começando; ação primária (`--l1-fundo`) |
| `--l2` Verde | #007e5e | #22b58a | Linha 2 Fundamentos; exercícios concluídos |
| `--l3` Vermelha | #d7261e | #f2584f | Linha 3 Configuração; nível avançado |
| `--l4` Amarela | #e0b400 | #ffd43b | Linha 4 Extensões; nível intermediário. Círculo com texto escuro |
| `--l5` Lilás | #8b3a8f | #c46fc8 | Linha 5 Automação |
| `--l6` Turquesa | #00818a | #2bb8c0 | Linha 6 Fluxos; quadros de nota |

`--lN-fundo` é a cor cheia dos círculos (texto branco, exceto a amarela). A variante simples é a do traço, clareada no tema escuro para manter o contraste ≥ 3:1. Uma faixa de 4px com as seis cores fecha o cabeçalho.

## Tipografia

- **Overpass Variable** (derivada da Highway Gothic, a fonte das placas de estrada): tudo. Títulos com peso 800 e tracking de -0.025em; corpo de 17px com entrelinha 1.7.
- **Overpass Mono Variable**: só código.

## Componentes

- **Círculo da linha** (`Roundel`): tamanhos sm 24, md 32 e lg 46px; número tabular.
- **Diagrama** (menu lateral): traço vertical de 4px na cor da linha; estações em anel de 3px; a atual é preenchida e maior, com "você está aqui".
- **Placa da estação**: círculo lg ao lado do h1, nunca um rótulo acima do título. Abaixo dela, a tira horizontal da linha e uma linha de meta (nível, tempo, revisão, fonte).
- **Mapa da rede** (home): linhas empilhadas ligadas por um tronco cinza de baldeação; estações em anel de 4px com traço de 6px. Abaixo de 40rem, vira uma lista vertical.
- **Quadros**: borda inteira de 1px e fundo tingido de 7%, nunca uma barra lateral.
- **Próxima estação**: cartão com borda de 1px e o círculo da linha de destino; mostra "Baldeação · Linha N" quando muda de linha.
- **Botões**: borda de 2px e raio de 6px; o primário usa o azul da Linha 1.

## Movimento

Um único momento: o pulso do "você está aqui" ao carregar, com ease-out e duração de 1.6s, desligado com `prefers-reduced-motion`. Hovers de 160ms.
