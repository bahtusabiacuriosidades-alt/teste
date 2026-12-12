import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { GuaibaWorld } from './scenes/Inter';

/* Capa da série "Segunda da Curiosidade Gaúcha" (post 1080×1350; prop reel = 1080×1920).
 * Mesmo molde da capa da Quarta do Futebol, com pôr do sol e ícones do RS no lugar das camisas. */
const W = 1080;
const EMOJI = '"Noto Color Emoji", sans-serif';
const ICONES = ['🧉', '🐎', '🔥', '🥩', '🗺️', '❓'];
const CORES = ['#1B7A3A', '#C62828', '#F9A825', '#1B7A3A', '#C62828', '#F9A825'];

const LAY = {
  reel: { H: 1920, selo: 320, serie: 410, t1: 560, t2: 690, t3: 855, ic: 1035, faixa: 1215, lauro: [215, 1915, 0.34], pia: [560, 1880, 0.4], guria: [860, 1882, 0.4], cusco: [410, 1875, 0.32] },
  post: { H: 1350, selo: 95, serie: 172, t1: 315, t2: 432, t3: 600, ic: 760, faixa: 918, lauro: [175, 1500, 0.3], pia: [545, 1470, 0.33], guria: [900, 1470, 0.33], cusco: [365, 1345, 0.27] },
};

export const CapaSerieCuriosidades: React.FC<{ reel?: boolean }> = ({ reel = false }) => {
  const L = reel ? LAY.reel : LAY.post, H = L.H;
  const tr = (v: number[], flip = false) => `translate(${v[0]},${v[1]}) scale(${flip ? -v[2] : v[2]},${v[2]})`;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
        <defs>
          <filter id="ccSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
          <filter id="ccGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
          <linearGradient id="ccOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFF4B0" /><stop offset="0.55" stopColor="#FFC53A" /><stop offset="1" stopColor="#D9A021" /></linearGradient>
          <linearGradient id="ccEscuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(30,8,0,.55)" /><stop offset="0.4" stopColor="rgba(0,0,0,.1)" /><stop offset="0.75" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor="rgba(0,0,0,.4)" /></linearGradient>
          <radialGradient id="ccBadge" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#FFFDF5" /><stop offset="1" stopColor="#F1E2C2" /></radialGradient>
        </defs>
        <GuaibaWorld t={1} flags="rs" h={reel ? 1920 : 1700} />
        <rect width={W} height={H} fill="url(#ccEscuro)" />

        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform={`translate(540,${L.selo})`}>
            <rect x={-300} y={-56} width={600} height={84} rx={42} fill="rgba(20,16,12,.92)" stroke="#D9A021" strokeWidth={5} />
            <text x={0} y={0} fontSize={44} fill="#fff">BAH, TU SABIA?</text>
          </g>
          <g transform={`translate(540,${L.serie})`}>
            <text x={0} y={0} fontSize={34} fill="#FFE082" letterSpacing={10} stroke="#2A1200" strokeWidth={6} paintOrder="stroke">🤠 SÉRIE 🤠</text>
          </g>
          <g transform={`translate(540,${L.t1}) rotate(-3)`} filter="url(#ccSh)">
            <text x={0} y={0} fontSize={150} fill="#1A0A02" stroke="#1A0A02" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-3}>SEGUNDA</text>
            <text x={0} y={0} fontSize={150} fill="#fff" letterSpacing={-3}>SEGUNDA</text>
          </g>
          <g transform={`translate(540,${L.t2}) rotate(-3)`} filter="url(#ccSh)">
            <text x={0} y={0} fontSize={84} fill="#1A0A02" stroke="#1A0A02" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>DA CURIOSIDADE</text>
            <text x={0} y={0} fontSize={84} fill="#fff" letterSpacing={-2}>DA CURIOSIDADE</text>
          </g>
          <g transform={`translate(540,${L.t3}) rotate(-3)`} filter="url(#ccSh)">
            <text x={0} y={0} fontSize={160} fill="#FFC53A" stroke="#FFC53A" strokeWidth={16} filter="url(#ccGlow)" letterSpacing={-4} opacity={0.55}>GAÚCHA</text>
            <text x={0} y={0} fontSize={160} fill="#1A0A02" stroke="#1A0A02" strokeWidth={36} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>GAÚCHA</text>
            <text x={0} y={0} fontSize={160} fill="url(#ccOuro)" stroke="#fff" strokeWidth={5} paintOrder="stroke" letterSpacing={-4}>GAÚCHA</text>
          </g>
        </g>

        {/* leque de ícones do RS (verde, vermelho e amarelo da bandeira) */}
        {ICONES.map((e, i) => {
          const x = 540 + (i - 2.5) * 168, y = L.ic + Math.abs(i - 2.5) * 16, a = (i - 2.5) * 8;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${a})`} filter="url(#ccSh)">
              <circle r={78} fill={CORES[i]} />
              <circle r={64} fill="url(#ccBadge)" />
              <text x={0} y={26} textAnchor="middle" fontFamily={EMOJI} fontSize={72}>{e}</text>
            </g>
          );
        })}

        <g transform={`translate(540,${L.faixa})`} filter="url(#ccSh)" textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <rect x={-455} y={-54} width={910} height={92} rx={46} fill="#D9A021" stroke="#fff" strokeWidth={5} />
          <text x={0} y={7} fontSize={35} fill="#1A1208">TODA SEGUNDA · UMA CURIOSIDADE DO RS</text>
        </g>

        <g transform={tr(L.lauro)} filter="url(#ccSh)">
          <Lauro t={1.0} talk={0.8} expr="delight" arm="pointUp" shadow={false} />
        </g>
        <g transform={tr(L.pia)} filter="url(#ccSh)">
          <Pia t={1.4} talk={1} expr="shock" arms="shrug" shadow={false} gaze={-0.6} />
        </g>
        <g transform={tr(L.guria, true)} filter="url(#ccSh)">
          <Guria t={1.2} talk={0.9} expr="smile" arms="present" shadow={false} gaze={1} />
        </g>
        <g transform={tr(L.cusco)} filter="url(#ccSh)">
          <CuscoSit t={0.4} chew={false} tiltHead={14} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
