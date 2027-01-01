import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fontes e cores observadas no e-book da série do 11º curso da Atr.IA.
// Os arquivos ficam em public/fontes para renderizar sem acesso à rede.
export const serif = "Instrument Serif";
export const sans = "Instrument Sans";
export const mono = "Geist Mono";

const fontes = [
  {
    family: serif,
    arquivo: "instrument-serif-latin-400-normal",
    weight: "400",
  },
  {
    family: serif,
    arquivo: "instrument-serif-latin-400-italic",
    weight: "400",
    style: "italic",
  },
  { family: sans, arquivo: "instrument-sans-latin-400-normal", weight: "400" },
  { family: sans, arquivo: "instrument-sans-latin-600-normal", weight: "600" },
  { family: mono, arquivo: "geist-mono-latin-500-normal", weight: "500" },
];

for (const { arquivo, ...fonte } of fontes) {
  // loadFont segura a renderização até a fonte estar pronta e a cancela se falhar.
  void loadFont({ ...fonte, url: staticFile(`fontes/${arquivo}.woff2`) });
}

export const cores = {
  fundo: "#1c1329",
  roxo: "#573674",
  magenta: "#7d3069",
  trilha: "#77548f",
  texto: "#ffffff",
  textoSuave: "#ded2e8",
};

export const MARGEM = 90;
