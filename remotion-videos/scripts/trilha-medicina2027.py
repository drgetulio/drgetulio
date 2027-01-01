"""Trilha e efeitos originais do filme Medicina2027, sintetizados em Python.

Uso (dentro de remotion-videos; requer numpy, scipy e ffmpeg):
    python3 scripts/trilha-medicina2027.py
Os instantes repetem src/medicina2027/roteiro.ts.
"""
import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR, DUR = 48000, 31.0
N = int(SR * DUR)
rng = np.random.default_rng(13)
musica, efeitos, envio = (np.zeros((N, 2)) for _ in range(3))


def filtro(x, f, tipo="low", ordem=2):
    return sosfilt(butter(ordem, f, tipo, fs=SR, output="sos"), x)


def soma(bus, x, t, ganho=1.0, pan=0.0, rev=0.0):
    """Soma um som mono em t segundos; pan pode ser vetor, de -1 a 1."""
    i = int(round(t * SR))
    if i < 0:
        x, i = x[-i:], 0
    x = x[: max(0, N - i)]
    ang = (np.broadcast_to(pan, (len(x),)) if np.ndim(pan) == 0 else pan[: len(x)])
    ang = (ang + 1) * np.pi / 4
    st = np.stack([x * np.cos(ang), x * np.sin(ang)], 1) * ganho
    bus[i : i + len(x)] += st
    envio[i : i + len(x)] += st * rev


def tempo(d):
    return np.arange(int(d * SR)) / SR


def env(d, ataque=0.003, queda=0.2, solta=0.01):
    t = tempo(d)
    return np.minimum(1, t / ataque) * np.exp(-t / queda) * np.minimum(1, (d - t) / solta)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def serra(f, d, vozes=5, abre=0.008):
    t = tempo(d)
    s = np.zeros_like(t)
    for v in np.linspace(-1, 1, vozes):
        fv = f * (1 + v * abre)
        fase0 = rng.random()
        for h in range(1, min(40, int(9000 / fv)) + 1):
            s += np.sin(2 * np.pi * h * (fv * t + fase0)) / h
    return s / vozes


def chirp(f):
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


# ------------------------------------------------------------------ timbres
def bumbo(forca=1.0):
    t = tempo(0.32)
    return forca * (chirp(46 + 120 * np.exp(-t / 0.022)) * np.exp(-t / 0.11)
                    + 0.25 * rng.normal(size=len(t)) * np.exp(-t / 0.003))


def palma():
    t = tempo(0.25)
    e = sum(np.exp(-np.maximum(0, t - a) / 0.006) * (t >= a) for a in (0, 0.011, 0.022))
    e = e * 0.5 + np.exp(-t / 0.07) * (t >= 0.022)
    return filtro(rng.normal(size=len(t)) * e, [900, 6500], "band")


def chimbal(q=0.025):
    t = tempo(0.12)
    return filtro(rng.normal(size=len(t)) * np.exp(-t / q), 7500, "high")


def impacto(d=1.8):
    t = tempo(d)
    sub = chirp(34 + 70 * np.exp(-t / 0.08)) * np.exp(-t / 0.5)
    ar = filtro(rng.normal(size=len(t)), 1800) * np.exp(-t / 0.16)
    return sub + 0.7 * ar


def sopro(d, f0, f1, pico=0.75):
    """Ruído com ressonância deslizante e auge em 'pico' da duração."""
    t = tempo(d) / d
    x = rng.normal(size=len(t))
    saida, bloco = np.zeros(len(t)), 512
    jan = np.hanning(bloco * 2)
    for i in range(0, len(t) - bloco * 2, bloco):
        f = f0 * (f1 / f0) ** t[i]
        esp = np.fft.rfft(x[i : i + 2 * bloco] * jan)
        fr = np.fft.rfftfreq(2 * bloco, 1 / SR)
        esp *= np.exp(-((np.log2((fr + 1) / f)) ** 2) / 0.5)
        saida[i : i + 2 * bloco] += np.fft.irfft(esp)
    e = np.where(t < pico, (t / pico) ** 2.5, ((1 - t) / (1 - pico)) ** 1.5)
    return saida / (np.abs(saida).max() + 1e-9) * e


def sino(m, d=1.6, queda=0.45):
    t = tempo(d)
    f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (queda / k**0.6))
               for k, a in ((1, 1), (2.0, 0.35), (3.01, 0.18), (5.4, 0.07))) * np.minimum(1, t / 0.002)


def clique(f=2400, q=0.008):
    t = tempo(0.06)
    return np.sin(2 * np.pi * f * t) * np.exp(-t / q) + 0.35 * filtro(
        rng.normal(size=len(t)) * np.exp(-t / 0.003), 3000, "high")


def dedilhado(m, d=0.3):
    t = tempo(d)
    s = serra(hz(m), d, 3, 0.004)
    claro = filtro(s, 4200) * np.exp(-t / 0.05)
    return (filtro(s, 1200) + claro) * env(d, 0.002, 0.13)


