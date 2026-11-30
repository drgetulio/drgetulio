# Absorção de água na vilosidade intestinal

Animação de 7 segundos produzida em [Remotion](https://www.remotion.dev) a partir da especificação `absorcao_de_agua_7s.json`. O vídeo mostra o fluxo líquido de água por osmose através do epitélio do intestino delgado, do lúmen até o ramo venoso da alça capilar, acompanhando o gradiente criado pela absorção de solutos.

| Parâmetro | Valor |
| --- | --- |
| Modo | imagem para vídeo, câmera fixa e plano contínuo |
| Duração | 7 s (168 quadros) |
| Proporção | 3:2 (1620 × 1080 px) |
| Taxa de quadros | 24 fps |
| Áudio | nenhum |
| Arquivo final | `video/absorcao_de_agua_7s.mp4` (H.264, yuv420p, BT.709) |

## Estrutura

- `src/geometria.ts`: contorno das vilosidades, enterócitos, núcleos, alça capilar e trajetórias dos seis pontos de água. É a fonte única de coordenadas, compartilhada pela prancha e pela animação.
- `src/pintarPrancha.tsx` e `src/pintura.ts`: geração determinística das pinceladas curtas e direcionais da prancha, em estilo de óleo pós-impressionista.
- `src/Prancha.tsx`: composição estática com título, cinco legendas e filtro de relevo de tinta. Gera `public/Mucosa do intestino delgado.png`.
- `src/AbsorcaoDeAgua.tsx`: composição do vídeo, com a prancha como imagem inicial e os seis marcadores sobrepostos.
- `scripts/verificar.ts`: verificação numérica das trajetórias.

## Sequência

| Intervalo | Ação |
| --- | --- |
| 0 a 1,5 s | Os pontos já estão no lúmen ao lado da vilosidade e se aproximam da borda em escova em uma pequena corrente, com leve variação individual de velocidade. |
| 1,5 a 3,5 s | Atravessam a borda em escova e o citoplasma de três enterócitos vizinhos (dois pontos por célula), contornam os núcleos por cima e por baixo e saem pela face basolateral. |
| 3,5 a 5 s | Percorrem o interstício da lâmina própria até a parede do capilar. |
| 5 a 7 s | Cruzam a parede capilar, mudam suavemente de direção e descem pelo ramo azul rumo à base da vilosidade, em movimento até o último quadro. |

As trajetórias usam splines de Hermite com tangentes de Catmull-Rom parametrizadas pelo tempo, de modo que posição e velocidade variam de forma contínua e os pontos nunca param. O script de verificação confirma, quadro a quadro, que nenhum ponto toca um núcleo ou uma membrana lateral, que os pontos não se sobrepõem, que permanecem no lúmen capilar após a travessia da parede e que a velocidade mínima é maior que zero.

## Comandos

```bash
npm install
```

```bash
npm run verificar
```

```bash
npm run prancha
```

```bash
npm run render
```

```bash
npm run dev
```

O primeiro comando instala as dependências. `verificar` testa as trajetórias, `prancha` regenera a imagem inicial, `render` produz o MP4 e `dev` abre o Remotion Studio para inspeção quadro a quadro.

## Observação sobre a imagem inicial

O arquivo `Mucosa do intestino delgado.png` citado na especificação não acompanhou o pedido, por isso a prancha foi recriada em SVG a partir da descrição: vilosidade vascularizada à direita, lúmen branco, enterócitos rosados, interstício bege, capilar azul, título e cinco legendas, além de uma placa de Peyer na base à esquerda, longe do trajeto da água. Para usar a prancha original, basta substituí-la em `public/` com o mesmo nome. Nesse caso, as coordenadas do contorno em `src/geometria.ts` precisam ser ajustadas à anatomia da nova imagem para que os pontos continuem passando pelas estruturas corretas.

As fontes Cormorant Garamond e EB Garamond estão em `public/fontes/` sob a SIL Open Font License, o que permite renderizar sem acesso à rede.
