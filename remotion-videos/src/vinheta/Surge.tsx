import type { CSSProperties, ReactNode } from "react";
import { Easing, Interactive, interpolate, useCurrentFrame } from "remotion";

// Linha de texto que sobe de trás de uma máscara.
export const Surge: React.FC<{
  readonly name: string;
  readonly atraso: number;
  readonly children: ReactNode;
  readonly style?: CSSProperties;
}> = ({ name, atraso, children, style }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{ overflow: "hidden", padding: "0.04em 0.1em 0.16em 0", ...style }}
    >
      <Interactive.Div
        name={name}
        style={{
          translate: interpolate(
            frame,
            [atraso, atraso + 20],
            ["0% 125%", "0% 0%"],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            },
          ),
        }}
      >
        {children}
      </Interactive.Div>
    </div>
  );
};
