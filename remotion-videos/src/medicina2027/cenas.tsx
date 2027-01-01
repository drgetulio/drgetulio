import { type ReactNode, useId } from "react";
import { staticFile } from "remotion";
import { sans } from "../vinheta/tema";
import { Anel, circulo, entre, type EstadoAnel, ZERO, zero } from "./Anel";
import { T } from "./roteiro";
import type { MedicinaProps } from "./schema";
import { Linha } from "./Texto";
import {
  acaso,
  ALTURA,
  C,
  CX,
  CY,
  entra,
  entreletra,
  fase,
  largura,
  LARGURA,
  mix,
  sai,
  salto,
  vai,
} from "./util";

type Cena = { readonly t: number; readonly p: MedicinaProps };

export const Piso: React.FC<{ readonly cor: string }> = ({ cor }) => (
  <rect width={LARGURA} height={ALTURA} fill={cor} />
);

const Glifo: React.FC<{
  readonly c: string;
  readonly x: number;
  readonly y: number;
  readonly corpo: number;
  readonly cor: string;
  readonly giro?: number;
  readonly op?: number;
}> = ({ c, x, y, corpo, cor, giro = 0, op = 1 }) => (
  <text
    x={x}
    y={y}
    fontFamily={sans}
    fontWeight={600}
    fontSize={corpo}
    fill={cor}
    opacity={op}
    transform={
      giro
        ? `rotate(${giro} ${x + corpo * 0.3} ${y - corpo * 0.36})`
        : undefined
    }
  >
    {c}
  </text>
);

// ---------------------------------------------------------------- 1. A dose
const DOSE = { corpo: 500, base: 1110 };
const avanco = (c: string) => largura(c, DOSE.corpo);

const digitosDose = (dose: string, fecha: number) => {
  const certos = dose.slice(0, -1).split("");
  const w = certos.map(avanco);
  const soma = w.reduce((a, b) => a + b, 0);
  const x0 = CX - (soma + ZERO.avanco * DOSE.corpo * (1 - fecha)) / 2;
  return {
    certos: certos.map((c, i) => ({
      c,
      x: x0 + w.slice(0, i).reduce((a, b) => a + b, 0),
    })),
    sobra: x0 + soma,
  };
};

const ANEL_BAIXO = circulo(CX, 1560, 120, 32, C.limao);

export const anelDose = (t: number, p: MedicinaProps): EstadoAnel => {
  const preso = zero(
    digitosDose(p.doseErrada, 0).sobra,
    DOSE.base,
    DOSE.corpo,
    t >= T.salta - 0.02 ? C.limao : C.branco,
  );
  const treme = fase(t, T.salta - 0.45, T.salta) * (t < T.salta ? 1 : 0);
  const a = {
    ...preso,
    x: preso.x + Math.sin(t * 74) * 9 * treme,
    y: preso.y + Math.cos(t * 91) * 7 * treme,
  };
  // Salta para fora do número, em arco, e pousa embaixo.
  const q = fase(t, T.salta, T.salta + 0.5, vai);
  const s = entre(a, ANEL_BAIXO, q);
  const arco = Math.sin(q * Math.PI);
  return {
    ...s,
    x: s.x + arco * 150,
    y: s.y - arco * 60,
    cor: t >= T.salta - 0.02 ? C.limao : C.branco,
  };
};