def baixo(m, d=0.24):
    s = filtro(serra(hz(m), d, 2, 0.003), 520)
    return (s + 0.8 * np.sin(2 * np.pi * hz(m) * tempo(d))) * env(d, 0.004, 0.3, 0.02)


def colchao(notas, t, d, ganho, corte=1500, ataque=0.25, solta=0.5):
    tt = tempo(d)
    e = np.minimum(1, tt / ataque) * np.minimum(1, (d - tt) / solta)
    for k, m in enumerate(notas):
        for lado in (-0.7, 0.7):
            soma(musica, filtro(serra(hz(m), d, 3, 0.006), corte) * e, t,
                 ganho / len(notas), lado * (1 if k % 2 else -1), 0.35)


AM, F, CM, DM, G = (45, [57, 60, 64, 71]), (41, [57, 60, 64, 67]), (48, [55, 60, 64, 71]), \
    (38, [57, 62, 65, 72]), (43, [55, 59, 62, 69])
batidas = []


def compasso(t0, d, acorde, bateria=True, arpejo=True, g=1.0, baixos=True):
    raiz, notas = acorde
    for k in range(int(round(d / 0.5))):
        t = t0 + k * 0.5
        if bateria:
            soma(musica, bumbo(), t, 0.85 * g)
            batidas.append(t)
            soma(musica, chimbal(0.045), t + 0.25, 0.16 * g, 0.25, 0.05)
            soma(musica, chimbal(), t + 0.125, 0.07 * g, -0.3)
            soma(musica, chimbal(), t + 0.375, 0.07 * g, -0.3)
            if k % 2:
                soma(musica, palma(), t, 0.5 * g, 0, 0.18)
        if baixos:
            for h in (0.125, 0.25, 0.375) if bateria else (0, 0.25):
                soma(musica, baixo(raiz - 12 if raiz > 43 else raiz), t + h, 0.34 * g)
        if arpejo:
            for h in range(4):
                n = notas[(k * 4 + h * 3) % 4] + (12 if (k + h) % 3 else 24)
                soma(musica, dedilhado(n), t + h * 0.125, 0.13 * g,
                     0.6 * np.sin(k * 1.7 + h), 0.3)
    colchao(notas, t0, d, 0.20 * g, 1700, 0.05, 0.12)


# ------------------------------------------------------------------- música
tt = tempo(4.05)
grave = filtro(serra(hz(33), 4.05, 4, 0.01), 260) * (0.25 + 0.75 * (tt / 4) ** 2)
soma(musica, grave, 0, 0.34, 0, 0.1)
for k in range(8):
    soma(musica, clique(2600 if k % 2 == 0 else 1900), k * 0.5, 0.20 + 0.02 * k, 0.15, 0.2)
for k in range(4):
    soma(musica, bumbo(), k, 0.42 + 0.08 * k)
    soma(musica, bumbo(), k + 0.19, 0.24 + 0.05 * k)
compasso(4.5, 2.0, AM, bateria=False, arpejo=True, g=0.6)
compasso(7, 2, AM)
compasso(9, 2, F)
compasso(11, 2, CM)
compasso(13, 2.5, DM, bateria=False, g=0.7)
compasso(15.5, 1.5, G)
compasso(17.5, 0.75 * 2, F, g=1.05)
compasso(19, 1.5, G, g=1.05)
colchao([53, 57, 60, 64, 67], 22.5, 2.2, 0.34, 1300, 0.08, 0.5)
compasso(25, 2, F, g=1.05)
compasso(27, 1, G, g=1.05)
compasso(28, 1, G, g=0.95)
colchao([48, 55, 60, 64, 67, 74], 29, 2.0, 0.42, 1900, 0.01, 1.3)
soma(musica, sino(84), 29, 0.16, 0, 0.5)

# ------------------------------------------------------------------ efeitos
soma(efeitos, impacto(0.9), 0, 0.45, 0, 0.1)
soma(efeitos, sopro(0.9, 300, 5000, 0.96), 3.12, 0.30, 0, 0.2)
soma(efeitos, impacto(), 4.0, 0.8, 0, 0.25)
t = tempo(0.13)
soma(efeitos, chirp(260 + 900 * (t / 0.13) ** 2) * np.exp(-t / 0.06), 4.0, 0.4, 0.5, 0.2)
soma(efeitos, sopro(0.5, 900, 2600, 0.5), 4.02, 0.24, np.linspace(0.6, 0, int(0.5 * SR)), 0.1)
soma(efeitos, clique(900, 0.03), 4.5, 0.35, 0, 0.3)
soma(efeitos, impacto(0.9), 5.0, 0.45, 0, 0.2)
soma(efeitos, sopro(0.95, 180, 6000, 0.9), 6.1, 0.55, 0, 0.25)
soma(efeitos, impacto(), 7.0, 0.75, 0, 0.2)
t = tempo(0.5)
soma(efeitos, chirp(700 - 520 * (t / 0.5) ** 1.5) * np.hanning(len(t)), 8.5, 0.22,
     np.linspace(-0.6, 0.6, len(t)), 0.3)
