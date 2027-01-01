#!/usr/bin/env bash
# Instala o Chrome Headless Shell usado pelo Remotion para renderizar.
#
# Primeiro tenta o caminho padrão (npx remotion browser ensure). Se a rede
# bloquear o servidor do Remotion, baixa a mesma versão testada a partir do
# repositório oficial do Google (storage.googleapis.com). O arquivo
# remotion.config.ts localiza esse navegador sozinho, sem variável de ambiente.
#
# Uso (dentro da pasta remotion-videos, depois de npm ci):
#   bash scripts/instalar-navegador.sh
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -d node_modules/@remotion/renderer ]; then
  echo "Dependências ausentes. Execute antes: npm ci" >&2
  exit 1
fi

# A variável é ignorada aqui para que um caminho antigo não interfira.
if env -u REMOTION_BROWSER_EXECUTABLE npx remotion browser ensure >/dev/null 2>&1; then
  echo "Navegador pronto para uso."
  exit 0
fi

echo "Download padrão indisponível. Usando o repositório oficial do Google."

if [ "$(uname -s)" != "Linux" ] || [ "$(uname -m)" != "x86_64" ]; then
  echo "Alternativa disponível apenas para Linux x86_64." >&2
  exit 1
fi

VERSAO_CHROME=$(node -p "require(require('path').resolve('node_modules/@remotion/renderer/dist/browser/get-chrome-download-url.js')).TESTED_VERSION")
VERSAO_REMOTION=$(node -p "require('remotion/version').VERSION")

# O caminho deve ser igual ao definido em remotion.config.ts.
PASTA="node_modules/.remotion/navegador-alternativo"
DESTINO="${PASTA}/${VERSAO_REMOTION}"
EXECUTAVEL="${DESTINO}/chrome-headless-shell-linux64/chrome-headless-shell"

# Baixa e extrai em pasta temporária, para que uma interrupção não deixe um
# navegador incompleto no caminho definitivo.
mkdir -p "$PASTA"
TEMPORARIA=$(mktemp -d "${PASTA}/.tmp.XXXXXX")
trap 'rm -rf "$TEMPORARIA"' EXIT

curl -fsSL --retry 3 -o "${TEMPORARIA}/chrome.zip" \
  "https://storage.googleapis.com/chrome-for-testing-public/${VERSAO_CHROME}/linux64/chrome-headless-shell-linux64.zip"
unzip -q "${TEMPORARIA}/chrome.zip" -d "${TEMPORARIA}/extraido"
"${TEMPORARIA}/extraido/chrome-headless-shell-linux64/chrome-headless-shell" --version

rm -rf "$DESTINO"
mv "${TEMPORARIA}/extraido" "$DESTINO"

echo "Navegador pronto para uso em ${EXECUTAVEL}"
