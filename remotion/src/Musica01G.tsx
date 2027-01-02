import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, easeInOut } from './lib';
import { HUD, SeloCusco } from './ui/Overlays';
import { CENAS, CARD, SELO, DURATION_M01B } from './Musica01B';
import LETRA from './data/m01/letra.json';

/* "Bah, que música!" #01 · Céu, Sol, Sul · VERSÃO GROK (28/12/2026): as 16 cenas animadas pelo usuário no Grok
   (public/video/grok01/cNN.mp4, 6 s cada, a partir das imagens do Muse), no tempo de cada verso, com a letra e um
   jogo de câmera leve por cima. Cena mais longa que o vídeo: o vídeo roda mais devagar (até 0,5x). */
const VID = 6.0, XF = 0.35;
const ABRE = 0.4; // "Bah tu sabia apresenta Céu, Sol, Sul, Terra e Cor, do Leonardo." (fala normal, sem pausa, 5,9 s)
const FALA = CARD + 0.2; // "Bah, e aí, tchê? Qual música tu quer ver animada? Comenta aqui embaixo que a gente faz!" (4,7 s)
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
// o fim (133,2 s em diante) tem 22 s: dois trechos pra o vídeo não ficar lento demais; o card final passa sobre o pôr do sol (c05)
// a abertura (0 a 6,75 s) é o vídeo do Grok com o título em letras de balão (abertura.mp4), no lugar da c00
const ROT: [number, number][] = [[0, -1], ...CENAS.filter((c) => c[0] > 0 && c[0] < 133).map((c) => [c[0], c[1]] as [number, number]), [133.2, 15], [144.2, 5]];
const CAM: [number, number, number, number][] = [[1.0, 1.08, 0, 20], [1.08, 1.0, 0, 0], [1.03, 1.1, 20, -20], [1.1, 1.03, -20, 20]];

