import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeInOut } from './lib';
import { HUD } from './ui/Overlays';
import TL from './data/m06/timeline.json';

/* "Bah, que música!" #06 · Cadela Baia (Mano Lima, 2000) · versão com as imagens do Muse + jogo de câmera.
 * O veterano é uma homenagem ao Mano Lima (foto de referência do usuário). 10 cenas em public/img/musica06/c00..c09.jpg.
 * Se o usuário animar as cenas no Grok, é só trocar Img por OffthreadVideo nas mesmas posições. */
type W = { w: string; s: number };
const LIN = TL.linhas as { s: number; e: number; w: W[] }[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const L = (i: number) => LIN[i].s;
const FIM = TL.dur - 0.4;
export const DURATION_M06 = FIM + 5.2;
export const POPUPS_M06 = [10.6, FIM + 0.5];

/* [início, imagem, movimento: zoom inicial, zoom final, dx, dy (px ao longo da cena), poeira?] */
type Cena = [number, string, number, number, number, number, boolean];
const CENAS: Cena[] = [
  [0, 'abertura', 1.0, 1.04, 0, 0, false],
  [4.6, 'c01', 1.0, 1.05, 0, 0, false],
  [L(2) - 0.3, 'c02', 1.04, 1.0, 0, 0, false],
  [L(4) - 0.3, 'c03', 1.0, 1.05, 0, 0, false],
  [L(6) - 0.3, 'c04', 1.05, 1.0, 0, 0, false],
  [L(8) - 0.3, 'c05', 1.0, 1.06, 0, 0, false],
  [L(10) - 0.3, 'c06', 1.05, 1.0, 0, 0, false],
  [L(12) - 0.3, 'c07', 1.0, 1.06, 0, 0, false],
  [L(14) - 0.3, 'c08', 1.05, 1.0, 0, 0, false],
  [L(16) - 0.3, 'c09', 1.0, 1.06, 0, 0, false],
  [TL.dur - 0.6, 'c00', 1.0, 1.08, 0, 0, false],
];
const XF = 0.4;
const Quadro: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const [a, img, z0, z1, dx, dy, poeira] = CENAS[i];
  const b = CENAS[i + 1]?.[0] ?? DURATION_M06;
  const k = easeInOut(clamp((t - a) / (b - a)));
  const z = z0 + (z1 - z0) * k;
  // "tranco" leve nas batidas fortes (troca de verso)
  const tranco = LIN.some((l) => t >= l.s && t < l.s + 0.12) ? 1.012 : 1;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Sequence from={Math.round(a * FPS)} layout="none">
        <OffthreadVideo muted src={staticFile(`video/grok06/${img}.mp4`)} playbackRate={Math.min(1, 5.95 / Math.max(0.1, b - a + XF))} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${dx * k}px,${dy * k}px) scale(${z * tranco})`, transformOrigin: '50% 55%' }} />
      </Sequence>
      {poeira && Array.from({ length: 9 }).map((_, j) => {
        const p = (t * 0.35 + j / 9) % 1;
        return <div key={j} style={{ position: 'absolute', left: (j * 137) % 1080 - 120 + p * 160, top: 1250 - p * 380 + (j % 3) * 60, width: 260 + p * 200, height: 140 + p * 90, borderRadius: '50%', background: 'rgba(222,190,140,.55)', filter: 'blur(28px)', opacity: 0.55 * (1 - p) }} />;
      })}
    </AbsoluteFill>
  );
};

const PED: W[][] = (() => { const o: W[][] = []; for (const l of LIN) { const n = Math.ceil(l.w.length / 4), tam = Math.ceil(l.w.length / n); for (let i = 0; i < l.w.length; i += tam) o.push(l.w.slice(i, i + tam)); } return o; })();
const Letra: React.FC<{ t: number }> = ({ t }) => {
  if (t > FIM - 0.2) return null;
  let k = -1; for (let i = 0; i < PED.length; i++) if (t >= PED[i][0].s - 0.2) k = i;
  if (k < 0) return null;
  const p = PED[k], fim = Math.min(PED[k + 1]?.[0].s ?? 999, p[p.length - 1].s + 2.4) - 0.2;
  if (t > fim) return null;
  const o = Math.min(clamp((t - (p[0].s - 0.2)) / 0.15), clamp((fim + 0.15 - t) / 0.15));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, height: 300, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.5) 40%, rgba(0,0,0,.5))', opacity: o }} />
      <div style={{ position: 'absolute', left: 40, right: 40, top: 1510, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.15, WebkitTextStroke: '11px #2B1D14', paintOrder: 'stroke fill' }}>
        {p.map((w, j) => <span key={j} style={{ display: 'inline-block', margin: '0 12px', color: t >= w.s ? MUST : '#fff', transform: `scale(${t >= w.s && t < w.s + 0.22 ? 1.1 : 1})` }}>{w.w}</span>)}
      </div>
    </>
  );
};

/* título em letras de balão que entram uma a uma */
const Titulo: React.FC<{ t: number }> = ({ t }) => {
  if (t > 3.3) return null;
  const sai = clamp((3.3 - t) / 0.35);
  const letras = (s: string, d0: number, cor: string) => [...s].map((c, i) => {
    const at = d0 + i * 0.06;
    const k = pop(t, at, 0.3);
    return <span key={i} style={{ display: 'inline-block', color: cor, transform: `translateY(${(1 - k) * -60}px) scale(${k}) rotate(${(i % 2 ? 4 : -4) * (1 - k)}deg)`, opacity: t < at ? 0 : 1 }}>{c === ' ' ? '\u00A0' : c}</span>;
  });
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: sai, fontFamily: FONT, fontWeight: 900, WebkitTextStroke: '18px #2B1D14', paintOrder: 'stroke fill', textShadow: '0 10px 0 #2B1D14, 0 18px 30px rgba(0,0,0,.45)' }}>
      <div style={{ fontSize: 136, lineHeight: 1 }}>{letras('CADELA', 0.1, '#fff')}</div>
      <div style={{ fontSize: 150, lineHeight: 1 }}>{letras('BAIA', 0.5, MUST)}</div>
      <div style={{ marginTop: 14, fontSize: 42, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', opacity: clamp((t - 0.9) / 0.3) }}>Mano Lima</div>
    </div>
  );
};

export const Musica06: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < CENAS.length && CENAS[i + 1][0] <= t) i++;
  const k = clamp((t - CENAS[i][0]) / XF);
  const coro = false;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <Quadro t={t} i={i - 1} />}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}><Quadro t={t} i={i} /></AbsoluteFill>
      {t > 4.6 && <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />}
      {coro && <div style={{ position: 'absolute', left: 40, right: 40, top: 1510, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: MUST, WebkitTextStroke: '11px #2B1D14', paintOrder: 'stroke fill' }}>Eu te falei que o homem vinha…</div>}
      <Letra t={t} />
      {t >= FIM && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 360, textAlign: 'center', transform: `scale(${pop(t, FIM, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(43,29,20,.92)', borderRadius: 34, padding: '26px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.12 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>QUAL MÚSICA TU QUER</div>
            <div style={{ fontSize: 50 }}>VER ANIMADA?</div>
          </div>
        </div>
      )}
      <Audio src={staticFile('audio/m06_musica.mp3')} />
      <Sequence from={Math.round((FIM + 0.15) * FPS)} durationInFrames={Math.round(5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1} /></Sequence>
    </AbsoluteFill>
  );
};