export const Dose: React.FC<Cena> = ({ t, p }) => {
  const fecha = fase(t, T.salta + 0.06, T.salta + 0.46, salto);
  const d = digitosDose(p.doseErrada, fecha);
  const contagem = T.salta - Math.floor(t);
  return (
    <>
      <Piso cor={C.noite} />
      <Linha y={330} corpo={74} cor={C.suave} peso={500} t={t} ate={T.salta}>
        {p.ganchoTopo}
      </Linha>
      <Linha y={330} corpo={92} cor={C.branco} t={t} em={T.salta + 0.15}>
        {p.revelacao1}
      </Linha>
      <Linha y={450} corpo={92} cor={C.limao} t={t} em={T.salta + 1}>
        {p.revelacao2}
      </Linha>
      <Linha y={680} corpo={104} cor={C.branco} peso={500}>
        {p.farmaco}
      </Linha>
      {d.certos.map((g, i) => (
        <Glifo
          key={i}
          c={g.c}
          x={g.x}
          y={DOSE.base}
          corpo={DOSE.corpo}
          cor={C.branco}
        />
      ))}
      <Linha y={1290} corpo={150} cor={C.branco} peso={500}>
        {p.unidade}
      </Linha>
      {t < T.salta ? (
        <>
          <Linha y={1530} corpo={104} cor={C.limao}>
            {`${p.desafio} ${contagem}`}
          </Linha>
          <rect
            x={CX - 300}
            y={1580}
            width={600 * (1 - t / T.salta)}
            height={10}
            rx={5}
            fill={C.limao}
          />
        </>
      ) : null}
      <Linha y={1760} corpo={36} cor={C.suave} peso={500}>
        {p.avisoExemplo}
      </Linha>
    </>
  );
};

// Atravessa o anel: a cena de fora cresce em torno dele e a de dentro chega.
const FATOR = 14;
export const Mergulho: React.FC<{
  readonly t: number;
  readonly em: number;
  readonly dur: number;
  readonly anel: EstadoAnel;
  readonly fora: ReactNode;
  readonly dentro: ReactNode;
}> = ({ t, em, dur, anel, fora, dentro }) => {
  const miolo = useId();
  const u = fase(t, em, em + dur);
  const k = Math.pow(FATOR, Math.pow(u, 1.7));
  const c = fase(t, em, em + dur * 0.8, vai);
  const x = mix(anel.x, CX, c);
  const y = mix(anel.y, CY, c);
  const s: EstadoAnel = {
    ...anel,
    x,
    y,
    rx: anel.rx * k,
    ry: anel.ry * k,
    ex: anel.ex * k,
    ey: anel.ey * k,
  };
  return (
    <>
      <g
        transform={`translate(${x} ${y}) scale(${k}) translate(${-anel.x} ${-anel.y})`}
      >
        {fora}
      </g>
      <clipPath id={miolo}>
        <ellipse cx={x} cy={y} rx={s.rx - s.ex / 2} ry={s.ry - s.ey / 2} />
      </clipPath>
      <g clipPath={`url(#${miolo})`}>
        <g
          transform={`translate(${x} ${y}) scale(${k / FATOR}) translate(${-CX} ${-CY})`}
        >
          <rect
            x={-LARGURA * 4}
            y={-ALTURA * 4}
            width={LARGURA * 9}
            height={ALTURA * 9}
            fill={C.roxo}
          />
          {dentro}
        </g>
      </g>
      <Anel s={s} />
    </>
  );
};

// ----------------------------------------------------------------- 2. O ano
const ANO = { corpo: 420, base: 1100 };
const posAno = (ano: string) => {
  const w = ano.split("").map((c) => largura(c, ANO.corpo));
  const x0 = CX - w.reduce((a, b) => a + b, 0) / 2;
  return w.map((_, i) => x0 + w.slice(0, i).reduce((a, b) => a + b, 0));
};

const ONDA_Y = 900;
const ONDA_X = 110;
const ONDA_L = 860;

export const anelAno = (p: MedicinaProps) =>
  zero(posAno(p.ano)[1], ANO.base, ANO.corpo, C.limao);

export const Ano: React.FC<Cena> = ({ t, p }) => {
  const xs = posAno(p.ano);
  const foge = fase(t, T.desenrola, T.desenrola + 0.4, entra);
  return (
    <>
      <Piso cor={C.roxo} />
      <Linha
        y={640}
        corpo={130}
        cor={C.branco}
        peso={500}
        ate={T.desenrola}
        t={t}
      >
        {p.anoAntes}
      </Linha>
      {p.ano
        .split("")
        .map((c, i) =>
          i === 1 ? null : (
            <Glifo
              key={i}
              c={c}
              x={xs[i] + foge * (i === 0 ? -900 : i * 420)}
              y={ANO.base + foge * (i - 1.5) * 380}
              corpo={ANO.corpo}
              cor={C.branco}
              giro={foge * (i - 1.4) * 70}
            />
          ),
        )}
      <Linha
        y={1330}
        corpo={130}
        cor={C.branco}
        peso={500}
        t={t}
        em={T.ano + 0.3}
        ate={T.desenrola}
      >
        {p.anoDepois}
      </Linha>
    </>
  );
};

