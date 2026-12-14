#!/usr/bin/env bash
# Instala o Chrome Headless Shell usado pelo Remotion para renderizar.
#
# Primeiro tenta o caminho padrão (npx remotion browser ensure). Se a rede
# bloquear o servidor do Remotion, baixa a mesma versão testada a partir do
# repositório oficial do Google (storage.googleapis.com) e informa o caminho
# que deve ser exportado em REMOTION_BROWSER_EXECUTABLE.
#
# Uso (dentro da pasta remotion-videos):
#   bash scripts/instalar-navegador.sh
set -euo pipefail

cd "$(dirname "$0")/.."

if npx remotion browser ensure >/dev/null 2>&1; then
  echo "Navegador instalado pelo Remotion."
  exit 0
fi

echo "Download padrão indisponível. Usando o repositório oficial do Google."

if [ "$(uname -s)" != "Linux" ] || [ "$(uname -m)" != "x86_64" ]; then
  echo "Alternativa disponível apenas para Linux x86_64." >&2
  exit 1
fi

VERSAO=$(node -p "require(require('path').resolve('node_modules/@remotion/renderer/dist/browser/get-chrome-download-url.js')).TESTED_VERSION")
DESTINO="node_modules/.remotion/chrome-headless-shell/${VERSAO}/linux64"
EXECUTAVEL="${DESTINO}/chrome-headless-shell-linux64/chrome-headless-shell"

if [ ! -x "$EXECUTAVEL" ]; then
  mkdir -p "$DESTINO"
  curl -fsSL --retry 3 -o "${DESTINO}/chrome.zip" \
    "https://storage.googleapis.com/chrome-for-testing-public/${VERSAO}/linux64/chrome-headless-shell-linux64.zip"
  unzip -q -o "${DESTINO}/chrome.zip" -d "$DESTINO"
  rm -f "${DESTINO}/chrome.zip"
fi

"$EXECUTAVEL" --version
echo
echo "Para usar este navegador, execute:"
echo "  export REMOTION_BROWSER_EXECUTABLE=\"$(pwd)/${EXECUTAVEL}\""
