/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { existsSync } from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";
import { VERSION } from "remotion/version";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Ordem de escolha do navegador:
// 1. REMOTION_BROWSER_EXECUTABLE, quando definida;
// 2. o navegador instalado por scripts/instalar-navegador.sh, se existir para
//    a versão atual do Remotion;
// 3. o comportamento padrão do Remotion, que baixa o navegador sozinho.
// O caminho abaixo deve ser igual ao definido no script.
const navegadorDoScript = path.resolve(
  "node_modules/.remotion/navegador-alternativo",
  VERSION,
  "chrome-headless-shell-linux64/chrome-headless-shell",
);

if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
} else if (existsSync(navegadorDoScript)) {
  Config.setBrowserExecutable(navegadorDoScript);
}