const Cena: React.FC<{ k: number; a: number; dur: number }> = ({ k, a, dur }) => {
  const lt = useCurrentFrame() / FPS;
  const rate = Math.max(0.5, Math.min(1, VID / dur));
  const [z0, z1, x0, x1] = CAM[k % CAM.length];
  const e = easeInOut(clamp(lt / dur));
  return (
    <AbsoluteFill style={{ opacity: k === 0 ? 1 : clamp(lt / XF), overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${x0 + (x1 - x0) * e}px,0) scale(${z0 + (z1 - z0) * e})` }}>
        <OffthreadVideo src={staticFile(ROT[k][1] < 0 ? 'video/grok01/abertura.mp4' : `video/grok01/c${String(ROT[k][1]).padStart(2, '0')}.mp4`)} muted playbackRate={rate} style={{ width: 1080, height: 1920, objectFit: 'cover' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
  void a;
};

/* título de abertura letra por letra: cada letra cai girando com quique, uma depois da outra; brilho passa por cima;
   no fim as letras sobem e somem em sequência */
const LINHAS: [string, string][] = [['CÉU, SOL, SUL,', '#FFFFFF'], ['TERRA E COR', MUST]];
/* letra em pedaços curtos (até 4 palavras por vez, uma linha só), palavra cantada em amarelo */
type Wd = { w: string; s: number };
const PEDACOS: Wd[][] = (() => {
  const out: Wd[][] = [];
  for (const v of LETRA as { l: Wd[][] }[]) for (const l of v.l) {
    const n = Math.ceil(l.length / 4), tam = Math.ceil(l.length / n);
    for (let i = 0; i < l.length; i += tam) out.push(l.slice(i, i + tam));
  }
  return out;
})();
const LetraCurta: React.FC<{ t: number }> = ({ t }) => {
  if (t > CARD - 0.3) return null;
  let k = -1;
  for (let i = 0; i < PEDACOS.length; i++) if (t >= PEDACOS[i][0].s - 0.2) k = i;
  if (k < 0) return null;
  const p = PEDACOS[k], fim = Math.min(PEDACOS[k + 1]?.[0].s ?? 999, p[p.length - 1].s + 2.2) - 0.2;
  if (t > fim) return null;
  const o = Math.min(clamp((t - (p[0].s - 0.2)) / 0.15), clamp((fim + 0.15 - t) / 0.15));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, height: 300, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.45) 40%, rgba(0,0,0,.45))', opacity: o }} />
      <div style={{ position: 'absolute', left: 40, right: 40, top: 1510, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.15, WebkitTextStroke: '11px #0B1430', paintOrder: 'stroke fill' }}>
        {p.map((w, j) => <span key={j} style={{ display: 'inline-block', margin: '0 12px', color: t >= w.s ? MUST : '#fff', transform: `scale(${t >= w.s && t < w.s + 0.22 ? 1.1 : 1})` }}>{w.w}</span>)}
      </div>
    </>
  );
};

export const Titulo: React.FC<{ t: number }> = ({ t }) => {
  if (t > 5.2) return null;
  let n = 0;
  const total = LINHAS.reduce((s2, l) => s2 + l[0].length, 0);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 320, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.02 }}>
      {LINHAS.map(([txt, cor], li) => (
        <div key={li} style={{ fontSize: 116, whiteSpace: 'pre' }}>
          {txt.split('').map((ch, ci) => {
            const idx = n++;
            const t0 = 0.15 + idx * 0.065;
            const k = clamp((t - t0) / 0.45);
            const q = k < 1 ? 1 - Math.pow(1 - k, 3) : 1;
            const quique = k < 1 ? Math.sin(k * Math.PI) * 0.35 : 0;
            const sai = clamp((t - (4.3 + (idx / total) * 0.6)) / 0.35);
            const y = -260 * (1 - q) - 140 * sai;
            const rot = (1 - q) * (idx % 2 ? 40 : -40);
            const sc = (0.3 + 0.7 * q + quique) * (1 - 0.4 * sai);
            const brilho = Math.max(0, 1 - Math.abs(t - (1.6 + idx * 0.05)) / 0.18);
            return (
              <span key={ci} style={{ display: 'inline-block', opacity: k <= 0 ? 0 : (1 - sai), transform: `translateY(${y}px) rotate(${rot}deg) scale(${sc})`, color: cor, WebkitTextStroke: '16px #0B1430', paintOrder: 'stroke fill',
                textShadow: `0 0 ${10 + 40 * brilho}px rgba(255,236,150,${0.25 + 0.75 * brilho}), 0 8px 0 rgba(0,0,0,.35)`, filter: brilho > 0.05 ? `brightness(${1 + 0.6 * brilho})` : undefined }}>{ch === ' ' ? '\u00A0' : ch}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Musica01G: React.FC<{ mult?: (t: number) => number }> = ({ mult }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {ROT.map(([a], k) => {
        const b = ROT[k + 1]?.[0] ?? DURATION_M01B;
        const dur = b - a + (k + 1 < ROT.length ? XF : 0);
        return <Sequence key={k} from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round(dur * FPS))}><Cena k={k} a={a} dur={dur} /></Sequence>;
      })}
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {t > 6.9 && t < 10.2 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: Math.min(clamp((t - 6.9) / 0.3), clamp((10.2 - t) / 0.3)), fontFamily: FONT }}>
          <div style={{ display: 'inline-block', background: 'rgba(11,20,48,.85)', border: `4px solid ${MUST}`, borderRadius: 24, padding: '14px 30px' }}>
            <div style={{ fontWeight: 900, fontSize: 48, color: '#fff' }}>🎵 Leonardo</div>
            <div style={{ fontWeight: 700, fontSize: 28, color: MUST }}>Céu, Sol, Sul, Terra e Cor</div>
          </div>
        </div>
      )}
      <LetraCurta t={t} />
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
      {/* no fim o Lauro pergunta (só voz): a música abaixa enquanto ele fala */}
      <Audio src={staticFile('audio/m01_musica.mp3')} volume={(f) => { const tt = f / FPS; const d1 = Math.min(clamp((tt - ABRE + 0.4) / 0.4), clamp((ABRE + 6.0 - tt) / 0.5)), d2 = Math.min(clamp((tt - FALA + 0.4) / 0.4), clamp((FALA + 5.2 - tt) / 0.5)); return (1 - 0.65 * Math.max(d1, d2)) * (mult ? mult(tt) : 1); }} />
      <Sequence from={Math.round(ABRE * FPS)} durationInFrames={Math.round(6.5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_abertura.mp3')} volume={1.0} /></Sequence>
      <Sequence from={Math.round(FALA * FPS)} durationInFrames={Math.round(5.5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1.0} /></Sequence>
      <Sequence from={Math.round((SELO - 0.2) * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/latido_cusco2.wav')} volume={0.35} /></Sequence>
      <Sequence from={Math.round(SELO * FPS)} durationInFrames={Math.round(3 * FPS)} layout="none"><Audio src={staticFile('sfx/carimbo.wav')} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};

/* versão curta (pedido do usuário, 28/12): os primeiros 39 s e depois direto pro fim (o Lauro pergunta qual música, card e selo) */
const CORTE = 39.0, VOLTA = 145.1, XC = 0.5;
export const DURATION_M01H = CORTE + (DURATION_M01B - VOLTA);
export const POPUPS_M01H = [8.6, CORTE + (CARD - VOLTA) + 0.4];
export const Musica01H: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Sequence durationInFrames={Math.round((CORTE + XC) * FPS)}>
        <AbsoluteFill style={{ opacity: 1 - clamp((t - CORTE) / XC) }}><Musica01G mult={(tt) => 1 - clamp((tt - CORTE + 0.1) / (XC + 0.2))} /></AbsoluteFill>
      </Sequence>
      <Sequence from={Math.round(CORTE * FPS)}>
        <Sequence from={-Math.round(VOLTA * FPS)}>
          <AbsoluteFill style={{ opacity: clamp((t - CORTE) / XC) }}><Musica01G mult={(tt) => clamp((tt - VOLTA) / (XC + 0.2))} /></AbsoluteFill>
        </Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};
