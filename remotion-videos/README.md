# Vídeos em Remotion

Projeto para criar vídeos e imagens com [Remotion 4](https://www.remotion.dev/docs/the-fundamentals).
A composição `MyComp`, em `src/Composition.tsx`, é o modelo inicial e ainda está
vazia: a renderização funciona, mas o resultado não tem conteúdo visual.

## Instalação

Execute os comandos dentro da pasta `remotion-videos`:

```console
npm ci
bash scripts/instalar-navegador.sh
```

O segundo comando instala o navegador que o Remotion usa para renderizar cada
quadro. Repita-o sempre que a pasta `node_modules` for recriada (por exemplo, em
uma nova sessão na nuvem ou após `npm ci`) e depois de atualizar o Remotion.

## Uso

| Objetivo                                   | Comando                                                  |
| ------------------------------------------ | -------------------------------------------------------- |
| Abrir o estúdio de edição                  | `npm run dev`                                            |
| Renderizar o vídeo                         | `npx remotion render MyComp out/video.mp4`               |
| Renderizar um trecho curto (quadros 0 a 9) | `npx remotion render MyComp out/trecho.mp4 --frames=0-9` |
| Renderizar uma imagem                      | `npx remotion still MyComp out/imagem.png`               |
| Verificar o código                         | `npm run lint`                                           |
| Atualizar o Remotion                       | `npx remotion upgrade`                                   |

Os arquivos gerados em `out/` não são enviados ao Git.

## Vinheta do 13º Curso de IA para Médicos

Composição `Vinheta13Curso`: 1080 x 1920, 30 quadros por segundo, 15 segundos,
sem áudio. Para gerar o MP4 em `out/`:

```console
npm run render:vinheta
```

Os textos e as duas cores de destaque são parâmetros, editáveis no painel do
Remotion Studio (`npm run dev`) ou por linha de comando:

```console
npx remotion render Vinheta13Curso out/teste.mp4 --props='{"horario":"Das 19h às 21h"}'
```

Os campos `dataInicio`, `chamada` e `link` estão vazios porque aguardam
confirmação. Enquanto vazios, não aparecem no vídeo.

O logotipo, as cores e as fontes seguem o e-book da série do 11º curso da
Atr.IA. As fontes em `public/fontes` têm licença SIL Open Font License 1.1.

## Filme sobre IA na medicina em 2027

Composição `Medicina2027`: 1080 x 1920, 60 quadros por segundo, 31 segundos, com
trilha e efeitos originais. Para gerar o MP4 em `out/`:

```console
npm run render:medicina
```

Os textos são parâmetros, e os tempos de montagem ficam em
`src/medicina2027/roteiro.ts`. A trilha é sintetizada por
`python3 scripts/trilha-medicina2027.py` (requer numpy, scipy e ffmpeg), sem
gravações de terceiros. Os campos `dataInicio`, `chamada` e `link` aguardam
confirmação e não aparecem enquanto vazios.

Fontes dos dados exibidos:

- 9,5% menos tempo por nota: ensaio randomizado com 238 médicos, NEJM AI, 2025
  ([PubMed](https://pubmed.ncbi.nlm.nih.gov/41497288/)). O resultado vale para um
  dos dois sistemas; no outro, a diferença não foi significativa.
- 81% contra 74% dos cânceres de mama detectados no rastreamento: estudo MASAI,
  The Lancet, 2026
  ([resumo](https://www.eurekalert.org/news-releases/1114399)).
- Decisão final do médico: Resolução CFM 2.454/2026
  ([CFM](https://portal.cfm.org.br/noticias/regras-sobre-uso-da-ia-na-medicina-entram-em-vigor-no-dia-26-de-agosto)).

A dose e a evolução clínica são exemplos didáticos fictícios.

## Navegador para renderização

O script tenta primeiro o download padrão do Remotion. Quando a rede bloqueia
esse servidor, como ocorre em alguns ambientes de nuvem, ele obtém a mesma versão
do Chrome Headless Shell no repositório oficial do Google. Essa alternativa está
disponível apenas para Linux x86_64.

O arquivo `remotion.config.ts` escolhe o navegador nesta ordem:

1. o caminho definido em `REMOTION_BROWSER_EXECUTABLE`, se a variável existir;
2. o navegador obtido pelo script no repositório do Google;
3. o navegador padrão do Remotion, baixado automaticamente quando necessário.

Não é preciso definir a variável. Ela serve apenas para usar outro navegador:

```console
export REMOTION_BROWSER_EXECUTABLE="/caminho/para/chrome-headless-shell"
```

## Licença

O Remotion exige licença comercial para algumas organizações. Consulte os
[termos de uso](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
