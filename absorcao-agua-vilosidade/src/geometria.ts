// Geometria compartilhada entre a prancha pintada e a animação dos pontos de água.
// Unidades em pixels do quadro (1620 x 1080, proporção 3:2).
// Este arquivo usa apenas sintaxe TypeScript apagável para poder ser
// executado diretamente pelo Node no script de verificação.

export type Pt = { x: number; y: number };

export const LARGURA = 1620;
export const ALTURA = 1080;
export const FPS = 24;
export const DURACAO_S = 7;

// Superfície mucosa entre as vilosidades (assoalho intervilositário).
export const PISO = 850;
// Altura da borda em escova, projetada para o lúmen a partir da membrana apical.
export const BORDA = 11;
// Profundidade da membrana basal medida a partir da superfície apical.
export const BASAL = 92;
// Largura de cada enterócito ao longo da superfície.
export const LARG_CEL = 50;
// Núcleo dos enterócitos: centro em profundidade d, semieixos ao longo da
// normal (rx) e ao longo da superfície (ry).
export const NUCLEO = { d: 66, rx: 14, ry: 7.0 };
// Alça capilar da vilosidade vascularizada: linha central a d px da superfície.
export const VASO = { d: 152, raio: 16, parede: 4 };
// Vaso quilífero central.
export const LACTEO = { x: 860, topo: 432, raio: 14 };
// Muscular da mucosa.
export const MUSCULAR = { topo: 1010, base: 1036 };
// Ponto de água.
export const PONTO = { raio: 4.8, contorno: 1.8 };

type Vilo = {
  cx: number;
  hw: number; // semilargura no início da cúpula
  hwb: number; // semilargura na base
  yTopo: number;
  ry: number; // semieixo vertical da cúpula
  rf: number; // raio da concordância com o assoalho
};

export const VILO_A: Vilo = {
  cx: 420,
  hw: 140,
  hwb: 148,
  yTopo: 300,
  ry: 140,
  rf: 30,
};
export const VILO_HEROI: Vilo = {
  cx: 860,
  hw: 212,
  hwb: 220,
  yTopo: 200,
  ry: 200,
  rf: 36,
};

// Cúpula linfoide (placa de Peyer) à esquerda.
// A cúpula é larga e baixa para que seu raio de curvatura (cerca de 160 px)
// supere a espessura do epitélio e as células não se sobreponham.
export const PEYER = { cx: 40, meiaLargura: 210, altura: 55 };
export const FOLICULO = { cx: 60, cy: 1000, rx: 175, ry: 105 };

const PASSO = 1.5;

const domoY = (x: number) => {
  const u = (x - PEYER.cx) / PEYER.meiaLargura;
  if (Math.abs(u) >= 1) {
    return PISO;
  }
  return PISO - PEYER.altura * (0.5 + 0.5 * Math.cos(Math.PI * u));
};

type Bruto = { pts: Pt[]; marcas: Record<string, number> };

const construirBruto = (): Bruto => {
  const pts: Pt[] = [];
  const marcas: Record<string, number> = {};

  const linha = (p: Pt) => {
    const p0 = pts[pts.length - 1];
    const L = Math.hypot(p.x - p0.x, p.y - p0.y);
    const n = Math.max(1, Math.ceil(L / 1));
    for (let i = 1; i <= n; i++) {
      pts.push({
        x: p0.x + ((p.x - p0.x) * i) / n,
        y: p0.y + ((p.y - p0.y) * i) / n,
      });
    }
  };

  const arco = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    a0: number,
    a1: number,
  ) => {
    const L = Math.abs(a1 - a0) * Math.max(rx, ry);
    const n = Math.max(6, Math.ceil(L / 1));
    for (let i = 1; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
    }
  };

  const vilo = (v: Vilo, nome: string) => {
    const yCap = v.yTopo + v.ry;
    linha({ x: v.cx - v.hwb - v.rf, y: PISO });
    arco(v.cx - v.hwb - v.rf, PISO - v.rf, v.rf, v.rf, Math.PI / 2, 0);
    marcas[`${nome}.flancoEsqIni`] = pts.length - 1;
    linha({ x: v.cx - v.hw, y: yCap });
    marcas[`${nome}.capIni`] = pts.length - 1;
    arco(v.cx, yCap, v.hw, v.ry, Math.PI, 2 * Math.PI);
    marcas[`${nome}.capFim`] = pts.length - 1;
    linha({ x: v.cx + v.hwb, y: PISO - v.rf });
    marcas[`${nome}.flancoDirFim`] = pts.length - 1;
    arco(v.cx + v.hwb + v.rf, PISO - v.rf, v.rf, v.rf, Math.PI, Math.PI / 2);
  };

  pts.push({ x: -40, y: domoY(-40) });
  for (let x = -39; x <= VILO_A.cx - VILO_A.hwb - VILO_A.rf; x += 1) {
    pts.push({ x, y: domoY(x) });
  }
  vilo(VILO_A, "viloA");
  vilo(VILO_HEROI, "heroi");
  linha({ x: LARGURA + 40, y: PISO });
  return { pts, marcas };
};

