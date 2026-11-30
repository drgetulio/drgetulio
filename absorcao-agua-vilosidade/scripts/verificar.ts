// Verifica numericamente as trajetórias: folga em relação aos núcleos e às
// membranas laterais, permanência no lúmen capilar, ausência de sobreposição
// entre pontos e movimento contínuo (velocidade nunca nula).
import {
  BASAL,
  CELULAS,
  CELULAS_ALVO,
  CONTORNO,
  DURACAO_S,
  FPS,
  PONTO,
  VASO,
  LARG_CEL,
  pontoEm,
  posicaoLocal,
  posicaoPonto,
  dentroDoTecido,
} from "../src/geometria.ts";

const R = PONTO.raio + PONTO.contorno / 2;
const frames = DURACAO_S * FPS;
let falhas = 0;
const falha = (msg: string) => {
  falhas++;
  if (falhas < 40) console.log("FALHA:", msg);
};

console.log(
  "comprimento do contorno",
  CONTORNO.comprimento.toFixed(0),
  "células",
  CELULAS.length,
);
console.log(
  "células-alvo",
  CELULAS_ALVO,
  CELULAS_ALVO.map((i) => pontoEm(CELULAS[i].sc, 0)),
);
console.log("marcas", CONTORNO.marcas);

let vMin = Infinity,
  vMax = 0,
  dMinPar = Infinity,
  folgaNucleo = Infinity,
  folgaMembrana = Infinity;
for (let f = 0; f < frames; f++) {
  const t = f / FPS;
  const pos = [0, 1, 2, 3, 4, 5].map((i) => posicaoPonto(i, t));
  for (let i = 0; i < 6; i++) {
    const p1 = posicaoPonto(i, t + 1 / FPS);
    const v = Math.hypot(p1.x - pos[i].x, p1.y - pos[i].y) * FPS;
    if (v < vMin) {
      vMin = v;
      (globalThis as any).tvMin = `${i}@${t.toFixed(2)}`;
    }
    vMax = Math.max(vMax, v);
    const loc = posicaoLocal(i, t);
    const cel = CELULAS[CELULAS_ALVO[Math.floor(i / 2)]];
    const tau = loc.s - (cel.sc + cel.nucleoTau);
    // dentro da célula (entre a superfície apical e a membrana basal)
    if (loc.d > 0 && loc.d < BASAL) {
      const lateral = LARG_CEL / 2 - 1.2 - (Math.abs(loc.s - cel.sc) + R);
      folgaMembrana = Math.min(folgaMembrana, lateral);
      if (lateral < 0.5)
        falha(
          `ponto ${i} encosta na membrana lateral em t=${t.toFixed(2)} (${lateral.toFixed(2)})`,
        );
      // folga ao núcleo: distância normalizada da elipse expandida pelo raio
      const dx = (loc.d - cel.nucleoD) / (cel.nucleoRx + R);
      const dy = tau / (cel.nucleoRy + R);
      const q = Math.hypot(dx, dy);
      // aproximação da folga em px ao longo do eixo menor
      const folga = Math.abs(tau) - cel.nucleoRy - R;
      if (Math.abs(loc.d - cel.nucleoD) < cel.nucleoRx)
        folgaNucleo = Math.min(folgaNucleo, folga);
      if (q < 1.02)
        falha(
          `ponto ${i} toca o núcleo em t=${t.toFixed(2)} q=${q.toFixed(3)}`,
        );
    }
    if (t > 5.45) {
      const dentroLumen =
        VASO.raio - VASO.parede - Math.abs(loc.d - VASO.d) - R;
      if (dentroLumen < -0.3)
        falha(
          `ponto ${i} fora do lúmen capilar em t=${t.toFixed(2)} (${dentroLumen.toFixed(2)})`,
        );
    }
    if (t < 1.3 && dentroDoTecido(pos[i].x, pos[i].y))
      falha(`ponto ${i} já no tecido em t=${t.toFixed(2)}`);
    for (let j = i + 1; j < 6; j++) {
      dMinPar = Math.min(
        dMinPar,
        Math.hypot(pos[i].x - pos[j].x, pos[i].y - pos[j].y),
      );
    }
  }
}
console.log({
  tvMin: (globalThis as any).tvMin,
  vMin: vMin.toFixed(1),
  vMax: vMax.toFixed(1),
  dMinPar: dMinPar.toFixed(1),
  folgaNucleo: folgaNucleo.toFixed(2),
  folgaMembrana: folgaMembrana.toFixed(2),
});
if (dMinPar < 2 * R + 1)
  falha(`pontos se sobrepõem (distância mínima ${dMinPar.toFixed(1)})`);
if (vMin < 8) falha(`velocidade mínima muito baixa (${vMin.toFixed(1)} px/s)`);
for (const tt of [0, 1.5, 3.5, 5, 7]) {
  console.log(
    "t=" + tt,
    [0, 1, 2, 3, 4, 5]
      .map((i) => {
        const p = posicaoPonto(i, tt);
        return `(${p.x.toFixed(0)},${p.y.toFixed(0)})`;
      })
      .join(" "),
  );
}
console.log(
  falhas === 0 ? "OK: todas as verificações passaram" : `${falhas} falhas`,
);
process.exit(falhas === 0 ? 0 : 1);