// O anel abre e vira uma linha: arco cuja curvatura diminui até zero.
export const Desenrola: React.FC<{
  readonly t: number;
  readonly de: EstadoAnel;
  readonly em: number;
  readonly dur: number;
}> = ({ t, de, em, dur }) => {
  const u = fase(t, em, em + dur, vai);
  const angulo = 2 * Math.PI * (1 - u);
  const comp = mix(2 * Math.PI * ((de.rx + de.ry) / 2 - de.ex / 2), ONDA_L, u);
  const y = mix(de.y, ONDA_Y, u);
  const x = mix(de.x, CX, u);
  const n = 90;
  const r = angulo > 0.001 ? comp / angulo : 1e6;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n - 0.5;
    const a = s * angulo;
    const px = angulo > 0.001 ? r * Math.sin(a) : s * comp;
    const py = angulo > 0.001 ? r * (1 - Math.cos(a)) : 0;
    const centro = angulo > 0.001 ? (r * (1 - Math.cos(angulo / 2))) / 2 : 0;
    return `${x + px} ${y - py + centro}`;
  });
  return (
    <path
      d={`M${pts.join("L")}`}
      fill="none"
      stroke={C.limao}
      strokeWidth={mix((de.ex + de.ey) / 2, 12, u)}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

// ----------------------------------------------------------- 3. A consulta
const NOTA = { corpo: 62, x: 110, y: 690, l: 860, linha: 92 };
const palavrasNota = (texto: string) => {
  const esp =
    largura("a a", NOTA.corpo, 500) - 2 * largura("a", NOTA.corpo, 500);
  const saida: { c: string; x: number; y: number; w: number }[] = [];
  let x = 0;
  let linha = 0;
  for (const c of texto.split(" ")) {
    const w = largura(c, NOTA.corpo, 500);
    if (x > 0 && x + w > NOTA.l) {
      x = 0;
      linha++;
    }
    saida.push({ c, x: NOTA.x + x, y: NOTA.y + linha * NOTA.linha, w });
    x += w + esp;
  }
  return saida;
};

const fimDaNota = (p: MedicinaProps) => {
  const u = palavrasNota(p.prontuario);
  const z = u[u.length - 1];
  return { x: z.x + z.w + 26, y: z.y - 20 };
};

const Consulta: React.FC<Cena> = ({ t, p }) => {
  const nota = palavrasNota(p.prontuario);
  const n = nota.length * 2;
  const some = fase(t, T.lente, T.lente + 0.45, entra);
  const fim = fimDaNota(p);
  return (
    <>
      <Linha
        y={380}
        corpo={120}
        cor={C.branco}
        t={t}
        em={T.escuta}
        ate={T.escreve}
      >
        {p.consulta1}
      </Linha>
      <Linha
        y={380}
        corpo={104}
        cor={C.branco}
        t={t}
        em={T.escreve + 0.1}
        ate={T.lente}
      >
        {p.consulta2}
      </Linha>
      {Array.from({ length: n }, (_, i) => {
        const g = nota[i >> 1];
        const voz =
          Math.abs(Math.sin(i * 0.9 + t * 9)) *
          Math.abs(Math.sin(i * 0.23 - t * 5.3)) *
          (0.45 + 0.55 * acaso(i));
        const amp =
          fase(t, T.escuta, T.escuta + 0.25) *
          Math.sin(((i + 0.5) / n) * Math.PI);
        const atraso = T.escreve + (i / n) * 0.55;
        const q = fase(t, atraso, atraso + 0.45, vai);
        const larg = ONDA_L / n;
        const h0 = 12 + 520 * voz * amp;
        const w = mix(larg - 7, i % 2 ? 0 : g.w, q);
        const h = mix(h0, 40, q);
        const x = mix(ONDA_X + i * larg + 3, i % 2 ? g.x + g.w : g.x, q);
        const y = mix(ONDA_Y, g.y - 21, q);
        const vira = fase(t, atraso + 0.45, atraso + 0.6);
        return vira < 1 && w > 0.5 ? (
          <rect
            key={i}
            x={x}
            y={y - h / 2}
            width={w}
            height={h}
            rx={Math.min(w, h) / 2}
            fill={C.limao}
            opacity={1 - vira}
          />
        ) : null;
      })}
      {nota.map((g, i) => {
        const ini = T.escreve + ((i * 2) / n) * 0.55 + 0.45;
        const a = acaso(i) * 6.28;
        return (
          <text
            key={i}
            x={g.x + Math.cos(a) * 1300 * some}
            y={g.y + Math.sin(a) * 1300 * some}
            fontFamily={sans}
            fontWeight={500}
            fontSize={NOTA.corpo}
            letterSpacing={entreletra(NOTA.corpo)}
            fill={C.branco}
            opacity={fase(t, ini, ini + 0.15) * (1 - some)}
          >
            {g.c}
          </text>
        );
      })}
      {t >= T.dado && t < T.lente ? (
        <rect
          x={fim.x - 5}
          y={fim.y - 34}
          width={10}
          height={68}
          fill={C.limao}
          opacity={Math.floor(t * 4) % 2 ? 0.25 : 1}
        />
      ) : null}
      <Linha y={1440} corpo={100} cor={C.limao} t={t} em={T.dado} ate={T.lente}>
        {p.consultaDado}
      </Linha>
      <Linha
        y={1520}
        corpo={38}
        cor={C.suave}
        peso={500}
        t={t}
        em={T.dado + 0.1}
        ate={T.lente}
      >
        {p.consultaFonte}
      </Linha>
    </>
  );
};

// -------------------------------------------------------------- 4. O exame
const LESAO = { x: 470, y: 1030 };
const PASSO = 27;
const pontos = (() => {
  const s: { x: number; y: number; r: number; alvo: boolean }[] = [];
  for (let j = 0; j < 44; j++) {
    for (let i = -1; i < 30; i++) {
      const x = i * PASSO + (j % 2 ? PASSO / 2 : 0);
      const y = 500 + j * PASSO * 0.87;
      const d = Math.hypot(x / 800, (y - 930) / (y < 930 ? 430 : 410));
      if (d > 1) {
        continue;
      }
      // Tecido fibroglandular: textura suave com maior densidade no centro.
      const tec =
        0.5 +
        0.25 * Math.sin(x * 0.019 + y * 0.011) +
        0.25 * Math.sin(x * 0.031 - y * 0.023 + 1.4);
      const r = 2.6 + 8 * tec * (1 - d * d * 0.75) + acaso(i * 53 + j) * 1.6;
      s.push({
        x,
        y,
        r,
        alvo: Math.hypot(x - LESAO.x, y - LESAO.y) < 44,
      });
    }
  }
  return s;
})();

const TRILHA = [
  { t: T.lente + 0.6, x: 680, y: 800 },
  { t: T.lente + 1.2, x: 260, y: 760 },
  { t: T.lente + 1.85, x: 300, y: 1180 },
  { t: T.trava - 0.05, x: LESAO.x, y: LESAO.y },
];

export const anelExame = (t: number, p: MedicinaProps): EstadoAnel => {
  const fim = fimDaNota(p);
  const nasce = fase(t, T.lente, T.lente + 0.6, vai);
  let x = mix(fim.x, TRILHA[0].x, nasce);
  let y = mix(fim.y, TRILHA[0].y, nasce);
  for (let i = 0; i < TRILHA.length - 1; i++) {
    if (t >= TRILHA[i].t) {
      const q = fase(t, TRILHA[i].t, TRILHA[i + 1].t, vai);
      x = mix(TRILHA[i].x, TRILHA[i + 1].x, q);
      y = mix(TRILHA[i].y, TRILHA[i + 1].y, q);
    }
  }
  const trava = fase(t, T.trava - 0.2, T.trava + 0.15, salto);
  return circulo(
    x,
    y,
    mix(12, mix(165, 110, trava), nasce),
    mix(12, mix(18, 26, trava), nasce),
    C.limao,
  );
};

const Exame: React.FC<Cena> = ({ t, p }) => {
  const placar = useId();
  const a = anelExame(t, p);
  const achou = fase(t, T.trava, T.trava + 0.25, sai);
  const rola = fase(t, T.trava, T.trava + 0.4, vai);
  const corpo = 230;
  return (
    <>
      {pontos.map((d, i) => {
        const dist = Math.hypot(d.x - a.x, d.y - a.y);
        const surge = fase(
          t,
          T.lente + 0.25 + Math.hypot(d.x - 680, d.y - 800) / 1600,
          T.lente + 0.6 + Math.hypot(d.x - 680, d.y - 800) / 1600,
          salto,
        );
        const lupa = dist < a.rx ? 1 + 0.55 * (1 - dist / a.rx) : 1;
        const alvo = d.alvo ? achou : 0;
        return surge > 0 ? (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={d.r * surge * lupa * (1 - 0.35 * achou * (1 - alvo)) + alvo * 3}
            fill={alvo > 0.5 ? C.limao : dist < a.rx ? C.branco : C.lilas}
            opacity={mix(dist < a.rx ? 1 : 0.62, d.alvo ? 1 : 0.3, achou)}
          />
        ) : null;
      })}
      <Linha y={340} corpo={104} cor={C.branco} t={t} em={T.lente + 0.45}>
        {p.exame}
      </Linha>
      <clipPath id={placar}>
        <rect x={0} y={1375} width={LARGURA} height={215} />
      </clipPath>
      <g
        clipPath={`url(#${placar})`}
        opacity={fase(t, T.lente + 1, T.lente + 1.2)}
      >
        <Glifo
          c={p.exameSem}
          x={CX - largura(p.exameSem, corpo) / 2}
          y={1570 - rola * 230}
          corpo={corpo}
          cor={C.branco}
        />
        <Glifo
          c={p.exameCom}
          x={CX - largura(p.exameCom, corpo) / 2}
          y={1570 + (1 - rola) * 230}
          corpo={corpo}
          cor={C.limao}
        />
      </g>
      <Linha
        y={1645}
        corpo={50}
        cor={C.branco}
        peso={500}
        t={t}
        em={T.lente + 1}
        ate={T.trava}
      >
        {p.exameLegendaSem}
      </Linha>
      <Linha
        y={1645}
        corpo={50}
        cor={C.branco}
        peso={500}
        t={t}
        em={T.trava + 0.05}
      >
        {p.exameLegendaCom}
      </Linha>
      <Linha
        y={1725}
        corpo={38}
        cor={C.suave}
        peso={500}
        t={t}
        em={T.lente + 1}
      >
        {p.exameFonte}
      </Linha>
    </>
  );
};

export const Clinica: React.FC<Cena> = ({ t, p }) => {
  // O piso escuro abre a partir da linha deixada pelo anel.
  const abre = fase(t, T.desenrola + 0.2, T.desenrola + 0.6, entra);
  return (
    <>
      <rect
        y={ONDA_Y * (1 - abre)}
        width={LARGURA}
        height={ALTURA * abre}
        fill={C.noite}
      />
      {t >= T.escuta && t < T.lente + 0.45 ? <Consulta t={t} p={p} /> : null}
      {t >= T.lente + 0.2 ? <Exame t={t} p={p} /> : null}
    </>
  );
};

// --------------------------------------------------------------- 5. Os usos
const USO = { x: CX, y: 1040, r: 170 };
export const ANEL_USO = circulo(USO.x, USO.y, USO.r, 40, C.noite);
const PISOS = [C.limao, C.lilas, C.branco, C.magenta];
const TINTAS = [C.noite, C.noite, C.noite, C.branco];

const Papel: React.FC<{ readonly i: number; readonly t: number }> = ({
  i,
  t,
}) => {
  const q = fase(t, 0.08, 0.42, sai);
  const cor = TINTAS[i];
  const barra = (x: number, y: number, w: number, k: number, op = 1) => (
    <rect
      key={k}
      x={x}
      y={y}
      width={w}
      height={22}
      rx={11}
      fill={cor}
      opacity={op}
    />
  );
  if (i === 0) {
    // Lupa sobre as linhas de um artigo.
    return (
      <>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) =>
          barra(
            170,
            740 + k * 85,
            740 * (k % 3 === 2 ? 0.6 : 1) * q,
            k,
            k === 3 || k === 4 ? 0.9 : 0.25,
          ),
        )}
        <circle cx={USO.x} cy={USO.y} r={USO.r - 30} fill={PISOS[0]} />
        {[0, 1].map((k) => barra(USO.x - 90, USO.y - 42 + k * 62, 180, 20 + k))}
        <line
          x1={USO.x + 118}
          y1={USO.y + 118}
          x2={USO.x + 118 + 190 * q}
          y2={USO.y + 118 + 190 * q}
          stroke={cor}
          strokeWidth={52}
          strokeLinecap="round"
        />
      </>
    );
  }
  if (i === 1) {
    // Gráfico de rosca em um slide.
    return (
      <>
        <rect
          x={110}
          y={760}
          width={860}
          height={560 * q}
          rx={28}
          fill="none"
          stroke={cor}
          strokeWidth={26}
        />
        <line
          x1={CX}
          y1={1320}
          x2={CX}
          y2={1320 + 130 * q}
          stroke={cor}
          strokeWidth={26}
          strokeLinecap="round"
        />
        {[0, 1, 2].map((k) => barra(800, 970 + k * 62, 110 * q, k))}
        {[0, 1, 2].map((k) => barra(175, 970 + k * 62, 110 * q, 10 + k))}
        <path
          d={`M${USO.x} ${USO.y}V${USO.y - 168}A168 168 0 0 1 ${USO.x + 168 * Math.sin(2.1 * q)} ${USO.y - 168 * Math.cos(2.1 * q)}Z`}
          fill={cor}
        />
      </>
    );
  }
  if (i === 2) {
    // Balão de conversa com o paciente.
    return (
      <>
        <path
          d={`M${USO.x - 130} ${USO.y + 90}L${USO.x - 230 * q} ${USO.y + 260 * q}L${USO.x - 20} ${USO.y + 165}Z`}
          fill={cor}
        />
        {[0, 1, 2].map((k) => (
          <circle
            key={k}
            cx={USO.x - 62 + k * 62}
            cy={USO.y - 14 * Math.sin(Math.max(0, t * 11 - k))}
            r={19}
            fill={cor}
          />
        ))}
        <path
          d={`M${CX + 150} ${1290}h${190 * q}a60 60 0 0 1 60 60v40a60 60 0 0 1 -60 60h-${300 * q}a60 60 0 0 1 -60 -60v-40a60 60 0 0 1 60 -60z`}
          fill={C.lilas}
          opacity={q}
        />
      </>
    );
  }
  // Agente: um centro que distribui tarefas.
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const ang = (k * Math.PI) / 3 + 0.52 + t * 0.35;
        const r = 170 + 230 * fase(t, 0.05 + k * 0.03, 0.38 + k * 0.03, sai);
        const x = USO.x + Math.cos(ang) * r;
        const y = USO.y + Math.sin(ang) * r;
        return (
          <g key={k}>
            <line
              x1={USO.x + Math.cos(ang) * 165}
              y1={USO.y + Math.sin(ang) * 165}
              x2={x}
              y2={y}
              stroke={cor}
              strokeWidth={16}
            />
            <circle cx={x} cy={y} r={48} fill={k % 2 ? C.limao : cor} />
          </g>
        );
      })}
    </>
  );
};

