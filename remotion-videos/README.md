# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm i --loglevel=error
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Navegador para renderização em rede restrita

O Remotion renderiza cada quadro em um Chrome Headless Shell, que costuma ser
baixado automaticamente na primeira renderização. Quando a rede bloqueia esse
download (como ocorre em alguns ambientes de nuvem), o script abaixo obtém a
mesma versão testada a partir do repositório oficial do Google e informa o
comando `export` a ser executado:

```console
bash scripts/instalar-navegador.sh
```

Depois de exportar `REMOTION_BROWSER_EXECUTABLE`, os comandos `npx remotion render`
e `npx remotion still` passam a usar esse navegador (ver `remotion.config.ts`).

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

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
