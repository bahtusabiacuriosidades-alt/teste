import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, easeOut, kf, pop } from './lib';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { NoiteCauso } from './scenes/Causo';
import { ConfettiC } from './scenes/Inter';

/* Story: comemoração dos 1.000 seguidores (7/12/2026), 9 s animado + foto.
 * Noite no campo com fogo de chão (Domingo de Causo foi o vídeo que puxou os 1.000), a turma toda e fogos.
 * Áreas seguras: nada importante nos 250 px de cima nem nos 300 px de baixo. */
export const DURATION_S1000 = 9;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const HIT = 2.6; // contador chega em 1.000
const CORES = ['#FFC531', '#F4F4F4', '#C8553D', '#2BB3FF', '#6E9A45', '#F48FB1'];
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const fmt = (n: number) => (n >= 1000 ? '1.000' : String(n));

/* fogos de artifício: sobe um rastro, estoura e as faíscas caem apagando */
const FOGOS: [number, number, number, string][] = [
  // [instante, x, y, cor]
  [HIT, 200, 430, '#FFC531'], [HIT + 0.15, 880, 380, '#2BB3FF'], [HIT + 0.9, 560, 300, '#F48FB1'],
  [HIT + 1.6, 160, 560, '#6E9A45'], [HIT + 2.1, 900, 600, '#FFC531'], [HIT + 3.0, 330, 340, '#2BB3FF'],
  [HIT + 3.6, 760, 470, '#F48FB1'], [HIT + 4.4, 520, 380, '#FFC531'], [HIT + 5.0, 200, 480, '#F4F4F4'],
];
const Fogo: React.FC<{ t: number; at: number; x: number; y: number; cor: string }> = ({ t, at, x, y, cor }) => {
  const sobe = 0.55;
  const dt = t - (at - sobe);
  if (dt < 0 || dt > sobe + 2.2) return null;
  if (dt < sobe) {
    const k = easeOut(dt / sobe);
    const yy = 1500 + (y - 1500) * k;
    return <g><line x1={x} y1={yy + 60} x2={x} y2={yy} stroke="#FFE9A8" strokeWidth={5} strokeLinecap="round" opacity={0.8} /><circle cx={x} cy={yy} r={6} fill="#fff" /></g>;
  }
  const e = dt - sobe;
  const r = 150 * easeOut(clamp(e / 0.6));
  const op = 1 - clamp((e - 0.6) / 1.6);
  return (
    <g transform={`translate(${x},${y + 40 * e * e})`} opacity={op}>
      <circle r={r * 1.1} fill={cor} opacity={0.15 * (1 - clamp(e / 0.5))} filter="url(#s1kBlur)" />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const rr = r * (0.85 + 0.15 * (i % 3) / 2);
        return (
          <g key={i}>
            <line x1={Math.cos(a) * rr * 0.55} y1={Math.sin(a) * rr * 0.55} x2={Math.cos(a) * rr} y2={Math.sin(a) * rr} stroke={cor} strokeWidth={5} strokeLinecap="round" />
            <circle cx={Math.cos(a) * (rr + 10)} cy={Math.sin(a) * (rr + 10)} r={5} fill="#FFF8E0" />
          </g>
        );
      })}
    </g>
  );
};