export type Contorno = {
  pts: Pt[];
  normais: Pt[];
  comprimento: number;
  marcas: Record<string, number>;
};

const construirContorno = (): Contorno => {
  const bruto = construirBruto();
  const acum: number[] = [0];
  for (let i = 1; i < bruto.pts.length; i++) {
    const a = bruto.pts[i - 1];
    const b = bruto.pts[i];
    acum.push(acum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = acum[acum.length - 1];
  const pts: Pt[] = [];
  let j = 0;
  for (let s = 0; s <= total; s += PASSO) {
    while (j < acum.length - 2 && acum[j + 1] < s) {
      j++;
    }
    const f = (s - acum[j]) / Math.max(1e-9, acum[j + 1] - acum[j]);
    const a = bruto.pts[j];
    const b = bruto.pts[j + 1];
    pts.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
  }
  const normais: Pt[] = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 2)];
    const b = pts[Math.min(pts.length - 1, i + 2)];
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const L = Math.hypot(tx, ty) || 1;
    // Percorrendo da esquerda para a direita, o tecido fica à direita do
    // sentido de avanço: normal interna = rotação de +90 graus.
    return { x: -ty / L, y: tx / L };
  });
  const marcas: Record<string, number> = {};
  for (const [k, idx] of Object.entries(bruto.marcas)) {
    marcas[k] = acum[idx];
  }
  return { pts, normais, comprimento: (pts.length - 1) * PASSO, marcas };
};

export const CONTORNO = construirContorno();

// Ponto a uma distância d (positiva para dentro do tecido) da superfície,
// na posição de comprimento de arco s.
export const pontoEm = (s: number, d: number): Pt => {
  const { pts, normais } = CONTORNO;
  const u = Math.min(Math.max(s / PASSO, 0), pts.length - 1.000001);
  const i = Math.floor(u);
  const f = u - i;
  const a = pts[i];
  const b = pts[i + 1];
  const na = normais[i];
  const nb = normais[i + 1];
  let nx = na.x + (nb.x - na.x) * f;
  let ny = na.y + (nb.y - na.y) * f;
  const L = Math.hypot(nx, ny) || 1;
  nx /= L;
  ny /= L;
  return {
    x: a.x + (b.x - a.x) * f + nx * d,
    y: a.y + (b.y - a.y) * f + ny * d,
  };
};

export const normalEm = (s: number): Pt => {
  const p0 = pontoEm(s, 0);
  const p1 = pontoEm(s, 1);
  return { x: p1.x - p0.x, y: p1.y - p0.y };
};

// Altura da superfície em cada coluna x (o contorno é monótono em x).
export const superficieY = (x: number): number => {
  const { pts } = CONTORNO;
  if (x <= pts[0].x) {
    return pts[0].y;
  }
  if (x >= pts[pts.length - 1].x) {
    return pts[pts.length - 1].y;
  }
  let lo = 0;
  let hi = pts.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (pts[m].x <= x) {
      lo = m;
    } else {
      hi = m;
    }
  }
  // Em trechos verticais vários pontos compartilham o mesmo x; usa o mais alto.
  let k = lo;
  while (k > 0 && pts[k - 1].x >= x - 0.5) {
    k--;
  }
  let yMin = Infinity;
  for (let i = k; i <= hi && pts[i].x <= x + 0.5; i++) {
    yMin = Math.min(yMin, pts[i].y);
  }
  if (yMin === Infinity) {
    const a = pts[lo];
    const b = pts[hi];
    const f = (x - a.x) / Math.max(1e-9, b.x - a.x);
    return a.y + (b.y - a.y) * f;
  }
  return yMin;
};

export const dentroDoTecido = (x: number, y: number) => y > superficieY(x);

