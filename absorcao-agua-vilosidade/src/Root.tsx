import { Composition, Still } from "remotion";
import { AbsorcaoDeAgua } from "./AbsorcaoDeAgua";
import { ALTURA, DURACAO_S, FPS, LARGURA } from "./geometria";
import { Prancha, pranchaPadrao } from "./Prancha";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Vídeo final: 7 s, 24 fps, 3:2, sem áudio */}
      <Composition
        id="AbsorcaoDeAgua"
        component={AbsorcaoDeAgua}
        durationInFrames={DURACAO_S * FPS}
        fps={FPS}
        width={LARGURA}
        height={ALTURA}
        defaultProps={{ imagemInicial: "Mucosa do intestino delgado.png" }}
      />
      {/* Prancha estática que serve de imagem inicial */}
      <Still
        id="Prancha"
        component={Prancha}
        width={LARGURA}
        height={ALTURA}
        defaultProps={pranchaPadrao}
      />
    </>
  );
};
