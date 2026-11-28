# Surface: site público (site/)

Escopo: todas as páginas do site Astro Starlight em `site/`. Modo: **Read** (a home também: é o índice de um guia).
Leitor: dev brasileiro começando no Claude Code; volta para consultar; deve sair com o projeto configurado e conhecer a extensão.
Restrições: manter busca (Pagefind), menu, tema claro/escuro, acessibilidade AA; nenhuma métrica ou depoimento inventado; marcar "não oficial".
Engine do Impeccable desativado (decisão do usuário): direção derivada à mão, sem concept-seed; código direto (sem geração de imagem).

## Direction contract

THESIS: O guia é uma rede de metrô: seções são linhas coloridas, tópicos são estações, e o leitor sempre sabe onde está e qual é a próxima. Recusa a docs genérica de sidebar cinza com texto, e também a docs escura com neon de terminal.

OWN-WORLD: Sinalização de metrô brasileira. Placas escuras (#16181b) com letras brancas na moldura; fundo branco de estação no modo claro. Seis cores de linha (azul, verde, vermelha, amarela, lilás e turquesa) usadas só em traços de linha, círculos numerados e estações. Overpass (raiz no Highway Gothic) em tudo; Overpass Mono só no código.

STORY: O leitor entende onde está na rede, lê a estação (o resumo responde em 30 segundos), faz os exercícios e segue para a próxima estação ou para a baldeação. Na home, enxerga a rede inteira e começa pela Linha 1, ou instala a extensão.

FIRST VIEWPORT: Home com a placa-cabeçalho escura; à esquerda, o título "Guia Claude Code", uma frase de resposta e as ações "Embarcar na Linha 1" (primária) e "Extensão para VS Code"; à direita/abaixo, o mapa da rede com 6 linhas e 12 estações clicáveis. No tópico: placa da estação (círculo da linha mais o h1) e a tira da linha com "você está aqui".

FORM: Mapa e diagrama de linha de metrô (candidato 2 de 7 na minha ordem; escolhido pelo usuário). seed: none (unavailable). Interação de assinatura: o menu lateral é o diagrama da linha, com estações conectadas e a atual preenchida; a paginação vira "Próxima estação" ou "Baldeação". Movimento: o ponto "você está aqui" pulsa uma vez ao carregar (reduzido = sem pulso).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