const Cartao: React.FC<Cena & { readonly i: number }> = ({ t, p, i }) => {
  const ini = T.usos + i * T.passoUso;
  return (
    <>
      <Piso cor={PISOS[i]} />
      <Papel i={i} t={t - ini} />
      <Linha y={460} corpo={132} cor={TINTAS[i]} t={t} em={ini - 0.05}>
        {p.usos[i]}
      </Linha>
      <Anel s={{ ...ANEL_USO, cor: i === 3 ? C.limao : TINTAS[i] }} />
    </>
  );
};

export const Usos: React.FC<Cena> = ({ t, p }) => {
  const i = Math.min(
    3,
    Math.max(0, Math.floor((t - T.usos) / T.passoUso + 0.001)),
  );
  const iris = useId();
  const local = t - T.usos - i * T.passoUso;
  const abre = i === 0 ? 1 : fase(local, 0, 0.26, entra);
  const fecha = fase(t, T.recolhe, T.recolhe + 0.45, vai);
  const raio = 1500 * (1 - fecha);
  return (
    <>
      {fecha > 0 ? <Piso cor={C.noite} /> : null}
      {abre < 1 ? <Cartao t={t} p={p} i={i - 1} /> : null}
      <clipPath id={iris}>
        <circle
          cx={USO.x}
          cy={USO.y}
          r={fecha > 0 ? Math.max(1, raio) : USO.r - 40 + 1500 * abre}
        />
      </clipPath>
      <g clipPath={abre < 1 || fecha > 0 ? `url(#${iris})` : undefined}>
        <Cartao t={t} p={p} i={i} />
      </g>
      {abre < 1 ? (
        <Anel
          s={circulo(
            USO.x,
            USO.y,
            USO.r + 1500 * abre,
            40 + 120 * abre,
            i === 3 ? C.limao : TINTAS[i],
          )}
        />
      ) : null}
      {fecha > 0 ? (
        <Anel s={circulo(USO.x, USO.y, Math.max(USO.r, raio), 40, C.limao)} />
      ) : null}
    </>
  );
};

