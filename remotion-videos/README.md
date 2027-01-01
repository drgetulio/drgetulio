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