// Busca o comprimento de arco no flanco direito da vilosidade principal em
// que a superfície passa pela altura y.
export const sNoFlancoDireito = (y: number): number => {
  const ini = CONTORNO.marcas["heroi.capFim"];
  const fim = CONTORNO.marcas["heroi.flancoDirFim"];
  let lo = ini;
  let hi = fim;
  for (let k = 0; k < 40; k++) {
    const m = (lo + hi) / 2;
    if (pontoEm(m, 0).y < y) {
      lo = m;
    } else {
      hi = m;
    }
  }
  return (lo + hi) / 2;
};

export const sNoFlancoEsquerdo = (y: number): number => {
  const ini = CONTORNO.marcas["heroi.flancoEsqIni"];
  const fim = CONTORNO.marcas["heroi.capIni"];
  let lo = ini;
  let hi = fim;
  for (let k = 0; k < 40; k++) {
    const m = (lo + hi) / 2;
    if (pontoEm(m, 0).y > y) {
      lo = m;
    } else {
      hi = m;
    }
  }
  return (lo + hi) / 2;
};

// ---------------------------------------------------------------------------
// Enterócitos

export type Celula = {
  i: number;
  s0: number;
  s1: number;
  sc: number;
  calice: boolean;
  // Núcleo em coordenadas locais: deslocamento tangencial e profundidade.
  nucleoTau: number;
  nucleoD: number;
  nucleoRx: number;
  nucleoRy: number;
};

const ALTURA_MEIA = (VILO_HEROI.yTopo + PISO) / 2;

const escolherCelulasAlvo = (n: number): number[] => {
  const ini = CONTORNO.marcas["heroi.capFim"];
  const fim = CONTORNO.marcas["heroi.flancoDirFim"];
  let melhor = -1;
  let dist = Infinity;
  for (let i = 0; i < n; i++) {
    const sc = (i + 0.5) * LARG_CEL;
    if (sc < ini || sc > fim) {
      continue;
    }
    const dy = Math.abs(pontoEm(sc, 0).y - ALTURA_MEIA);
    if (dy < dist) {
      dist = dy;
      melhor = i;
    }
  }
  return [melhor - 1, melhor, melhor + 1];
};

