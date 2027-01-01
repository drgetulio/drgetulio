import { sans } from "../vinheta/tema";
import { ajusta, CX, entreletra, fase, sai } from "./util";

// Linha única, centralizada, na linha de base indicada.
export const Linha: React.FC<{
  readonly children: string;
  readonly y: number;
  readonly corpo: number;
  readonly cor: string;
  readonly peso?: 500 | 600;
  readonly x?: number;
  readonly max?: number;
  readonly ancora?: "start" | "middle" | "end";
  readonly t?: number;
  readonly em?: number;
  readonly ate?: number;
}> = ({
  children,
  y,
  corpo,
  cor,
  peso = 600,
  x = CX,
  max,
  ancora = "middle",
  t = 0,
  em = -9,
  ate = 999,
}) => {
  if (!children || t < em || t >= ate) {
    return null;
  }
  const c = ajusta(children, corpo, max, peso);
  const p = fase(t, em, em + 0.35, sai);
  const q = fase(t, ate - 0.14, ate);
  return (
    <text
      x={x}
      y={y + (1 - p) * c * 0.55 - q * c * 0.5}
      fontFamily={sans}
      fontWeight={peso}
      fontSize={c}
      letterSpacing={entreletra(c)}
      textAnchor={ancora}
      fill={cor}
      opacity={fase(t, em, em + 0.12) * (1 - q)}
    >
      {children}
    </text>
  );
};