soma(efeitos, sopro(0.6, 2500, 400, 0.4), 8.5, 0.26, 0, 0.1)
for k in range(36):  # palavras que se assentam na evolução
    soma(efeitos, clique(1500 + 1500 * rng.random(), 0.004), 10.92 + k / 36 * 0.6, 0.15,
         rng.uniform(-0.6, 0.6), 0.08)
soma(efeitos, sino(76), 11.5, 0.16, 0.2, 0.4)
soma(efeitos, sino(83), 11.6, 0.12, 0.3, 0.4)
soma(efeitos, sopro(0.7, 3500, 500, 0.35), 13.0, 0.38, np.linspace(-0.5, 0.5, int(0.7 * SR)), 0.3)
for k, pan in enumerate((0.3, -0.5, -0.4, 0.0)):  # sonar da lente
    soma(efeitos, sino(69 + 2 * k, 0.5, 0.12), 13.6 + 0.5 * k, 0.12, pan, 0.6)
soma(efeitos, impacto(0.9), 15.5, 0.5, 0, 0.2)
soma(efeitos, sino(81), 15.5, 0.24, -0.1, 0.5)
soma(efeitos, sino(88), 15.58, 0.18, 0.1, 0.5)
soma(efeitos, sopro(0.85, 180, 6500, 0.92), 16.68, 0.55, 0, 0.2)
for k in range(4):
    soma(efeitos, impacto(0.7), 17.5 + k * 0.75, 0.55, 0, 0.12)
    soma(efeitos, sopro(0.3, 700, 4500, 0.7), 17.5 + k * 0.75 - 0.02, 0.28,
         np.linspace(-0.5, 0.5, int(0.3 * SR)) * (-1) ** k, 0.1)
    soma(efeitos, palma(), 17.5 + k * 0.75, 0.5, 0, 0.2)
soma(efeitos, sopro(0.52, 5000, 250, 0.94), 20.48, 0.6, 0, 0.0)
soma(efeitos, impacto(1.2), 21.0, 0.5, 0, 0.35)
for a in (21.5, 22.0):
    soma(efeitos, bumbo(), a, 0.5, 0, 0.1)
    soma(efeitos, bumbo(), a + 0.19, 0.3, 0, 0.1)
for k, m in enumerate((72, 76, 79, 84)):
    soma(efeitos, sino(m), 22.5 + k * 0.045, 0.15, -0.3 + 0.2 * k, 0.6)
soma(efeitos, sopro(0.7, 250, 6000, 0.9), 24.38, 0.5, np.linspace(-0.4, 0.4, int(0.7 * SR)), 0.2)
soma(efeitos, impacto(), 25.0, 0.75, 0, 0.25)
for k in range(3):
    soma(efeitos, clique(1600 + 250 * k, 0.012), 25.5 + 0.25 * k, 0.22, 0, 0.3)

# --------------------------------------------------------------- mixagem
# O bumbo abre espaço para os sons sustentados.
abaixa = np.ones(N)
tempo_total = np.arange(N) / SR
for b in batidas:
    i, j = int(b * SR), min(N, int((b + 0.3) * SR))
    q = tempo_total[i:j] - b
    abaixa[i:j] = np.minimum(abaixa[i:j], 1 - 0.45 * np.exp(-q / 0.09))
musica *= abaixa[:, None]
ir_t = tempo(1.9)
ir = np.stack([filtro(rng.normal(size=len(ir_t)), 5200) * np.exp(-ir_t / 0.42) for _ in range(2)], 1)
ir /= np.sqrt((ir**2).sum(0))
sala = np.stack([fftconvolve(filtro(envio[:, c], 180, "high"), ir[:, c])[:N] for c in (0, 1)], 1)
# A reverberação também se recolhe no silêncio antes da pergunta.
corta = np.ones(N)
corta[int(20.92 * SR) : int(21.0 * SR)] = 0
corta = np.convolve(corta, np.ones(480) / 480, "same")
mix = (musica + efeitos + 0.55 * sala) * corta[:, None]
mix = np.stack([filtro(mix[:, c], 28, "high") for c in (0, 1)], 1)
fim = np.clip((DUR - tempo_total) / 0.9, 0, 1) ** 1.5
mix = np.tanh(mix * 0.9) * fim[:, None]


def medir(arq):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", arq, "-af", "loudnorm=print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    d = json.loads(re.search(r"\{[^{}]+\}\s*$", r)[0])
    return float(d["input_i"]), float(d["input_tp"])


destino = Path("public/audio/medicina-2027.mp3")
destino.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    wav = f"{tmp}/mix.wav"
    wavfile.write(wav, SR, (mix / np.abs(mix).max() * 0.9).astype(np.float32))
    lufs, _ = medir(wav)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af",
                    f"volume={-14.5 - lufs:.2f}dB,aresample=192000,alimiter=limit=0.80:level=false:release=60,aresample=48000",
                    "-c:a", "libmp3lame", "-b:a", "256k", str(destino)], check=True)
print("LUFS e pico real:", medir(str(destino)))
