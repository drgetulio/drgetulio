// Gera, de forma determinística, as camadas da prancha "Mucosa do intestino
// delgado" com pinceladas curtas e direcionais em estilo de óleo
// pós-impressionista. Todas as posições anatômicas vêm de geometria.ts.
import React from "react";
import {
  ALTURA,
  BASAL,
  BORDA,
  CELULAS,
  CONTORNO,
  FOLICULO,
  LACTEO,
  LARGURA,
  MUSCULAR,
  PISO,
  Pt,
  VASO,
  criarAleatorio,
  normalEm,
  pontoEm,
  sNoFlancoDireito,
  sNoFlancoEsquerdo,
  superficieY,
} from "./geometria";
import {
  Camada,
  campoComRedemoinhos,
  escolher,
  f1,
  misturar,
  polilinha,
  suave,
  traco3,
  tracoFluxo,
} from "./pintura";

const PAL = {
  lumenFundo: "#f7f3e8",
  lumen: [
    "#fbf8f0",
    "#f4efe2",
    "#fffdf7",
    "#efe9da",
    "#f2efe6",
    "#ebeef0",
    "#f6eed6",
    "#f9f4e4",
  ],
  lumenAcento: ["#f1e2b2", "#dfe8ef", "#f5e8c4", "#e7ebde", "#eadcc0"],
  halo: ["#f3e8cb", "#ede3c6", "#e4eaee", "#f7f0dc", "#ebe2cc"],
  laminaFundo: "#e2cca2",
  lamina: [
    "#e8d4ac",
    "#dcc395",
    "#efdfbd",
    "#d5b986",
    "#e3ca9b",
    "#cdb07c",
    "#f1e2c0",
    "#d9be8c",
  ],
  muscular: ["#c06f55", "#d9927a", "#b25f49", "#e3a387", "#cc7a5f"],
  submucosa: ["#f2e5c8", "#e3cfa6", "#e9d8b5", "#d9c194", "#f5ead2"],
  celulaFundo: ["#eeb0b4", "#f2bcbd", "#e9a3ab", "#f4c4c2", "#eaa9ae"],
  celula: [
    "#f6c9c7",
    "#e898a3",
    "#f0b2b6",
    "#d9808f",
    "#fad9d4",
    "#e4a0a8",
    "#efa6ae",
    "#f3bfc0",
  ],
  borda: ["#c75f80", "#d77790", "#ba5174", "#e294a8", "#cf6a87"],
  nucleo: ["#6259b8", "#3b3489", "#5a52b0", "#7068c4"],
  linfocito: ["#4f3f8f", "#5e4d9f", "#3f3479", "#6a5aa8", "#57479a"],
  centroGerminativo: ["#8f7fc0", "#a495cf", "#7a6ab2", "#b3a5d8"],
  lacteo: ["#f7edc6", "#ecdc9c", "#f9f2d6", "#e6d38c"],
  vermelho: {
    base: "#c4433e",
    parede: "#6e1d26",
    tracos: ["#d45a4b", "#b0353a", "#e07862", "#c94a42", "#a42e36"],
  },
  violeta: {
    base: "#8b4a90",
    parede: "#3e2153",
    tracos: ["#9c5b9c", "#7a3f86", "#a86aa6", "#8f4f93"],
  },
  azul: {
    base: "#2f5ea6",
    parede: "#172a5c",
    tracos: ["#3c6fbd", "#264f92", "#5a86c9", "#2a58a0", "#1f437f"],
  },
};

const CRIPTAS = [601, 1190, 1330, 1470, 1600];

const anguloLumen = campoComRedemoinhos(
  (x, y) => 0.35 * Math.sin(y / 95) + 0.25 * Math.cos(x / 160 + y / 260),
  [
    { x: 1400, y: 330, r: 160, k: 1 },
    { x: 250, y: 190, r: 150, k: -1 },
    { x: 1330, y: 700, r: 150, k: -1 },
    { x: 590, y: 150, r: 105, k: 1 },
    { x: 120, y: 560, r: 120, k: 1 },
    { x: 560, y: 560, r: 60, k: -1 },
  ],
);