// --------------------------------------------------- 6. A pergunta e a resposta
const VOCE = { corpo: 210, base: 1120 };
export const anelVirada = (t: number, p: MedicinaProps): EstadoAnel => {
  const casa = zero(
    digitosDose(p.doseErrada, 0).sobra,
    DOSE.base,
    DOSE.corpo,
    C.limao,
  );
  const volta = entre(
    { ...ANEL_USO, cor: C.limao },
    casa,
    fase(t, T.silencio - 0.05, T.silencio + 0.2, sai),
  );
  const pulsa =
    1 +
    0.05 *
      Math.max(0, Math.sin((t - T.silencio) * 2 * Math.PI)) *
      fase(t, T.silencio + 0.25, T.silencio + 0.5);
  const w = largura(p.respostaDestaque, VOCE.corpo);
  const abraca: EstadoAnel = {
    x: CX,
    y: VOCE.base - VOCE.corpo * 0.28,
    rx: Math.min(480, w / 2 + 130),
    ry: 215,
    ex: 24,
    ey: 24,
    cor: C.limao,
  };
  const q = fase(t, T.voce, T.voce + 0.42, salto);
  const s = entre(
    { ...volta, rx: volta.rx * pulsa, ry: volta.ry * pulsa },
    abraca,
    q,
  );
  return { ...s, ex: Math.max(14, s.ex), ey: Math.max(14, s.ey) };
};

