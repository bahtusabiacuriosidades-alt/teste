import React from 'react';
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop } from './lib';
import { HUD } from './ui/Overlays';
import TL from './data/m08/timeline.json';

/* "Bah, que música!" #08 · Do Fundo da Grota (composição Antonio Cesar Pereira Jacques, gravação Baitaca) · pedido do @jose.hoffmann.969.
 * Imagens do Muse animadas no Grok pelo usuário (public/video/grok08/abertura, c01..c11). O gaúcho é uma homenagem ao Baitaca.
 * Corte: a fala do começo ("…saído do fundo da grota") com o título + a 1ª estrofe + o refrão (~52 s). */
type W = { w: string; s: number };
const LIN = TL.linhas as { s: number; e: number; w: W[] }[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const L = (i: number) => LIN[i].s;
const FIM = TL.dur - 0.5;
export const DURATION_M08 = FIM + 5.2;
export const POPUPS_M08 = [22.5, FIM + 0.5];

type Cena = [number, string, number, number];
const CENAS: Cena[] = [
  [0, 'c05', 1.06, 1.0], // "Matando ao pé do braseiro, contando causos e anedota…"
  [7.0, 'abertura', 1.0, 1.03], // o título cai enquanto ele diz "…saído do fundo da grota"
  [17.0, 'c01', 1.0, 1.05],
  [L(2) - 0.3, 'c02', 1.04, 1.0],
  [L(4) - 0.3, 'c03', 1.0, 1.05],
  [L(6) - 0.3, 'c04', 1.05, 1.0],
  [L(8) - 0.3, 'c05', 1.0, 1.05],
  [L(10) - 0.3, 'c06', 1.05, 1.0],
  [L(11) - 0.3, 'c07', 1.0, 1.05],
  [L(13) - 0.3, 'c08', 1.05, 1.0],
  [L(14) - 0.3, 'c09', 1.0, 1.05],
  [L(15) - 0.3, 'c10', 1.05, 1.0],
  [L(16) - 0.3, 'c11', 1.0, 1.06],
];
const XF = 0.35;
const Quadro: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const [a, v, z0, z1] = CENAS[i];
  const b = CENAS[i + 1]?.[0] ?? DURATION_M08;
  const k = clamp((t - a) / (b - a));
  const z = z0 + (z1 - z0) * k;
  const tranco = LIN.some((l) => t >= l.s && t < l.s + 0.12) ? 1.012 : 1;
  const rate = Math.min(1, 6.0 / Math.max(0.1, b - a + XF));
  const st: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z * tranco})`, transformOrigin: '50% 55%' };
  if (v === 'c02') {
    /* sincronia da boca: no vídeo do Grok ele canta "Por isso é que eu canto assim" em 0,0–2,96 s e "Pra relembrar meu passado" em 5,0–7,94 s;
       aqui cada verso é encaixado no tempo do canto do Baitaca (a pausa do meio sai) */
    const V1 = L(2), V1e = L(3) - 0.08, V2 = L(3), V2e = LIN[3].e;
    const r1 = 2.96 / (V1e - V1), r2 = (7.94 - 5.0) / (V2e - V2);
    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <Sequence from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round((V1 - a) * FPS))} layout="none"><Freeze frame={0}><OffthreadVideo muted src={staticFile('video/grok08/c02.mp4')} style={st} /></Freeze></Sequence>
        <Sequence from={Math.round(V1 * FPS)} durationInFrames={Math.round((V2 - V1) * FPS)} layout="none"><OffthreadVideo muted src={staticFile('video/grok08/c02.mp4')} playbackRate={r1} style={st} /></Sequence>
        <Sequence from={Math.round(V2 * FPS)} layout="none"><OffthreadVideo muted src={staticFile('video/grok08/c02.mp4')} startFrom={Math.round(5.0 * FPS)} playbackRate={r2} style={st} /></Sequence>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Sequence from={Math.round(a * FPS)} layout="none">
        <OffthreadVideo muted src={staticFile(`video/grok08/${v}.mp4`)} playbackRate={v === 'abertura' || v === 'c01' || v === 'c02' ? Math.min(1, 10.0 / Math.max(0.1, b - a + XF)) : rate} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z * tranco})`, transformOrigin: '50% 55%' }} />
      </Sequence>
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

export const Musica08: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < CENAS.length && CENAS[i + 1][0] <= t) i++;
  const k = clamp((t - CENAS[i][0]) / XF);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <Quadro t={t} i={i - 1} />}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}><Quadro t={t} i={i} /></AbsoluteFill>
      {t > 17.0 && <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />}
      {t > 17.6 && t < 22.0 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 300, opacity: Math.min(clamp((t - 17.6) / 0.25), clamp((22.0 - t) / 0.3)), transform: `scale(${pop(t, 17.6, 0.3) * 0.92}) rotate(-1.5deg)` }}>
          <div style={{ textAlign: 'center', marginBottom: 10 }}><span style={{ background: MUST, color: '#2B1D14', border: '5px solid #2B1D14', borderRadius: 30, padding: '6px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 36 }}>🎵 PEDIDO DO @jose.hoffmann.969</span></div>
          <div style={{ borderRadius: 26, overflow: 'hidden', border: '5px solid #2B1D14', boxShadow: '7px 8px 0 #2B1D14' }}><Img src={staticFile('img/stories/pedido_m08/jose.png')} style={{ width: '100%', display: 'block' }} /></div>
        </div>
      )}
      {t > 0.6 && t < 6.6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', opacity: Math.min(clamp((t - 0.6) / 0.3), clamp((6.6 - t) / 0.3)), fontFamily: FONT, fontWeight: 900 }}>
          <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.88)', border: `5px solid ${MUST}`, borderRadius: 24, padding: '10px 24px', fontSize: 36, color: '#fff' }}>🎤 Baitaca · <span style={{ color: MUST }}>Do Fundo da Grota</span></span>
        </div>
      )}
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
      <Audio src={staticFile('audio/m08_musica.mp3')} />
      <Sequence from={Math.round((FIM + 0.15) * FPS)} durationInFrames={Math.round(5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1} /></Sequence>
    </AbsoluteFill>
  );
};

/* capa do Reels: o gaúcho (homenagem ao Baitaca) tocando violão na varanda, com o título */
export const CapaM08: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <Img src={staticFile('img/musica08/c02.jpg')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(24px) brightness(.6)', transform: 'scale(1.15)' }} />
    <Img src={staticFile('img/musica08/c02.jpg')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.0) translateY(300px)' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(30,14,6,.88) 0%, rgba(30,14,6,.4) 30%, rgba(0,0,0,0) 46%, rgba(0,0,0,0) 76%, rgba(20,12,8,.75) 100%)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🎵 BAH, QUE MÚSICA!</span>
      <div style={{ marginTop: 36, fontSize: 150, lineHeight: 0.9, color: '#FFF4DC', WebkitTextStroke: '22px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 12px 0 #2B1D14' }}>DO FUNDO<br /><span style={{ color: MUST }}>DA GROTA</span></div>
      <div style={{ marginTop: 26, fontSize: 44, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill' }}>“Fui criado na campanha…” 🤠</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1540, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>A MÚSICA GAÚCHA <span style={{ color: MUST }}>ANIMADA</span></span>
      <div style={{ marginTop: 18, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '6px #2B1D14', paintOrder: 'stroke fill' }}>homenagem ao Baitaca · pedido do @jose.hoffmann.969</div>
    </div>
  </AbsoluteFill>
);
