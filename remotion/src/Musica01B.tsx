import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, easeInOut } from './lib';
import { Fogos } from './scenes/Natal23';
import { Borboleta } from './chars/Gente';
import { HUD, SeloCusco } from './ui/Overlays';
import TL from './data/m01/timeline.json';
import LETRA from './data/m01/letra.json';

/* "Bah, que música!" #01 · Céu, Sol, Sul, Terra e Cor (Leonardo) · VERSÃO 2 (28/12/2026): cenas ilustradas no estilo do
   perfil de referência, geradas no Muse pelo ElevenLabs (public/img/musica01/c00..c15.jpg, folha de personagens folha.jpg,
   flow n5eamN49psmCs7nSnbV9, cerca de 1.040 créditos). Cada verso vira uma cena; a câmera passeia devagar; a letra
   inteira aparece embaixo, palavra por palavra. */
export const DURATION_M01B = TL.dur + 0.3;
const BEATS = TL.beats as number[];
type W = { w: string; s: number };
const LET = LETRA as { s: number; e: number; l: W[][] }[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const palavra = (txt: string, depois: number) => { for (const v of LET) for (const l of v.l) for (const w of l) if (w.s >= depois - 0.05 && w.w.toLowerCase().replace(/[,.]/g, '') === txt) return w.s; return depois; };

const CEU = palavra('céu', 41), AMOR1 = palavra('amor', 47), HORIZ = palavra('horizontes', 73), AMOR2 = palavra('amor', 113);
/* [início, imagem, efeito] */
type Fx = 'borboletas' | 'coracoes' | 'estrelas' | 'fogos' | 'petalas' | 'brilho' | '';
export const CENAS: [number, number, Fx][] = [
  [0, 0, 'brilho'], [6.75, 1, 'brilho'], [13.05, 2, 'brilho'], [19.9, 3, 'brilho'], [26.0, 4, ''], [32.6, 5, 'brilho'],
  [41.1, 6, 'brilho'], [CEU - 0.15, 7, 'estrelas'], [47.1, 8, 'brilho'], [AMOR1 - 0.4, 9, 'coracoes'], [53.1, 10, 'petalas'], [60.2, 9, 'coracoes'], [66.3, 10, 'petalas'],
  [72.9, 11, 'brilho'], [HORIZ - 0.2, 12, 'estrelas'], [79.9, 13, 'brilho'], [86.1, 14, 'brilho'], [93.1, 7, 'estrelas'], [99.2, 5, 'brilho'],
  [107.07, 15, 'fogos'], [113.3, 8, 'brilho'], [AMOR2 - 0.4, 9, 'coracoes'], [120.1, 6, 'brilho'], [126.2, 10, 'petalas'], [133.2, 15, 'fogos'],
];
export const CARD = 145.4, SELO = 150.6;
export const POPUPS_M01B = [8.6, CARD + 0.4];
const cenaIdx = (t: number) => { let i = 0; while (i + 1 < CENAS.length && CENAS[i + 1][0] <= t) i++; return i; };
const beatPulse = (t: number) => { let i = 0; while (i + 1 < BEATS.length && BEATS[i + 1] <= t) i++; const d = t - BEATS[i]; return d >= 0 && d < 0.25 ? 1 - d / 0.25 : 0; };

/* câmera lenta sobre a imagem (Ken Burns), alternando direção a cada cena */
/* jogo de câmera (versão simples): cada cena com um movimento diferente, mais marcado; leve "punch" na batida do refrão */
const JOGO: [number, number, number, number, number, number, number, number][] = [
  // zoom ini, zoom fim, x ini, x fim, y ini, y fim (px), giro ini, giro fim (graus)
  [1.05, 1.3, 0, 0, 60, 0, 0, 0],      // aproxima subindo
  [1.3, 1.08, -60, 40, 0, 0, -1.5, 0], // afasta deslizando
  [1.22, 1.22, 110, -110, 0, 0, 0, 0], // panorâmica pra esquerda
  [1.25, 1.25, 0, 0, -140, 140, 0, 0], // desce (tilt)
  [1.08, 1.35, -40, 60, 40, -60, 0, 1.5], // aproxima em diagonal
  [1.22, 1.22, -110, 110, 0, 0, 0, 0], // panorâmica pra direita
  [1.35, 1.1, 0, 0, -80, 20, 1.5, 0],  // afasta de cima
  [1.25, 1.25, 0, 0, 140, -140, 0, 0], // sobe (tilt)
];
const NO_REFRAO = (t: number) => (t > 41 && t < 73) || (t > 107 && t < 145);
const Quadro: React.FC<{ t: number; i: number; a: number; b: number; jogo?: boolean }> = ({ t, i, a, b, jogo }) => {
  if (jogo) {
    const [z0, z1, x0, x1, y0, y1, r0, r1] = JOGO[i % JOGO.length];
    const k = easeInOut(clamp((t - a) / Math.max(1, b - a)));
    const z = z0 + (z1 - z0) * k + (NO_REFRAO(t) ? 0.02 * beatPulse(t) : 0);
    const im = CENAS[i][1];
    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <Img src={staticFile(`img/musica01/c${String(im).padStart(2, '0')}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', transform: `translate(${x0 + (x1 - x0) * k}px,${y0 + (y1 - y0) * k}px) scale(${z}) rotate(${r0 + (r1 - r0) * k}deg)` }} />
      </AbsoluteFill>
    );
  }
  const k = easeInOut(clamp((t - a) / Math.max(1, b - a)));
  const dir = i % 4;
  const z0 = dir % 2 ? 1.16 : 1.02, z1 = dir % 2 ? 1.02 : 1.16;
  const z = z0 + (z1 - z0) * k + 0.008 * beatPulse(t);
  const px = (dir < 2 ? -1 : 1) * 30 * (k - 0.5), py = (dir === 1 || dir === 2 ? -1 : 1) * 40 * (k - 0.5);
  const img = CENAS[i][1];
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img src={staticFile(`img/musica01/c${String(img).padStart(2, '0')}.jpg`)} style={{ position: 'absolute', left: -20, top: -20, width: 1120, height: 1960, objectFit: 'cover', transform: `translate(${px}px,${py}px) scale(${z})` }} />
    </AbsoluteFill>
  );
};

const Efeito: React.FC<{ t: number; fx: Fx; a: number }> = ({ t, fx, a }) => {
  const lt = t - a;
  if (fx === 'borboletas') return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      {[0, 1, 2, 3].map((i) => {
        const x = ((lt * (60 + i * 25) + i * 300) % 1300) - 100, y = 500 + i * 260 + Math.sin(lt * 2 + i) * 60;
        return <g key={i} transform={`translate(${x},${y}) scale(1.4)`}><Borboleta t={t + i} cor={['#FFB300', '#FF6B8A', '#7CC7FF', '#B57BFF'][i]} /></g>;
      })}
    </svg>
  );
  if (fx === 'coracoes') return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const p = (lt * 0.35 + i * 0.083) % 1;
        return <div key={i} style={{ position: 'absolute', left: 120 + ((i * 173) % 840), top: 1350 - p * 1000, fontSize: 60 + (i % 3) * 20, opacity: Math.sin(p * Math.PI), fontFamily: FONT }}>❤️</div>;
      })}
    </div>
  );
  if (fx === 'estrelas') return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      {Array.from({ length: 26 }).map((_, i) => {
        const x = (i * 211) % 1080, y = 120 + ((i * 97) % 900), o = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.5 + i));
        return <g key={i} transform={`translate(${x},${y})`} opacity={o}><path d="M0,-18 L4,-4 L18,0 L4,4 L0,18 L-4,4 L-18,0 L-4,-4 Z" fill="#FFF6C8" /></g>;
      })}
    </svg>
  );
  if (fx === 'fogos') return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <Fogos t={t} ats={BEATS.filter((b) => b > a && b < a + 40).filter((_, j) => j % 2 === 0)} />
    </svg>
  );
  if (fx === 'petalas') return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      {Array.from({ length: 30 }).map((_, i) => {
        const y = ((lt * (120 + (i % 5) * 30) + i * 97) % 2000) - 80, x = ((i * 137) % 1080) + Math.sin(lt * 2 + i) * 40;
        return <rect key={i} x={x} y={y} width={16} height={24} rx={4} fill={['#FF5252', '#FFD54F', '#69F0AE', '#40C4FF', '#FF80AB'][i % 5]} transform={`rotate(${lt * 200 + i * 40} ${x} ${y})`} />;
      })}
    </svg>
  );
  if (fx === 'brilho') return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const p = (lt * 0.25 + i * 0.07) % 1;
        return <circle key={i} cx={(i * 157) % 1080} cy={1500 - p * 1300} r={4 + (i % 3) * 2} fill="#FFF3C0" opacity={Math.sin(p * Math.PI) * 0.7} />;
      })}
    </svg>
  );
  return null;
};

/* a letra inteira, duas linhas, a palavra cantada em amarelo */
export const Letra: React.FC<{ t: number }> = ({ t }) => {
  const v = LET.find((x, i) => t >= x.s - 0.35 && t < (LET[i + 1]?.s ?? x.e + 1.5) - 0.35);
  if (!v || t > CARD - 0.3) return null;
  const o = clamp((t - (v.s - 0.35)) / 0.25);
  const linha = (ws: W[], i: number) => (
    <div key={i}>{ws.map((w, j) => <span key={j} style={{ display: 'inline-block', marginRight: 14, color: t >= w.s ? MUST : '#fff', transform: `scale(${t >= w.s && t < w.s + 0.25 ? 1.08 : 1})` }}>{w.w}</span>)}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1380, height: 340, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.55) 35%, rgba(0,0,0,.55))' }} />
      <div style={{ position: 'absolute', left: 30, right: 30, top: 1470, textAlign: 'center', opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: 50, lineHeight: 1.18, WebkitTextStroke: '9px #0B1430', paintOrder: 'stroke fill' }}>
        {v.l.map(linha)}
      </div>
    </>
  );
};

/* base25d: cenas animadas em 2,5D (tools/anim25d.py) por cima das imagens paradas até o instante `ate` */
export const Musica01B: React.FC<{ base25d?: { src: string; ate: number }; simples?: boolean }> = ({ base25d, simples }) => {
  const t = useCurrentFrame() / FPS;
  const i = cenaIdx(t);
  const a = CENAS[i][0], b = CENAS[i + 1]?.[0] ?? DURATION_M01B;
  const prev = i > 0 ? i - 1 : -1;
  const fade = clamp((t - a) / 0.35);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {prev >= 0 && fade < 1 && <Quadro t={t} i={prev} a={CENAS[prev][0]} b={a + 0.35} jogo={simples} />}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : fade }}><Quadro t={t} i={i} a={a} b={b} jogo={simples} /></AbsoluteFill>
      {base25d && t < base25d.ate && <OffthreadVideo src={staticFile(base25d.src)} muted style={{ position: 'absolute', width: 1080, height: 1920 }} />}
      {!simples && <Efeito t={t} fx={CENAS[i][2]} a={a} />}
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {t < 4.8 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 330, textAlign: 'center', opacity: clamp((4.8 - t) / 0.4), fontFamily: FONT, fontWeight: 900, lineHeight: 0.98, transform: `rotate(-2deg) scale(${0.9 + 0.1 * easeOut(clamp(t / 0.5))})` }}>
          <div style={{ fontSize: 112, color: '#fff', WebkitTextStroke: '16px #0B1430', paintOrder: 'stroke fill' }}>CÉU, SOL, SUL,</div>
          <div style={{ fontSize: 112, color: MUST, WebkitTextStroke: '16px #0B1430', paintOrder: 'stroke fill' }}>TERRA E COR</div>
        </div>
      )}
      {t > 4.5 && t < 8.6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: Math.min(clamp((t - 4.5) / 0.3), clamp((8.6 - t) / 0.3)), fontFamily: FONT }}>
          <div style={{ display: 'inline-block', background: 'rgba(11,20,48,.85)', border: `4px solid ${MUST}`, borderRadius: 24, padding: '14px 30px' }}>
            <div style={{ fontWeight: 900, fontSize: 48, color: '#fff' }}>🎵 Leonardo</div>
            <div style={{ fontWeight: 700, fontSize: 28, color: MUST }}>Céu, Sol, Sul, Terra e Cor</div>
          </div>
        </div>
      )}
      <Letra t={t} />
      {t >= CARD && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 360, textAlign: 'center', transform: `scale(${pop(t, CARD, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(11,20,48,.92)', borderRadius: 34, padding: '26px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.12 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>QUAL MÚSICA TU QUER</div>
            <div style={{ fontSize: 50 }}>VER ANIMADA?</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="MÚSICA" tema="CÉU, SOL, SUL" cy={900} />
      <Audio src={staticFile('audio/m01_musica.mp3')} />
      <Sequence from={Math.round((SELO - 0.2) * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/latido_cusco2.wav')} volume={0.35} /></Sequence>
      <Sequence from={Math.round(SELO * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/carimbo.wav')} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};

/* versão 2 animada sem IA, música inteira: cada personagem se mexe por conta própria (tools/anim25d_v2.py) */
export const Musica01E: React.FC = () => <Musica01B base25d={{ src: 'video/m01_25d_full.mp4', ate: 999 }} />;

/* versão simples (pedido do usuário, 28/12): só as imagens, a letra e o jogo de câmera, sem efeitos por cima */
export const Musica01F: React.FC = () => <Musica01B simples />;