export const Virada: React.FC<Cena> = ({ t, p }) => {
  const d = digitosDose(p.doseErrada, 0);
  const sobe = fase(t, T.silencio, T.silencio + 0.25, sai);
  return (
    <>
      <Piso cor={C.noite} />
      {t < T.voce ? (
        <>
          <Linha y={430} corpo={112} cor={C.branco} t={t} em={T.silencio + 0.2}>
            {p.virada}
          </Linha>
          {d.certos.map((g, i) => (
            <Glifo
              key={i}
              c={g.c}
              x={g.x}
              y={DOSE.base}
              corpo={DOSE.corpo}
              cor={C.branco}
              op={sobe}
            />
          ))}
          <Linha
            y={1290}
            corpo={150}
            cor={C.branco}
            peso={500}
            t={t}
            em={T.silencio + 0.05}
          >
            {p.unidade}
          </Linha>
        </>
      ) : (
        <>
          <Linha
            y={740}
            corpo={120}
            cor={C.branco}
            peso={500}
            t={t}
            em={T.voce}
            ate={T.curso}
          >
            {p.resposta}
          </Linha>
          <Linha
            y={VOCE.base}
            corpo={VOCE.corpo}
            cor={C.branco}
            t={t}
            em={T.voce}
            ate={T.curso}
          >
            {p.respostaDestaque}
          </Linha>
          <Linha
            y={1500}
            corpo={42}
            cor={C.suave}
            peso={500}
            t={t}
            em={T.voce + 0.4}
            ate={T.curso}
          >
            {p.respostaFonte}
          </Linha>
        </>
      )}
    </>
  );
};