export const Story1000: React.FC<{ still?: boolean }> = ({ still = false }) => {
  const frame = useCurrentFrame();
  const t = still ? 5.2 : frame / FPS;
  const n = Math.round(1000 * easeOut(clamp((t - 0.3) / (HIT - 0.3))));
  const punch = t > HIT && t < HIT + 0.35 ? 1 + 0.18 * Math.sin(((t - HIT) / 0.35) * Math.PI) : 1;
  const party = t > HIT;
  const hopL = party ? jump((t - HIT) % 1.1, 0, 0.45, 40) : 0;
  const hopP = party ? jump((t - HIT + 0.3) % 1.0, 0, 0.4, 110) : 0;
  const hopG = party ? jump((t - HIT + 0.65) % 1.05, 0, 0.42, 100) : 0;
  const hopC = party ? jump((t - HIT + 0.5) % 0.9, 0, 0.35, 110) : 0;
  const GROUND = 1630;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <defs>
          <linearGradient id="s1kGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.1" stopColor="#FFF1A8" />
            <stop offset="0.55" stopColor="#FFC531" />
            <stop offset="1" stopColor="#E07B00" />
          </linearGradient>
          <filter id="s1kSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
          <filter id="s1kBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
          <clipPath id="s1kCeu"><rect x={-700} y={-800} width={1400} height={620} /></clipPath>
        </defs>
        {/* cenário: chão sobe 268 px pra turma ficar acima da área segura de baixo */}
        <g transform="translate(0,-238)">
          <NoiteCauso t={t} cenario="campo" fogoX={470} fogo={1 + (party ? 0.25 * Math.sin(t * 9) : 0)} />
        </g>
        <rect width={1080} height={1920} fill="rgba(10,6,24,.2)" />
        {/* raios dourados atrás do número (só no céu, pra não cobrir a turma) */}
        <g transform={`translate(540,560) rotate(${t * 12})`} opacity={0.18 + 0.2 * clamp((t - HIT) / 0.3)} clipPath="url(#s1kCeu)">
          {Array.from({ length: 18 }).map((_, i) => (
            <path key={i} d="M0,0 L-60,-1100 L60,-1100 Z" fill="#FFE9A8" transform={`rotate(${i * 20})`} opacity={i % 2 ? 0.5 : 0.25} />
          ))}
        </g>
        {FOGOS.map(([at, x, y, c], i) => <Fogo key={i} t={t} at={at} x={x} y={y} cor={c} />)}
        {/* número */}
        <g transform={`translate(540,620) scale(${punch * (0.6 + 0.4 * easeOut(clamp(t / 0.4)))}) rotate(-4)`} filter="url(#s1kSh)">
          <text x={0} y={0} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={330} fill="#1A0A12" stroke="#1A0A12" strokeWidth={44} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-8}>{fmt(n)}</text>
          <text x={0} y={0} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={330} fill="url(#s1kGold)" stroke="#fff" strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-8}>{fmt(n)}</text>
        </g>
        {/* turma comemorando em volta do fogo */}
        <g transform={`translate(210,${GROUND}) scale(0.38)`}>
          <Lauro t={t} talk={party ? 0.6 + 0.4 * Math.abs(Math.sin(t * 7)) : 0.1} expr={party ? 'delight' : 'shock'} arm={party ? 'wave' : 'down'} armWobble={Math.sin(t * 9) * 12} cuiaRaise={party ? 1 : 0} hop={hopL / 0.38} />
        </g>
        <g transform={`translate(690,${GROUND}) scale(-0.36,0.36)`}>
          <Pia t={t} talk={party ? 0.7 : 0} expr={party ? 'laugh' : 'shock'} arms={party ? 'cheer' : 'down'} hop={hopP / 0.36} gaze={1} />
        </g>
        <g transform={`translate(830,${GROUND - 10 - hopC})`}><g transform="scale(0.44)"><CuscoSit t={t} chew={false} tiltHead={party ? Math.sin(t * 6) * 18 : 0} /></g></g>
        <g transform={`translate(965,${GROUND}) scale(-0.38,0.38)`}>
          <Guria t={t + 0.4} talk={party ? 0.7 : 0} expr={party ? 'laugh' : 'shock'} arms={party ? 'cheer' : 'down'} hop={hopG / 0.38} gaze={1} />
        </g>
        {party && <ConfettiC t={t} start={HIT} colors={CORES} cy={720} />}
        {party && <ConfettiC t={t} start={HIT + 2.8} colors={CORES} cy={780} />}
        {party && <ConfettiC t={t} start={HIT + 5.6} colors={CORES} cy={720} />}
      </svg>

      {/* selo */}
      <div style={{ position: 'absolute', top: 270, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(20,16,12,.9)', border: `3px solid ${MUST}`, borderRadius: 14, padding: '10px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#fff' }}>
          <span style={{ color: MUST }}>BAH, TU SABIA?</span> · 🎉 CHEGAMOS!
        </div>
      </div>
      <div style={{ position: 'absolute', top: 650, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', WebkitTextStroke: '14px #1A0A12', paintOrder: 'stroke fill', transform: `scale(${pop(t, 0.5, 0.3)}) rotate(-3deg)` }}>
        <div style={{ fontSize: 120 }}>SEGUIDORES!</div>
      </div>
      <div style={{ position: 'absolute', top: 805, left: 30, right: 30, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.1, transform: `scale(${pop(t, HIT + 0.2, 0.3)})` }}>
        <div style={{ fontSize: 50, color: MUST, WebkitTextStroke: '10px #1A0A12', paintOrder: 'stroke fill' }}>BAH, MUITO OBRIGADO, TCHÊ! ❤️</div>
        <div style={{ marginTop: 16, display: 'inline-block', background: 'rgba(20,16,12,.85)', borderRadius: 16, padding: '8px 20px', fontSize: 36, color: '#fff', opacity: clamp((t - HIT - 0.6) / 0.3) }}>
          O Lauro, o Piá, a Guria e o Cusco agradecem 🧉
        </div>
      </div>

      {!still && (
        <>
          <Audio src={staticFile('audio/v05_musica.mp3')} startFrom={Math.round(10 * FPS)} volume={(f) => kf(f / FPS, [[0, 0.5], [8.2, 0.5], [9, 0]])} />
          {Array.from({ length: 12 }).map((_, i) => (
            <Sequence key={i} from={Math.round((0.35 + i * 0.19) * FPS)} durationInFrames={FPS} layout="none"><Audio src={staticFile('sfx/tictac.wav')} volume={0.12} /></Sequence>
          ))}
          <Sequence from={0} durationInFrames={3 * FPS} layout="none"><Audio src={staticFile('sfx/riser.wav')} volume={0.25} /></Sequence>
          <Sequence from={Math.round(HIT * FPS)} durationInFrames={5 * FPS} layout="none"><Audio src={staticFile('sfx/boom.wav')} volume={0.4} /></Sequence>
          <Sequence from={Math.round(HIT * FPS)} durationInFrames={6 * FPS} layout="none"><Audio src={staticFile('sfx/aplauso.wav')} volume={0.45} /></Sequence>
          <Sequence from={Math.round((HIT + 0.6) * FPS)} durationInFrames={3 * FPS} layout="none"><Audio src={staticFile('sfx/latido_cusco2.wav')} volume={0.55} /></Sequence>
          {FOGOS.slice(2).map(([at], i) => (
            <Sequence key={'f' + i} from={Math.round(at * FPS)} durationInFrames={2 * FPS} layout="none"><Audio src={staticFile('sfx/fogo_puf.wav')} volume={0.3} /></Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};
