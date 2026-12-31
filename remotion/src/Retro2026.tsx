import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, kf } from './lib';
import { HUD } from './ui/Overlays';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { NatalWorld } from './scenes/Natal';
import { ConfettiC } from './scenes/Inter';
import R from './data/retro2026.json';

/* Retrospectiva 2026 + Feliz Ano Novo (31/12/2026). Falas: audio/retro2026 (flow ElevenLabs 1BMbWzWZuDqRoQ8OIDWL, 127 créditos).
 * Trechos de 1,1 s dos vídeos e das músicas do ano (public/video/retro2026/vids.mp4 e mus.mp4), capas da HQ, +2.000 seguidores
 * (único número confirmado) e a turma no pátio com fogos. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const SEG = R.seg;
const T_VID = 3.7, T_HQ = T_VID + R.vids.length * SEG, T_MUS = T_HQ + 7.2, T_NUM = T_MUS + R.mus.length * SEG, T_FIM = T_NUM + 4.9;
const F2 = T_FIM + 0.3; // fala "Três… dois… um… Feliz 2027"
const T_G = F2 + 7.3, T_P = T_G + 0.9, T_CARD = T_P + 1.6;
export const DURATION_RETRO = T_CARD + 4.2;
export const POPUPS_RETRO = [T_HQ + 1.0, T_CARD + 0.6];

const Tarja: React.FC<{ txt: string; k: number; y?: number; cor?: string }> = ({ txt, k, y = 1290, cor = MUST }) => (
  <div style={{ position: 'absolute', left: 0, top: y, transform: `translateX(${(1 - easeOut(k)) * -500}px)` }}>
    <div style={{ background: 'rgba(16,12,8,.9)', borderLeft: `14px solid ${cor}`, padding: '14px 30px 14px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 54, color: '#fff', letterSpacing: 1 }}>{txt}</div>
  </div>
);
const Cabeca: React.FC<{ txt: string; sub?: string; t: number; a: number }> = ({ txt, sub, t, a }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: FONT, fontWeight: 900, transform: `scale(${pop(t, a, 0.3)})` }}>
    <div style={{ display: 'inline-block', background: MUST, color: '#1A1208', border: '6px solid #1A1208', borderRadius: 24, padding: '8px 26px', fontSize: 50, transform: 'rotate(-2deg)' }}>{txt}</div>
    {sub && <div style={{ marginTop: 14, fontSize: 40, color: '#fff', WebkitTextStroke: '8px #1A1208', paintOrder: 'stroke fill' }}>{sub}</div>}
  </div>
);
const Fogos: React.FC<{ t: number; from: number; n?: number }> = ({ t, from, n = 7 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: n }).map((_, i) => {
      const per = 1.6 + (i % 3) * 0.3, t0 = from + i * 0.45;
      if (t < t0) return null;
      const p = ((t - t0) % per) / per;
      const cx = 140 + ((i * 263) % 800), cy = 260 + ((i * 137) % 520);
      const cor = ['#FFD23F', '#FF5A5A', '#7FD3FF', '#9BFF7F', '#FF9AE0', '#FFFFFF'][i % 6];
      const r = 40 + easeOut(p) * 190;
      return <g key={i} opacity={1 - p}>{Array.from({ length: 16 }).map((_, j) => { const an = (j / 16) * Math.PI * 2; return <line key={j} x1={cx + Math.cos(an) * r * 0.55} y1={cy + Math.sin(an) * r * 0.55 + p * 40} x2={cx + Math.cos(an) * r} y2={cy + Math.sin(an) * r + p * 60} stroke={cor} strokeWidth={6} strokeLinecap="round" />; })}<circle cx={cx} cy={cy} r={14 * (1 - p)} fill="#fff" /></g>;
    })}
  </svg>
);
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);

export const Retro2026: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const fala = (a: number, d: number) => (t > a && t < a + d ? 0.5 + 0.5 * Math.abs(Math.sin(t * 17)) : 0);
  const iv = Math.min(R.vids.length - 1, Math.floor((t - T_VID) / SEG));
  const im = Math.min(R.mus.length - 1, Math.floor((t - T_MUS) / SEG));
  const party = t > F2 + 2.6;
  const hopAll = (o: number) => (party ? jump((t - F2 + o) % 1.0, 0, 0.42, 100) : 0);
  const flashK = (a: number) => (t >= a && t < a + 0.15 ? 0.5 * (1 - (t - a) / 0.15) : 0);
  const cortes = [T_VID, ...R.vids.map((_, i) => T_VID + i * SEG), T_HQ, T_MUS, ...R.mus.map((_, i) => T_MUS + i * SEG), T_NUM, T_FIM, F2 + 2.64];
  const fl = Math.max(0, ...cortes.map(flashK));
  const nSeg = Math.round(2000 * easeOut(clamp((t - T_NUM - 0.2) / 2.2)));
  const bgVol = (f: number) => { const s = f / FPS; const voz = (s > 0.2 && s < 3.6) || (s > T_VID + 0.3 && s < T_VID + 10) || (s > T_HQ + 0.3 && s < T_HQ + 6.1) || (s > T_MUS + 0.3 && s < T_MUS + 3.5) || (s > T_NUM + 0.2 && s < T_NUM + 4.6) || (s > F2 && s < F2 + 7.2) || (s > T_G && s < T_P + 2.2); return (voz ? 0.13 : 0.32) * kf(s, [[0, 0], [0.4, 1], [DURATION_RETRO - 1.2, 1], [DURATION_RETRO, 0]]); };
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B1026' }}>
      {/* 1 · abertura e 6 · feliz ano novo: a turma no pátio à noite */}
      {(t < T_VID || t >= T_FIM) && (
        <AbsoluteFill>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
            <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
            <NatalWorld t={t} />
            <rect width={1080} height={1920} fill="rgba(8,10,40,.35)" />
            <g transform={`translate(${t < T_VID ? kf(t, [[0, 330], [1, 360]]) : 210},${1830 - hopAll(0) * (t >= T_FIM ? 1 : 0)}) scale(${t < T_VID ? 0.5 : 0.34})`}>
              <Lauro t={t} talk={fala(0.2, 3.3) + fala(F2, 7.1)} expr={party ? 'delight' : t < T_VID ? 'delight' : 'smile'} arm={party ? 'wave' : t < T_VID ? 'pointUp' : 'thumbsUp'} armWobble={Math.sin(t * 9) * (party ? 12 : 3)} cuiaRaise={party ? 1 : 0} hop={0} />
            </g>
            {t >= T_FIM && <>
              <g transform={`translate(560,${1830 - hopAll(0.15)}) scale(0.36)`}><Guria t={t} talk={fala(T_G, 2)} expr={party ? 'laugh' : 'smile'} arms={party ? 'cheer' : 'down'} gaze={1} /></g>
              <g transform={`translate(800,${1830 - hopAll(0.3)}) scale(-0.36,0.36)`}><Pia t={t} talk={fala(T_P, 2)} expr={party ? 'laugh' : 'smile'} arms={party ? 'cheer' : 'down'} gaze={1} /></g>
              <g transform={`translate(960,${1815 - hopAll(0.6)}) scale(0.46)`}><CuscoSit t={t} chew={false} tiltHead={party ? Math.sin(t * 6) * 18 : 0} /></g>
              {party && <ConfettiC t={t} start={F2 + 2.64} colors={['#FFD23F', '#FFFFFF', '#FF5A5A', '#7FD3FF', '#9BFF7F']} cy={700} />}
              {party && <ConfettiC t={t} start={F2 + 5.2} colors={['#FFD23F', '#FFFFFF', '#FF5A5A', '#7FD3FF', '#9BFF7F']} cy={760} />}
            </>}
          </svg>
          {t >= T_FIM && <Fogos t={t} from={F2 + 2.6} />}
        </AbsoluteFill>
      )}
      {t < T_VID && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ fontSize: 60, color: '#fff', WebkitTextStroke: '10px #1A1208', paintOrder: 'stroke fill', transform: `scale(${pop(t, 0.1, 0.3)})` }}>RETROSPECTIVA</div>
          <div style={{ fontSize: 260, lineHeight: 0.95, color: MUST, WebkitTextStroke: '24px #1A1208', paintOrder: 'stroke fill', transform: `scale(${pop(t, 0.4, 0.35)}) rotate(-3deg)`, textShadow: '0 0 60px rgba(255,200,60,.6)' }}>2026</div>
          <div style={{ fontSize: 44, color: '#FFF4DC', WebkitTextStroke: '8px #1A1208', paintOrder: 'stroke fill', opacity: clamp((t - 1.2) / 0.3) }}>do Bah, tu sabia? 🧉</div>
        </div>
      )}
      {/* 2 · os vídeos do ano */}
      {t >= T_VID && t < T_HQ && (
        <AbsoluteFill>
          <Sequence from={Math.round(T_VID * FPS)} layout="none"><OffthreadVideo muted src={staticFile('video/retro2026/vids.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + 0.06 * ((t - T_VID) % SEG) / SEG})` }} /></Sequence>
          <Cabeca txt="🎬 OS VÍDEOS DE 2026" t={t} a={T_VID} />
          <Tarja key={iv} txt={R.vids[Math.max(0, iv)]} k={clamp((t - T_VID - iv * SEG) / 0.2)} />
        </AbsoluteFill>
      )}
      {/* 3 · a HQ */}
      {t >= T_HQ && t < T_MUS && (
        <AbsoluteFill style={{ background: 'linear-gradient(180deg,#3B1F4D,#1A0F22)' }}>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = T_HQ + 0.5 + i * 0.42;
            if (t < a) return null;
            const k = pop(t, a, 0.25);
            const col = i % 3, row = Math.floor(i / 3);
            const x = 70 + col * 320, y = 520 + row * 300;
            return (
              <div key={i} style={{ position: 'absolute', left: x, top: y, width: 290, height: 270, transform: `scale(${k}) rotate(${(i % 2 ? 3 : -3)}deg)`, borderRadius: 16, overflow: 'hidden', border: '5px solid #1A1208', boxShadow: '0 8px 0 #1A1208', background: '#2A1A0E' }}>
                {i < 11 ? <Img src={staticFile(`img/retro2026/hq${i + 1}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, color: MUST, fontSize: 40, textAlign: 'center' }}>CAP. 12<br /><span style={{ fontSize: 30, color: '#fff' }}>O FINAL 🔥</span></div>}
                <div style={{ position: 'absolute', left: 8, top: 8, background: MUST, color: '#1A1208', borderRadius: 10, padding: '2px 10px', fontFamily: FONT, fontWeight: 900, fontSize: 24 }}>{i + 1}</div>
              </div>
            );
          })}
          <Cabeca txt="📖 RUMO AO RODEIO" sub="12 capítulos · vocês decidiram cada um" t={t} a={T_HQ} />
        </AbsoluteFill>
      )}
      {/* 4 · as músicas */}
      {t >= T_MUS && t < T_NUM && (
        <AbsoluteFill>
          <Sequence from={Math.round(T_MUS * FPS)} layout="none"><OffthreadVideo muted src={staticFile('video/retro2026/mus.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></Sequence>
          <Cabeca txt="🎵 BAH, QUE MÚSICA!" sub="os pedidos de vocês viraram desenho" t={t} a={T_MUS} />
          <Tarja key={'m' + im} txt={R.mus[Math.max(0, im)]} k={clamp((t - T_MUS - im * SEG) / 0.2)} />
        </AbsoluteFill>
      )}
      {/* 5 · +2.000 seguidores */}
      {t >= T_NUM && t < T_FIM && (
        <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #5A3A1C, #1A1006 70%)' }}>
          <svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform={`translate(540,760) rotate(${t * 14})`} opacity={0.4}>{Array.from({ length: 18 }).map((_, i) => <path key={i} d="M0,0 L-60,-1100 L60,-1100 Z" fill="#FFE9A8" transform={`rotate(${i * 20})`} opacity={i % 2 ? 0.5 : 0.25} />)}</g></svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
            <div style={{ fontSize: 250, color: MUST, WebkitTextStroke: '24px #1A1208', paintOrder: 'stroke fill', transform: 'rotate(-3deg)' }}>{nSeg >= 2000 ? '+' : ''}{nSeg.toLocaleString('pt-BR')}</div>
            <div style={{ fontSize: 100, color: '#fff', WebkitTextStroke: '14px #1A1208', paintOrder: 'stroke fill' }}>SEGUIDORES!</div>
            <div style={{ marginTop: 20, fontSize: 52, color: MUST, WebkitTextStroke: '9px #1A1208', paintOrder: 'stroke fill', opacity: clamp((t - T_NUM - 2.4) / 0.3) }}>BAH, MUITO OBRIGADO! ❤️</div>
          </div>
          {t > T_NUM + 2.4 && <svg width={1080} height={1920} style={{ position: 'absolute' }}><ConfettiC t={t} start={T_NUM + 2.4} colors={['#FFD23F', '#FFFFFF', '#FF5A5A', '#7FD3FF']} cy={760} /></svg>}
        </AbsoluteFill>
      )}
      {/* contagem e FELIZ 2027 */}
      {t >= F2 && t < T_CARD && (() => {
        const num = t < F2 + 0.9 ? '3' : t < F2 + 1.8 ? '2' : t < F2 + 2.6 ? '1' : null;
        const at = t < F2 + 0.9 ? F2 + 0.15 : t < F2 + 1.8 ? F2 + 0.95 : F2 + 1.82;
        return num ? (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 360, color: '#fff', WebkitTextStroke: '26px #1A1208', paintOrder: 'stroke fill', transform: `scale(${pop(t, at, 0.25)})` }}>{num}</div>
        ) : (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: FONT, fontWeight: 900, transform: `scale(${pop(t, F2 + 2.64, 0.35)}) rotate(-3deg)` }}>
            <div style={{ fontSize: 120, color: '#fff', WebkitTextStroke: '18px #1A1208', paintOrder: 'stroke fill' }}>FELIZ</div>
            <div style={{ fontSize: 250, lineHeight: 0.9, color: MUST, WebkitTextStroke: '24px #1A1208', paintOrder: 'stroke fill', textShadow: '0 0 60px rgba(255,200,60,.7)' }}>2027!</div>
          </div>
        );
      })()}
      {t >= T_CARD && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 380, textAlign: 'center', transform: `scale(${pop(t, T_CARD, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(43,29,20,.92)', borderRadius: 34, padding: '26px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.12 }}>
            <div style={{ fontSize: 60, color: MUST }}>FELIZ 2027! 🎆</div>
            <div style={{ fontSize: 46 }}>COMENTA 👇 O QUE TU QUER</div>
            <div style={{ fontSize: 46 }}>VER NO ANO QUE VEM?</div>
          </div>
        </div>
      )}
      {fl > 0 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: fl }} />}
      {((t >= T_HQ && t < T_MUS) || (t >= T_NUM && t < T_FIM)) && <HUD num="2026" cat="🎆 RETROSPECTIVA" />}
      {t > DURATION_RETRO - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_RETRO - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v20_musica.mp3')} volume={bgVol} />
      <Sequence from={Math.round(0.2 * FPS)} layout="none"><Audio src={staticFile('audio/retro_01_L.mp3')} /></Sequence>
      <Sequence from={Math.round((T_VID + 0.3) * FPS)} layout="none"><Audio src={staticFile('audio/retro_05_L_videos.mp3')} /></Sequence>
      <Sequence from={Math.round((T_HQ + 0.3) * FPS)} layout="none"><Audio src={staticFile('audio/retro_06_L_hq.mp3')} /></Sequence>
      <Sequence from={Math.round((T_MUS + 0.3) * FPS)} layout="none"><Audio src={staticFile('audio/retro_07_L_musicas.mp3')} /></Sequence>
      <Sequence from={Math.round((T_NUM + 0.2) * FPS)} layout="none"><Audio src={staticFile('audio/retro_08_L_seguidores.mp3')} /></Sequence>
      <Sequence from={Math.round(F2 * FPS)} layout="none"><Audio src={staticFile('audio/retro_02_L.mp3')} /></Sequence>
      <Sequence from={Math.round(T_G * FPS)} layout="none"><Audio src={staticFile('audio/retro_03_G.mp3')} /></Sequence>
      <Sequence from={Math.round(T_P * FPS)} layout="none"><Audio src={staticFile('audio/retro_04_P.mp3')} /></Sequence>
      {[['whoosh', T_VID], ['whoosh', T_HQ], ['whoosh', T_MUS], ['riser', T_NUM], ['aplauso', T_NUM + 2.4], ['boom', F2 + 2.64], ['aplauso', F2 + 2.64], ['latido_cusco2', T_P + 1.4], ...Array.from({ length: 6 }).map((_, i) => ['boom', F2 + 3.4 + i * 0.7] as [string, number])].map(([n, a], i) => (
        <Sequence key={i} from={Math.round((a as number) * FPS)} durationInFrames={4 * FPS} layout="none"><Audio src={staticFile(`sfx/${n}.wav`)} volume={n === 'boom' ? 0.18 : 0.3} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