// -------------------------------------------------------------- 7. O curso
const NUM = { corpo: 480, base: 720 };
const numeroPos = (p: MedicinaProps) => {
  const n = p.numeroCurso.replace(/º$/, "");
  const w = largura(n, NUM.corpo);
  const x = CX - (w + NUM.corpo * 0.39) / 2;
  return { n, x, w };
};

export const anelCurso = (t: number, p: MedicinaProps): EstadoAnel => {
  const { x, w } = numeroPos(p);
  const c = NUM.corpo;
  const ordinal: EstadoAnel = {
    x: x + w + 0.21 * c,
    y: NUM.base - 0.571 * c,
    rx: 0.169 * c,
    ry: 0.159 * c,
    ex: 0.093 * c,
    ey: 0.077 * c,
    cor: C.limao,
  };
  return entre(
    anelVirada(T.curso, p),
    ordinal,
    fase(t, T.curso, T.curso + 0.5, vai),
  );
};

export const Curso: React.FC<Cena> = ({ t, p }) => {
  const { n, x } = numeroPos(p);
  const ini = T.curso + 0.5;
  const fatos = [...p.fatos, p.dataInicio].filter(Boolean);
  const extra = Boolean(p.chamada || p.link);
  // Com chamada ou link, as linhas se aproximam para abrir espaço.
  const passo = extra ? 76 : 92;
  return (
    <>
      <Piso cor={C.noite} />
      {t >= T.curso + 0.25
        ? n.split("").map((c, i) => {
            const q = fase(
              t,
              T.curso + 0.25 + i * 0.08,
              ini + 0.15 + i * 0.08,
              sai,
            );
            return (
              <Glifo
                key={i}
                c={c}
                x={x + largura(n.slice(0, i) || " ", NUM.corpo) * (i ? 1 : 0)}
                y={NUM.base + (1 - q) * 500}
                corpo={NUM.corpo}
                cor={C.branco}
                op={fase(q, 0, 0.3)}
              />
            );
          })
        : null}
      <Linha y={890} corpo={128} cor={C.branco} t={t} em={ini}>
        {p.tituloLinha1}
      </Linha>
      <Linha y={1020} corpo={128} cor={C.lilas} t={t} em={ini + 0.12}>
        {p.tituloLinha2}
      </Linha>
      {fatos.map((f, i) => (
        <Linha
          key={f}
          y={1180 + i * passo}
          corpo={extra ? 60 : 70}
          cor={C.branco}
          peso={500}
          t={t}
          em={ini + 0.5 + i * 0.25}
        >
          {f}
        </Linha>
      ))}
      <Linha
        y={1180 + fatos.length * passo + (extra ? 0 : 20)}
        corpo={extra ? 50 : 58}
        cor={C.suave}
        peso={500}
        t={t}
        em={ini + 1.4}
      >
        {p.professor}
      </Linha>
      {extra ? (
        <>
          <Linha y={1590} corpo={52} cor={C.limao} t={t} em={ini + 1.7}>
            {p.chamada}
          </Linha>
          <Linha y={1655} corpo={46} cor={C.limao} t={t} em={ini + 1.7}>
            {p.link}
          </Linha>
        </>
      ) : null}
      <image
        href={staticFile("atria/logo.png")}
        x={CX - 105}
        y={extra ? 1690 : 1560}
        width={210}
        height={213}
        opacity={fase(t, ini + 1.5, ini + 1.9)}
      />
    </>
  );
};