const anguloLamina = campoComRedemoinhos(
  (x, y) => {
    const noVilo = 1 - suave(PISO - 60, PISO + 20, y);
    const vertical = Math.PI / 2 + 0.45 * Math.sin(x / 38 + y / 65);
    const horizontal = 0.35 * Math.sin(x / 70 + y / 40);
    return vertical * noVilo + horizontal * (1 - noVilo);
  },
  [
    { x: 860, y: 330, r: 55, k: 1 },
    { x: 840, y: 640, r: 45, k: -1 },
    { x: 420, y: 560, r: 50, k: 1 },
    { x: 700, y: 935, r: 70, k: -1 },
    { x: 1250, y: 960, r: 60, k: 1 },
  ],
  2.2,
);

const pathContornoTecido = () => {
  const pts = CONTORNO.pts.filter((_, i) => i % 2 === 0);
  return `${polilinha(pts)}L${LARGURA + 40} ${ALTURA + 40}L-40 ${ALTURA + 40}Z`;
};

const caminhosDaCamada = (
  c: Camada,
  prefixo: string,
  extra?: React.SVGProps<SVGPathElement>,
) =>
  c
    .caminhos()
    .map((p) => (
      <path
        key={`${prefixo}-${p.chave}`}
        d={p.d}
        fill="none"
        stroke={p.cor}
        strokeWidth={p.w}
        strokeOpacity={p.op}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...extra}
      />
    ));

// Linha central da alça capilar: ramo arteriolar (vermelho) subindo pelo lado
// esquerdo, alça na extremidade e ramo venular (azul) descendo pelo lado direito.
type PontoVaso = {
  p: Pt;
  n: Pt;
  cor: string;
  familia: "vermelho" | "violeta" | "azul";
};

export const linhaDoVaso = (): PontoVaso[] => {
  const m = CONTORNO.marcas;
  const ini = m["heroi.flancoEsqIni"];
  const fim = m["heroi.flancoDirFim"];
  const capIni = m["heroi.capIni"];
  const capFim = m["heroi.capFim"];
  const pts: { p: Pt; u: number }[] = [];
  const pIni = pontoEm(ini, VASO.d);
  const pFim = pontoEm(fim, VASO.d);
  for (let y = ALTURA + 30; y > pIni.y; y -= 3) {
    pts.push({ p: { x: pIni.x, y }, u: -1 });
  }
  for (let s = ini; s <= fim; s += 3) {
    pts.push({ p: pontoEm(s, VASO.d), u: (s - capIni) / (capFim - capIni) });
  }
  for (let y = pFim.y + 3; y <= ALTURA + 30; y += 3) {
    pts.push({ p: { x: pFim.x, y }, u: 2 });
  }
  return pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)].p;
    const b = pts[Math.min(pts.length - 1, i + 1)].p;
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const L = Math.hypot(tx, ty) || 1;
    const t1 = suave(0.12, 0.5, q.u);
    const t2 = suave(0.5, 0.88, q.u);
    const cor = misturar(
      misturar(PAL.vermelho.base, PAL.violeta.base, t1),
      PAL.azul.base,
      t2,
    );
    const familia = q.u < 0.33 ? "vermelho" : q.u < 0.67 ? "violeta" : "azul";
    return { p: q.p, n: { x: -ty / L, y: tx / L }, cor, familia };
  });
};