// Gerador pseudoaleatório determinístico (mulberry32).
export const criarAleatorio = (semente: number) => {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const construirCelulas = () => {
  const n = Math.floor(CONTORNO.comprimento / LARG_CEL);
  const alvo = escolherCelulasAlvo(n);
  const protegidas = new Set([alvo[0] - 1, ...alvo, alvo[2] + 1]);
  const rnd = criarAleatorio(4242);
  const celulas: Celula[] = [];
  for (let i = 0; i < n; i++) {
    const s0 = i * LARG_CEL;
    const s1 = s0 + LARG_CEL;
    const sc = (s0 + s1) / 2;
    const r1 = rnd();
    const r2 = rnd();
    const r3 = rnd();
    const r4 = rnd();
    const calice = !protegidas.has(i) && (i * 7 + 3) % 9 === 0;
    if (protegidas.has(i)) {
      celulas.push({
        i,
        s0,
        s1,
        sc,
        calice: false,
        nucleoTau: 0,
        nucleoD: NUCLEO.d,
        nucleoRx: NUCLEO.rx,
        nucleoRy: NUCLEO.ry,
      });
      continue;
    }
    // Largura local na profundidade do núcleo (encolhe sob a cúpula).
    const a = pontoEm(s0, NUCLEO.d);
    const b = pontoEm(s1, NUCLEO.d);
    const largLocal = Math.hypot(b.x - a.x, b.y - a.y);
    const ry = Math.min(NUCLEO.ry * (0.9 + 0.2 * r1), largLocal * 0.28);
    celulas.push({
      i,
      s0,
      s1,
      sc,
      calice,
      nucleoTau: (r2 - 0.5) * 4,
      nucleoD: NUCLEO.d + (r3 - 0.5) * 8,
      nucleoRx: NUCLEO.rx * (0.9 + 0.2 * r4),
      nucleoRy: ry,
    });
  }
  return { celulas, alvo };
};

const CEL = construirCelulas();
export const CELULAS: Celula[] = CEL.celulas;
export const CELULAS_ALVO: number[] = CEL.alvo;

// ---------------------------------------------------------------------------
// Trajetórias dos seis pontos de água.

export type Marco = { t: number; s: number; d: number };

// Pequenas variações individuais (posição inicial e ritmo de chegada).
const VARIACAO = [
  { d0: -72, tau0: -6, v: -0.08 },
  { d0: -96, tau0: 5, v: 0.07 },
  { d0: -84, tau0: -3, v: 0.0 },
  { d0: -66, tau0: 7, v: -0.11 },
  { d0: -102, tau0: -5, v: 0.1 },
  { d0: -78, tau0: 3, v: 0.04 },
];

export const marcosDoPonto = (indice: number): Marco[] => {
  const cel = CELULAS[CELULAS_ALVO[Math.floor(indice / 2)]];
  const sg = indice % 2 === 0 ? -1 : 1; // -1 contorna o núcleo pelo lado superior
  const { d0, tau0, v } = VARIACAO[indice];
  const sc = cel.sc + cel.nucleoTau;
  const m = (t: number, tau: number, d: number): Marco => ({
    t,
    s: sc + tau,
    d,
  });
  return [
    // 0 a 1,5 s: no lúmen, aproximando-se da borda em escova
    m(0, sg * 12 + tau0 - 20, d0),
    m(0.75 + v * 0.6, sg * 12 + tau0 * 0.5 - 9, (d0 - BORDA) / 2 - 6),
    m(1.5 + v, sg * 11.5, -BORDA - 1),
    // 1,5 a 3,5 s: borda em escova, citoplasma apical, contorno do núcleo,
    // saída pela face basolateral
    m(1.88 + v * 0.5, sg * 11, 3),
    m(2.4, sg * 12.5, 25),
    m(2.85, sg * 15.2, 47),
    m(3.12, sg * 15.8, NUCLEO.d),
    m(3.38, sg * 15.5, 85),
    m(3.62, sg * 14.5, BASAL + 9),
    // 3,5 a 5 s: interstício da lâmina própria até a parede capilar
    m(4.3, sg * 13.5 + 7, 117),
    m(5.0, sg * 12.5 + 17, VASO.d - VASO.raio - PONTO.raio - 1.7),
    // 5 a 7 s: travessia da parede, mudança de direção e descida no ramo azul
    m(5.38, sg * 12 + 27, VASO.d - 7),
    m(5.9, sg * 12 + 54, VASO.d + sg * 3.5),
    m(6.5, sg * 12 + 108, VASO.d + sg * 4),
    m(7.0, sg * 12 + 158, VASO.d + sg * 4),
    m(7.5, sg * 12 + 210, VASO.d + sg * 4),
  ];
};

// Spline de Hermite com tangentes de Catmull-Rom não uniformes: posição e
// velocidade contínuas, sem paradas.
const hermite = (marcos: Marco[], t: number): { s: number; d: number } => {
  const n = marcos.length;
  if (t <= marcos[0].t) {
    return { s: marcos[0].s, d: marcos[0].d };
  }
  let i = 0;
  while (i < n - 2 && marcos[i + 1].t < t) {
    i++;
  }
  const tang = (k: number, campo: "s" | "d") => {
    const a = marcos[Math.max(0, k - 1)];
    const b = marcos[Math.min(n - 1, k + 1)];
    return (b[campo] - a[campo]) / (b.t - a.t);
  };
  const p0 = marcos[i];
  const p1 = marcos[i + 1];
  const h = p1.t - p0.t;
  const u = Math.min(1, Math.max(0, (t - p0.t) / h));
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1;
  const h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2;
  const h11 = u ** 3 - u ** 2;
  const f = (campo: "s" | "d") =>
    h00 * p0[campo] +
    h10 * h * tang(i, campo) +
    h01 * p1[campo] +
    h11 * h * tang(i + 1, campo);
  return { s: f("s"), d: f("d") };
};

// Leve oscilação individual (agitação térmica estilizada), em pixels.
const oscilacao = (indice: number, t: number) => {
  const f = 1.1 + indice * 0.17;
  const fase = indice * 1.9;
  return {
    tau:
      0.7 * Math.sin(2 * Math.PI * f * t + fase) +
      0.3 * Math.sin(2 * Math.PI * 2.3 * f * t + fase * 0.7),
    d: 0.6 * Math.cos(2 * Math.PI * 0.9 * f * t + fase * 1.3),
  };
};

export const posicaoLocal = (indice: number, t: number) => {
  const marcos = marcosDoPonto(indice);
  const base = hermite(marcos, t);
  const o = oscilacao(indice, t);
  return { s: base.s + o.tau, d: base.d + o.d };
};

export const posicaoPonto = (indice: number, t: number): Pt => {
  const { s, d } = posicaoLocal(indice, t);
  return pontoEm(s, d);
};
