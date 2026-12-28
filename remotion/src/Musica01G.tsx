import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, easeInOut } from './lib';
import { HUD, SeloCusco } from './ui/Overlays';
import { Letra, CENAS, CARD, SELO, DURATION_M01B } from './Musica01B';

/* "Bah, que música!" #01 · Céu, Sol, Sul · VERSÃO GROK (28/12/2026): as 16 cenas animadas pelo usuário no Grok
   (public/video/grok01/cNN.mp4, 6 s cada, a partir das imagens do Muse), no tempo de cada verso, com a letra e um
   jogo de câmera leve por cima. Cena mais longa que o vídeo: o vídeo roda mais devagar (até 0,5x). */
const VID = 6.0, XF = 0.35;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
// o fim (133,2 s em diante) tem 22 s: dois trechos pra o vídeo não ficar lento demais; o card final passa sobre o pôr do sol (c05)
const ROT: [number, number][] = [...CENAS.filter((c) => c[0] < 133).map((c) => [c[0], c[1]] as [number, number]), [133.2, 15], [144.2, 5]];
const CAM: [number, number, number, number][] = [[1.0, 1.08, 0, 20], [1.08, 1.0, 0, 0], [1.03, 1.1, 20, -20], [1.1, 1.03, -20, 20]];

const Cena: React.FC<{ k: number; a: number; dur: number }> = ({ k, a, dur }) => {
  const lt = useCurrentFrame() / FPS;
  const rate = Math.max(0.5, Math.min(1, VID / dur));
  const [z0, z1, x0, x1] = CAM[k % CAM.length];
  const e = easeInOut(clamp(lt / dur));
  return (
    <AbsoluteFill style={{ opacity: k === 0 ? 1 : clamp(lt / XF), overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${x0 + (x1 - x0) * e}px,0) scale(${z0 + (z1 - z0) * e})` }}>
        <OffthreadVideo src={staticFile(`video/grok01/c${String(ROT[k][1]).padStart(2, '0')}.mp4`)} muted playbackRate={rate} style={{ width: 1080, height: 1920, objectFit: 'cover' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
  void a;
};

export const Musica01G: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {ROT.map(([a], k) => {
        const b = ROT[k + 1]?.[0] ?? DURATION_M01B;
        const dur = b - a + (k + 1 < ROT.length ? XF : 0);
        return <Sequence key={k} from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round(dur * FPS))}><Cena k={k} a={a} dur={dur} /></Sequence>;
      })}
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