export const pintarPrancha = (): React.ReactNode[] => {
  const rnd = criarAleatorio(1889);
  const el: React.ReactNode[] = [];

  // 1. Fundo do lúmen -------------------------------------------------------
  el.push(
    <rect
      key="lumen-fundo"
      x={0}
      y={0}
      width={LARGURA}
      height={ALTURA}
      fill={PAL.lumenFundo}
    />,
  );

  const lumen = new Camada(rnd, 4);
  for (let gy = -6; gy < ALTURA; gy += 10) {
    for (let gx = -6; gx < LARGURA + 6; gx += 10) {
      const x = gx + (rnd() - 0.5) * 9;
      const y = gy + (rnd() - 0.5) * 9;
      if (y > superficieY(x) + 4) {
        continue;
      }
      lumen.add(
        tracoFluxo(x, y, anguloLumen, 16 + rnd() * 16),
        escolher(rnd, PAL.lumen),
        5 + rnd() * 3.5,
        0.92,
      );
    }
  }
  for (let gy = 0; gy < ALTURA; gy += 21) {
    for (let gx = 0; gx < LARGURA; gx += 21) {
      const x = gx + (rnd() - 0.5) * 18;
      const y = gy + (rnd() - 0.5) * 18;
      if (y > superficieY(x) - 6) {
        continue;
      }
      lumen.add(
        tracoFluxo(x, y, anguloLumen, 18 + rnd() * 12),
        escolher(rnd, PAL.lumenAcento),
        3 + rnd() * 1.5,
        0.75,
      );
    }
  }
  // Halos concêntricos ao redor do tecido.
  for (let s = 0; s < CONTORNO.comprimento; s += 7) {
    const base = pontoEm(s, 0);
    const n = normalEm(s);
    const naConcordancia =
      Math.abs(n.x) > 0.2 && Math.abs(n.x) < 0.985 && base.y > PISO - 60;
    for (const d of [-18, -27, -37]) {
      if (naConcordancia && d < -16) {
        continue;
      }
      const sj = s + (rnd() - 0.5) * 5;
      const len = 16 + rnd() * 10;
      const dj = d + (rnd() - 0.5) * 3;
      const m = pontoEm(sj, dj);
      if (m.y > superficieY(m.x) - 3) {
        continue;
      }
      lumen.add(
        traco3(pontoEm(sj - len / 2, dj), m, pontoEm(sj + len / 2, dj)),
        escolher(rnd, PAL.halo),
        3.5 + rnd() * 2,
        0.85,
      );
    }
  }
  el.push(...caminhosDaCamada(lumen, "lumen"));

  // 2. Tecido: lâmina própria -------------------------------------------------
  const contornoTecido = pathContornoTecido();
  el.push(
    <path key="tecido-fundo" d={contornoTecido} fill={PAL.laminaFundo} />,
  );

  const lamina = new Camada(rnd, 4);
  for (let gy = 180; gy < MUSCULAR.topo + 4; gy += 9) {
    for (let gx = -6; gx < LARGURA + 6; gx += 9) {
      const x = gx + (rnd() - 0.5) * 8;
      const y = gy + (rnd() - 0.5) * 8;
      if (y < superficieY(x) - 2) {
        continue;
      }
      lamina.add(
        tracoFluxo(x, y, anguloLamina, 14 + rnd() * 12),
        escolher(rnd, PAL.lamina),
        4.5 + rnd() * 2.5,
        0.9,
      );
    }
  }
  el.push(
    <g key="lamina" clipPath="url(#clipTecido)">
      {caminhosDaCamada(lamina, "lamina")}
    </g>,
  );

  // 3. Muscular da mucosa e submucosa ------------------------------------------
  const musc = new Camada(rnd, 3);
  const sub = new Camada(rnd, 3);
  for (let y = MUSCULAR.topo - 2; y < MUSCULAR.base + 3; y += 5) {
    for (let x = -10; x < LARGURA + 10; x += 11) {
      const xx = x + (rnd() - 0.5) * 10;
      const yy = y + (rnd() - 0.5) * 3;
      const a = 0.08 * Math.sin(xx / 90);
      musc.add(
        tracoFluxo(xx, yy, () => a + (rnd() - 0.5) * 0.08, 26 + rnd() * 20),
        escolher(rnd, PAL.muscular),
        4 + rnd() * 2,
        0.95,
      );
    }
  }
  for (let y = MUSCULAR.base + 2; y < ALTURA + 8; y += 8) {
    for (let x = -10; x < LARGURA + 10; x += 10) {
      const xx = x + (rnd() - 0.5) * 9;
      const yy = y + (rnd() - 0.5) * 6;
      sub.add(
        tracoFluxo(
          xx,
          yy,
          (px, py) => 0.3 * Math.sin(px / 55 + py / 30),
          18 + rnd() * 14,
        ),
        escolher(rnd, PAL.submucosa),
        4.5 + rnd() * 2.5,
        0.92,
      );
    }
  }
  el.push(
    <g key="camadas-profundas" clipPath="url(#clipTecido)">
      <rect
        x={-40}
        y={MUSCULAR.topo}
        width={LARGURA + 80}
        height={MUSCULAR.base - MUSCULAR.topo}
        fill="#cf8466"
      />
      <rect
        x={-40}
        y={MUSCULAR.base}
        width={LARGURA + 80}
        height={ALTURA - MUSCULAR.base + 40}
        fill="#ecdcbc"
      />
      {caminhosDaCamada(musc, "musc")}
      {caminhosDaCamada(sub, "sub")}
      {Array.from({ length: 70 }, (_, i) => {
        const x = rnd() * LARGURA;
        const y =
          MUSCULAR.topo + 5 + rnd() * (MUSCULAR.base - MUSCULAR.topo - 10);
        return (
          <ellipse
            key={`fusiforme-${i}`}
            cx={f1(x)}
            cy={f1(y)}
            rx={7 + rnd() * 3}
            ry={1.7}
            fill="#6b3a30"
            fillOpacity={0.8}
            transform={`rotate(${f1(4 * Math.sin(x / 90) + (rnd() - 0.5) * 6)} ${f1(x)} ${f1(y)})`}
          />
        );
      })}
    </g>,
  );

  // 4. Criptas intestinais -----------------------------------------------------
  const yCriptaTopo = PISO + BASAL - 6;
  const yCriptaFundo = 1004;
  CRIPTAS.forEach((cx, idx) => {
    const r = 26;
    const corpo = `M${cx - r} ${yCriptaTopo}L${cx - r} ${yCriptaFundo - r}A${r} ${r} 0 0 0 ${cx + r} ${yCriptaFundo - r}L${cx + r} ${yCriptaTopo}Z`;
    const tracos = new Camada(rnd, 2);
    for (let k = 0; k < 9; k++) {
      const x = cx - 20 + k * 5 + (rnd() - 0.5) * 2;
      tracos.add(
        traco3(
          { x, y: yCriptaTopo + 2 },
          { x: x + (rnd() - 0.5) * 3, y: (yCriptaTopo + yCriptaFundo) / 2 },
          { x: x * 0.85 + cx * 0.15, y: yCriptaFundo - 8 },
        ),
        escolher(rnd, PAL.celula),
        4.5,
        0.85,
      );
    }
    const nucleos: React.ReactNode[] = [];
    for (let y = yCriptaTopo + 8; y < yCriptaFundo - 22; y += 11) {
      for (const lado of [-1, 1]) {
        nucleos.push(
          <ellipse
            key={`cn-${idx}-${y}-${lado}`}
            cx={cx + lado * 17}
            cy={y + (rnd() - 0.5) * 2}
            rx={3.2}
            ry={5.4}
            fill="#4a42a0"
            stroke="#262059"
            strokeWidth={1}
          />,
        );
      }
    }
    for (let a = 0.25; a < Math.PI; a += 0.55) {
      nucleos.push(
        <circle
          key={`cb-${idx}-${a}`}
          cx={f1(cx + Math.cos(a) * 17)}
          cy={f1(yCriptaFundo - r + Math.sin(a) * 17)}
          r={3.4}
          fill="#4a42a0"
          stroke="#262059"
          strokeWidth={1}
        />,
      );
    }
    el.push(
      <g key={`cripta-${idx}`}>
        <path d={corpo} fill="#eaa7ad" stroke="#a24d6c" strokeWidth={2.2} />
        {caminhosDaCamada(tracos, `cripta-${idx}`)}
        {nucleos}
        <path
          d={`M${cx} ${yCriptaTopo - 4}L${cx} ${yCriptaFundo - 12}`}
          stroke="#c9788f"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path
          d={`M${cx} ${yCriptaTopo - 4}L${cx} ${yCriptaFundo - 12}`}
          stroke="#f6efe3"
          strokeWidth={5}
          strokeLinecap="round"
        />
        {[-9, -4, 4, 9].map((dx) => (
          <circle
            key={`paneth-${idx}-${dx}`}
            cx={cx + dx}
            cy={yCriptaFundo - 10 + Math.abs(dx) * -0.4}
            r={2}
            fill="#d4572f"
          />
        ))}
      </g>,
    );
  });

  // 5. Folículo linfoide da placa de Peyer ------------------------------------
  {
    const F = FOLICULO;
    const pontos: React.ReactNode[] = [];
    const cg = { cx: F.cx + 6, cy: F.cy + 14, rx: 96, ry: 60 };
    for (let i = 0; i < 1500; i++) {
      const x = F.cx + (rnd() * 2 - 1) * F.rx;
      const y = F.cy + (rnd() * 2 - 1) * F.ry;
      const q = ((x - F.cx) / F.rx) ** 2 + ((y - F.cy) / F.ry) ** 2;
      if (q > 1) {
        continue;
      }
      const qc = ((x - cg.cx) / cg.rx) ** 2 + ((y - cg.cy) / cg.ry) ** 2;
      if (qc < 1 && rnd() < 0.75) {
        continue;
      }
      pontos.push(
        <circle
          key={`linf-${i}`}
          cx={f1(x)}
          cy={f1(y)}
          r={f1(2.4 + rnd() * 1.4)}
          fill={
            qc < 1
              ? escolher(rnd, PAL.centroGerminativo)
              : escolher(rnd, PAL.linfocito)
          }
        />,
      );
    }
    el.push(
      <g key="peyer" clipPath="url(#clipTecido)">
        <ellipse cx={F.cx} cy={F.cy} rx={F.rx} ry={F.ry} fill="#8e7ebd" />
        <ellipse cx={cg.cx} cy={cg.cy} rx={cg.rx} ry={cg.ry} fill="#bcaedb" />
        {pontos}
        <ellipse
          cx={F.cx}
          cy={F.cy}
          rx={F.rx}
          ry={F.ry}
          fill="none"
          stroke="#3f3479"
          strokeWidth={2}
          strokeOpacity={0.6}
        />
      </g>,
    );
  }

  // 6. Células esparsas da lâmina própria --------------------------------------
  {
    const celulas: React.ReactNode[] = [];
    for (let i = 0; i < 420 && celulas.length < 150; i++) {
      const x = rnd() * LARGURA;
      const y = 220 + rnd() * (MUSCULAR.topo - 230);
      const prof = y - superficieY(x);
      if (prof < 30) {
        continue;
      }
      if (x > 880 && x < 1010 && y > 350 && y < 790) {
        continue; // mantém livre o interstício por onde passa a água
      }
      const qF =
        ((x - FOLICULO.cx) / (FOLICULO.rx + 10)) ** 2 +
        ((y - FOLICULO.cy) / (FOLICULO.ry + 10)) ** 2;
      if (qF < 1 || Math.abs(x - LACTEO.x) < 22) {
        continue;
      }
      if (rnd() < 0.6) {
        celulas.push(
          <circle
            key={`lp-${i}`}
            cx={f1(x)}
            cy={f1(y)}
            r={2.8}
            fill="#5a4a96"
            fillOpacity={0.85}
          />,
        );
      } else {
        const a = (anguloLamina(x, y) * 180) / Math.PI;
        celulas.push(
          <ellipse
            key={`lp-${i}`}
            cx={f1(x)}
            cy={f1(y)}
            rx={6}
            ry={1.8}
            fill="#7a4f3e"
            fillOpacity={0.8}
            transform={`rotate(${f1(a)} ${f1(x)} ${f1(y)})`}
          />,
        );
      }
    }
    el.push(
      <g key="celulas-lp" clipPath="url(#clipTecido)">
        {celulas}
      </g>,
    );
  }

  // 7. Vaso quilífero central ------------------------------------------------
  {
    const tr = new Camada(rnd, 2);
    for (let y = LACTEO.topo + 4; y < ALTURA + 20; y += 7) {
      for (const dx of [-7, 0, 7]) {
        const x = LACTEO.x + dx + (rnd() - 0.5) * 2;
        const len = 14 + rnd() * 10;
        tr.add(
          traco3(
            { x, y },
            { x: x + (rnd() - 0.5) * 2, y: y + len / 2 },
            { x, y: y + len },
          ),
          escolher(rnd, PAL.lacteo),
          3.5,
          0.9,
        );
      }
    }
    const linha = `M${LACTEO.x} ${LACTEO.topo}L${LACTEO.x} ${ALTURA + 30}`;
    el.push(
      <g key="lacteo">
        <path
          d={linha}
          stroke="#b89a52"
          strokeWidth={LACTEO.raio * 2 + 3}
          strokeLinecap="round"
        />
        <path
          d={linha}
          stroke="#f3e5b0"
          strokeWidth={LACTEO.raio * 2 - 2}
          strokeLinecap="round"
        />
        <g clipPath="url(#clipLacteo)">{caminhosDaCamada(tr, "lacteo")}</g>
      </g>,
    );
  }

  // 8. Rede capilar e alça vascular -------------------------------------------
  {
    const rede: React.ReactNode[] = [];
    [440, 800].forEach((y, i) => {
      const a = pontoEm(sNoFlancoEsquerdo(y), VASO.d);
      const b = pontoEm(sNoFlancoDireito(y), VASO.d);
      const m = { x: (a.x + b.x) / 2, y: y + 14 };
      const d = traco3(a, m, b);
      rede.push(
        <path
          key={`rede-e-${i}`}
          d={d}
          fill="none"
          stroke="#5c2f63"
          strokeWidth={4.2}
          strokeLinecap="round"
        />,
      );
      rede.push(
        <path
          key={`rede-c-${i}`}
          d={d}
          fill="none"
          stroke="#a2609a"
          strokeWidth={2}
          strokeLinecap="round"
        />,
      );
    });
    el.push(<g key="rede">{rede}</g>);

    const linha = linhaDoVaso();
    const corpo: React.ReactNode[] = [];
    for (let i = 0; i < linha.length - 1; i += 2) {
      const a = linha[i];
      const b = linha[Math.min(linha.length - 1, i + 2)];
      const pal = PAL[a.familia];
      corpo.push(
        <path
          key={`vp-${i}`}
          d={`M${f1(a.p.x)} ${f1(a.p.y)}L${f1(b.p.x)} ${f1(b.p.y)}`}
          stroke={misturar(a.cor, pal.parede, 0.62)}
          strokeWidth={VASO.raio * 2}
          strokeLinecap="round"
        />,
      );
    }
    for (let i = 0; i < linha.length - 1; i += 2) {
      const a = linha[i];
      const b = linha[Math.min(linha.length - 1, i + 2)];
      corpo.push(
        <path
          key={`vl-${i}`}
          d={`M${f1(a.p.x)} ${f1(a.p.y)}L${f1(b.p.x)} ${f1(b.p.y)}`}
          stroke={a.cor}
          strokeWidth={(VASO.raio - VASO.parede) * 2}
          strokeLinecap="round"
        />,
      );
    }
    const tr = new Camada(rnd, 3);
    for (let i = 2; i < linha.length - 6; i += 2) {
      for (const off of [-7.5, -2.5, 2.5, 7.5]) {
        if (rnd() < 0.35) {
          continue;
        }
        const k = Math.min(linha.length - 1, i + 4 + Math.floor(rnd() * 3));
        const a = linha[i];
        const b = linha[k];
        const o = off + (rnd() - 0.5) * 2;
        const pa = { x: a.p.x + a.n.x * o, y: a.p.y + a.n.y * o };
        const pb = { x: b.p.x + b.n.x * o, y: b.p.y + b.n.y * o };
        const pm = {
          x: (pa.x + pb.x) / 2 + (rnd() - 0.5) * 1.5,
          y: (pa.y + pb.y) / 2 + (rnd() - 0.5) * 1.5,
        };
        tr.add(
          traco3(pa, pm, pb),
          escolher(rnd, PAL[a.familia].tracos),
          3 + rnd() * 1.5,
          0.9,
        );
      }
    }
    const brilho = linha
      .filter((_, i) => i % 3 === 0)
      .map((q) => ({ x: q.p.x - q.n.x * 6.5, y: q.p.y - q.n.y * 6.5 }));
    el.push(
      <g key="vaso">
        {corpo}
        {caminhosDaCamada(tr, "vaso")}
        <path
          d={polilinha(brilho)}
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.28}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </g>,
    );
  }

  // 9. Epitélio: enterócitos, células caliciformes, borda em escova ------------
  {
    const visiveis = CELULAS.filter((c) => {
      const p = pontoEm(c.sc, 0);
      return p.x > -70 && p.x < LARGURA + 70;
    });
    const corpos: React.ReactNode[] = [];
    const tracos = new Camada(rnd, 3);
    const nucleos: React.ReactNode[] = [];
    const membranas: string[] = [];
    for (const c of visiveis) {
      const poli: Pt[] = [];
      for (let j = 0; j <= 4; j++) {
        poli.push(pontoEm(c.s0 + ((c.s1 - c.s0) * j) / 4, 0));
      }
      for (let j = 4; j >= 0; j--) {
        poli.push(pontoEm(c.s0 + ((c.s1 - c.s0) * j) / 4, BASAL));
      }
      corpos.push(
        <path
          key={`cel-${c.i}`}
          d={polilinha(poli, true)}
          fill={escolher(rnd, PAL.celulaFundo)}
        />,
      );
      for (const tau of [-19, -13, -6.5, 0, 6.5, 13, 19]) {
        // Duas pinceladas por faixa, com interrupção no meio, para que o
        // gesto do pincel fique visível ao longo do eixo da célula.
        const t = tau + (rnd() - 0.5) * 2.5;
        const corte = 30 + rnd() * 30;
        const trechos: [number, number][] = [
          [3 + rnd() * 4, corte - 2],
          [corte + 2, BASAL - 4 - rnd() * 5],
        ];
        for (const [d0, d1] of trechos) {
          tracos.add(
            traco3(
              pontoEm(c.sc + t, d0),
              pontoEm(c.sc + t + (rnd() - 0.5) * 3, (d0 + d1) / 2),
              pontoEm(c.sc + t * 0.97, d1),
            ),
            escolher(rnd, PAL.celula),
            4.2 + rnd() * 1.8,
            0.88,
          );
        }
      }
      const pb = pontoEm(c.s0, 1);
      const pt = pontoEm(c.s0, BASAL - 1);
      membranas.push(`M${f1(pb.x)} ${f1(pb.y)}L${f1(pt.x)} ${f1(pt.y)}`);

      const n = normalEm(c.sc);
      const ang = (Math.atan2(n.y, n.x) * 180) / Math.PI;
      if (c.calice) {
        // Teca em forma de cálice: larga no terço apical, afinando para a base.
        const lado: Pt[] = [];
        const outro: Pt[] = [];
        for (let d = 3; d <= 60; d += 3) {
          const u = (d - 3) / 57;
          const hw = Math.max(
            2.5,
            15.5 * Math.sin(Math.PI * Math.pow(u, 0.72)),
          );
          lado.push(pontoEm(c.sc - hw, d));
          outro.unshift(pontoEm(c.sc + hw, d));
        }
        nucleos.push(
          <path
            key={`teca-${c.i}`}
            d={polilinha([...lado, ...outro], true)}
            fill="#dcdcea"
            stroke="#9a92b8"
            strokeWidth={1.3}
          />,
        );
        for (const off of [-7, 0, 7]) {
          nucleos.push(
            <path
              key={`teca-t-${c.i}-${off}`}
              d={traco3(
                pontoEm(c.sc + off * 0.7, 8),
                pontoEm(c.sc + off, 22),
                pontoEm(c.sc + off * 0.3, 44),
              )}
              fill="none"
              stroke={off === 0 ? "#ecebf4" : "#c9c8de"}
              strokeWidth={3.2}
              strokeLinecap="round"
            />,
          );
        }
        const pn = pontoEm(c.sc, 76);
        nucleos.push(
          <ellipse
            key={`nc-${c.i}`}
            cx={f1(pn.x)}
            cy={f1(pn.y)}
            rx={6.5}
            ry={5.5}
            fill="#3a2f7a"
            stroke="#221c52"
            strokeWidth={1.2}
            transform={`rotate(${f1(ang)} ${f1(pn.x)} ${f1(pn.y)})`}
          />,
        );
        continue;
      }
      const pn = pontoEm(c.sc + c.nucleoTau, c.nucleoD);
      const rot = `rotate(${f1(ang)} ${f1(pn.x)} ${f1(pn.y)})`;
      nucleos.push(
        <g key={`nuc-${c.i}`} transform={rot}>
          <ellipse
            cx={f1(pn.x)}
            cy={f1(pn.y)}
            rx={f1(c.nucleoRx)}
            ry={f1(c.nucleoRy)}
            fill="#4a42a0"
            stroke="#262059"
            strokeWidth={1.6}
          />
          {[-0.4, 0.35].map((k, j) => (
            <path
              key={j}
              d={`M${f1(pn.x - c.nucleoRx + 4)} ${f1(pn.y + k * c.nucleoRy)}Q${f1(pn.x)} ${f1(pn.y + k * c.nucleoRy * 1.4)} ${f1(pn.x + c.nucleoRx - 4)} ${f1(pn.y + k * c.nucleoRy)}`}
              fill="none"
              stroke={escolher(rnd, PAL.nucleo)}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          ))}
          <circle
            cx={f1(pn.x + 2)}
            cy={f1(pn.y - 0.5)}
            r={1.6}
            fill="#1e1850"
          />
        </g>,
      );
    }

    const sMin = Math.max(0, visiveis[0].s0 - 60);
    const sMax = Math.min(
      CONTORNO.comprimento,
      visiveis[visiveis.length - 1].s1 + 60,
    );
    const borda = new Camada(rnd, 2);
    for (let s = sMin; s < sMax; s += 2.3) {
      const a = pontoEm(s, -BORDA + rnd() * 1.6);
      const b = pontoEm(s, 0.5);
      borda.add(
        `M${f1(a.x)} ${f1(a.y)}L${f1(b.x)} ${f1(b.y)}`,
        escolher(rnd, PAL.borda),
        1.5,
        0.95,
      );
    }
    const linhaEm = (d: number) => {
      const pts: Pt[] = [];
      for (let s = sMin; s <= sMax; s += 3) {
        pts.push(pontoEm(s, d));
      }
      return polilinha(pts);
    };

    el.push(
      <g key="epitelio">
        {corpos}
        {caminhosDaCamada(tracos, "cel")}
        <path
          d={membranas.join("")}
          stroke="#a24d6c"
          strokeWidth={2.4}
          strokeOpacity={0.9}
          strokeLinecap="round"
        />
        {nucleos}
        <path
          d={linhaEm(BASAL)}
          fill="none"
          stroke="#a98466"
          strokeWidth={2.4}
        />
        <path
          d={linhaEm(-BORDA - 1.5)}
          fill="none"
          stroke="#efd6db"
          strokeWidth={2.6}
          strokeOpacity={0.75}
        />
        {caminhosDaCamada(borda, "borda")}
        <path
          d={linhaEm(3)}
          fill="none"
          stroke="#d98ea0"
          strokeWidth={2}
          strokeOpacity={0.55}
        />
        <path d={linhaEm(0)} fill="none" stroke="#8e3a5b" strokeWidth={1.8} />
      </g>,
    );
  }

  return el;
};

export const CONTORNO_TECIDO = pathContornoTecido;