void Img; void Titulo;

/* capa do Reels: a doma da égua tordilha (cena c01) com o título */
export const CapaM06: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <Img src={staticFile('img/musica06/c01.jpg')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(24px) brightness(.6)', transform: 'scale(1.15)' }} />
    <Img src={staticFile('img/musica06/c01.jpg')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.0) translateY(330px)' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(30,14,6,.85) 0%, rgba(30,14,6,.35) 30%, rgba(0,0,0,0) 46%, rgba(0,0,0,0) 74%, rgba(20,12,8,.75) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🎵 BAH, QUE MÚSICA!</span>
      <div style={{ marginTop: 36, fontSize: 160, lineHeight: 0.9, color: '#FFF4DC', WebkitTextStroke: '22px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 12px 0 #2B1D14' }}>CADELA<br /><span style={{ color: MUST }}>BAIA</span></div>
      <div style={{ marginTop: 26, fontSize: 44, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill' }}>“A minha doma é na base do iá-há!” 🐎</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1540, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>A MÚSICA GAÚCHA <span style={{ color: MUST }}>ANIMADA</span></span>
      <div style={{ marginTop: 18, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '6px #2B1D14', paintOrder: 'stroke fill' }}>homenagem ao Mano Lima</div>
    </div>
  </AbsoluteFill>
);
