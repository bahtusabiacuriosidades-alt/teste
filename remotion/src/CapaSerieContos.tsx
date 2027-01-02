import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { NoiteCauso } from './scenes/Causo';

/* Capa da série "Contos do Cusco" (lendas e causos do RS, à noite no fogo de chão).
 * Post 1080×1350; prop reel = 1080×1920. Mesmo molde das capas das outras séries. */
const W = 1080;
const LAY = {
  reel: { H: 1920, sceneH: 1920, selo: 320, serie: 410, t1: 590, t2: 700, t3: 900, faixa: 1080, lauro: [200, 1910, 0.36], pia: [700, 1880, 0.4], guria: [900, 1885, 0.4], cusco: [470, 1820, 0.62] },
  post: { H: 1350, sceneH: 1500, selo: 95, serie: 172, t1: 345, t2: 450, t3: 650, faixa: 815, lauro: [165, 1520, 0.32], pia: [690, 1490, 0.35], guria: [910, 1495, 0.35], cusco: [470, 1340, 0.56] },
};

export const CapaSerieContos: React.FC<{ reel?: boolean }> = ({ reel = false }) => {
  const L = reel ? LAY.reel : LAY.post, H = L.H;
  const tr = (v: number[], flip = false) => `translate(${v[0]},${v[1]}) scale(${flip ? -v[2] : v[2]},${v[2]})`;
  const titulo = (txt: string, size: number, grad: string) => (
    <>
      <text x={0} y={0} fontSize={size} fill="#FF6A1A" stroke="#FF6A1A" strokeWidth={16} filter="url(#ctGlow)" letterSpacing={-3} opacity={0.75}>{txt}</text>
      <text x={0} y={0} fontSize={size} fill="#0B0705" stroke="#0B0705" strokeWidth={size * 0.22} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-3}>{txt}</text>
      <text x={0} y={0} fontSize={size} fill={grad} stroke="#3A1400" strokeWidth={4} paintOrder="stroke" letterSpacing={-3}>{txt}</text>
    </>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
        <defs>
          <filter id="ctSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.7" /></filter>
          <filter id="ctGlow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="ctBranco" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#F3E3C0" /><stop offset="1" stopColor="#C9A66B" /></linearGradient>
          <linearGradient id="ctOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFF4B0" /><stop offset="0.5" stopColor="#FFC53A" /><stop offset="1" stopColor="#E0751A" /></linearGradient>
          <radialGradient id="ctVin" cx="50%" cy="55%" r="72%"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.8" /></radialGradient>
        </defs>
        <g transform={`translate(0,${H - L.sceneH})`}><NoiteCauso t={2.2} cenario="galpao" fogoX={540} h={L.sceneH} /></g>
        <rect width={W} height={H} fill="url(#ctVin)" />

        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform={`translate(540,${L.selo})`}>
            <rect x={-300} y={-56} width={600} height={84} rx={42} fill="rgba(20,12,8,.92)" stroke="#D9A021" strokeWidth={5} />
            <text x={0} y={0} fontSize={44} fill="#fff">BAH, TU SABIA?</text>
          </g>
          <g transform={`translate(540,${L.serie})`}>
            <text x={0} y={0} fontSize={34} fill="#FFE082" letterSpacing={10} stroke="#1A0A02" strokeWidth={6} paintOrder="stroke">🔥 SÉRIE 🔥</text>
          </g>
          <g transform={`translate(540,${L.t1}) rotate(-3)`} filter="url(#ctSh)">{titulo('CONTOS', 160, 'url(#ctBranco)')}</g>
          <g transform={`translate(540,${L.t2}) rotate(-3)`} filter="url(#ctSh)">{titulo('DO', 84, 'url(#ctBranco)')}</g>
          <g transform={`translate(540,${L.t3}) rotate(-3)`} filter="url(#ctSh)">{titulo('CUSCO', 200, 'url(#ctOuro)')}</g>
          <g transform={`translate(540,${L.faixa})`} filter="url(#ctSh)">
            <rect x={-455} y={-50} width={910} height={86} rx={43} fill="#D9A021" stroke="#fff" strokeWidth={5} />
            <text x={0} y={7} fontSize={35} fill="#1A1208">TODO DOMINGO · LENDAS E CAUSOS DO RS</text>
          </g>
        </g>

        <g transform={tr(L.lauro)} filter="url(#ctSh)"><Lauro t={1.0} talk={0.9} expr="squint" arm="wag" shadow={false} /></g>
        <g transform={tr(L.pia)} filter="url(#ctSh)"><Pia t={1.4} talk={1} expr="shock" arms="cross" shadow={false} gaze={-0.8} /></g>
        <g transform={tr(L.guria, true)} filter="url(#ctSh)"><Guria t={1.2} talk={1} expr="shock" arms="hips" shadow={false} gaze={1} /></g>
        {/* o Cusco morrendo de medo, tapando os olhos */}
        <g transform={tr(L.cusco)} filter="url(#ctSh)"><CuscoSit t={0.4} chew={false} paw={1} tiltHead={-10} /></g>
        {/* tremedeira */}
        <g transform={`translate(${L.cusco[0]},${L.cusco[1] - 190 * L.cusco[2] / 0.56})`} stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.9}>
          <path d="M-125,-40 q-14,14 0,28 q14,14 0,28" /><path d="M-150,-20 q-12,12 0,24" />
          <path d="M120,-60 q14,14 0,28 q-14,14 0,28" /><path d="M146,-40 q12,12 0,24" />
          <path d="M70,-120 q10,-18 20,0 q6,14 -10,22 q-16,-8 -10,-22 z" fill="#8FD3FF" stroke="#fff" strokeWidth={3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
