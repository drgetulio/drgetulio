/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Em redes que bloqueiam o download automático do navegador, defina
// REMOTION_BROWSER_EXECUTABLE com o caminho de um Chrome Headless Shell local
// (veja scripts/instalar-navegador.sh). Sem a variável, o Remotion baixa o
// navegador sozinho na primeira renderização.
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
