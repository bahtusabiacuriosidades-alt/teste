import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { SerraWorld } from './scenes/Caxias';

/* Capa da série "Sexta das Cidades Gaúchas" (post 1080×1350; prop reel = 1080×1920).
 * Mesmo molde das outras capas de série, com a Serra de dia e ícones de cidade. */
const W = 1080;
const EMOJI = '"Noto Color Emoji", sans-serif';
const ICONES = ['📍', '⛪', '🍇', '🌊', '🏞️', '🏙️'];
const CORES = ['#1B7A3A', '#C62828', '#F9A825', '#1B7A3A', '#C62828', '#F9A825'];

const LAY = {
  reel: { H: 1920, selo: 320, serie: 410, t1: 560, t2: 690, t3: 855, ic: 1035, faixa: 1215, lauro: [215, 1915, 0.34], pia: [560, 1880, 0.4], guria: [860, 1882, 0.4], cusco: [410, 1875, 0.32] },
  post: { H: 1350, selo: 95, serie: 172, t1: 315, t2: 432, t3: 600, ic: 760, faixa: 918, lauro: [175, 1500, 0.3], pia: [545, 1470, 0.33], guria: [900, 1470, 0.33], cusco: [365, 1345, 0.27] },
};

export const CapaSerieCidades: React.FC<{ reel?: boolean }> = ({ reel = false }) => {
  const L = reel ? LAY.reel : LAY.post, H = L.H;
  const tr = (v: number[], flip = false) => `translate(${v[0]},${v[1]}) scale(${flip ? -v[2] : v[2]},${v[2]})`;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
        <defs>
          <filter id="cdSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
          <filter id="cdGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
          <linearGradient id="cdOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFF4B0" /><stop offset="0.55" stopColor="#FFC53A" /><stop offset="1" stopColor="#D9A021" /></linearGradient>
          <linearGradient id="cdEscuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(0,20,40,.55)" /><stop offset="0.4" stopColor="rgba(0,0,0,.1)" /><stop offset="0.75" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor="rgba(0,0,0,.4)" /></linearGradient>
          <radialGradient id="cdBadge" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#FFFDF5" /><stop offset="1" stopColor="#F1E2C2" /></radialGradient>
        </defs>
        <SerraWorld t={1} h={reel ? 1920 : 1700} />
        <rect width={W} height={H} fill="url(#cdEscuro)" />

        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform={`translate(540,${L.selo})`}>
            <rect x={-300} y={-56} width={600} height={84} rx={42} fill="rgba(20,16,12,.92)" stroke="#D9A021" strokeWidth={5} />
            <text x={0} y={0} fontSize={44} fill="#fff">BAH, TU SABIA?</text>
          </g>
          <g transform={`translate(540,${L.serie})`}>
            <text x={0} y={0} fontSize={34} fill="#FFE082" letterSpacing={10} stroke="#2A1200" strokeWidth={6} paintOrder="stroke">📍 SÉRIE 📍</text>
          </g>
          <g transform={`translate(540,${L.t1}) rotate(-3)`} filter="url(#cdSh)">
            <text x={0} y={0} fontSize={150} fill="#1A0A02" stroke="#1A0A02" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-3}>SEXTA</text>
            <text x={0} y={0} fontSize={150} fill="#fff" letterSpacing={-3}>SEXTA</text>
          </g>
          <g transform={`translate(540,${L.t2}) rotate(-3)`} filter="url(#cdSh)">
            <text x={0} y={0} fontSize={84} fill="#1A0A02" stroke="#1A0A02" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>DAS CIDADES</text>
            <text x={0} y={0} fontSize={84} fill="#fff" letterSpacing={-2}>DAS CIDADES</text>
          </g>
          <g transform={`translate(540,${L.t3}) rotate(-3)`} filter="url(#cdSh)">
            <text x={0} y={0} fontSize={145} fill="#FFC53A" stroke="#FFC53A" strokeWidth={16} filter="url(#cdGlow)" letterSpacing={-4} opacity={0.55}>GAÚCHAS</text>
            <text x={0} y={0} fontSize={145} fill="#1A0A02" stroke="#1A0A02" strokeWidth={36} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>GAÚCHAS</text>
            <text x={0} y={0} fontSize={145} fill="url(#cdOuro)" stroke="#fff" strokeWidth={5} paintOrder="stroke" letterSpacing={-4}>GAÚCHAS</text>
          </g>
        </g>

        {/* leque de ícones do RS (verde, vermelho e amarelo da bandeira) */}
        {ICONES.map((e, i) => {
          const x = 540 + (i - 2.5) * 168, y = L.ic + Math.abs(i - 2.5) * 16, a = (i - 2.5) * 8;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${a})`} filter="url(#cdSh)">
              <circle r={78} fill={CORES[i]} />
              <circle r={64} fill="url(#cdBadge)" />
              <text x={0} y={26} textAnchor="middle" fontFamily={EMOJI} fontSize={72}>{e}</text>
            </g>
          );
        })}

        <g transform={`translate(540,${L.faixa})`} filter="url(#cdSh)" textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <rect x={-455} y={-54} width={910} height={92} rx={46} fill="#D9A021" stroke="#fff" strokeWidth={5} />
          <text x={0} y={7} fontSize={35} fill="#1A1208">TODA SEXTA · A CIDADE MAIS VOTADA</text>
        </g>

        <g transform={tr(L.lauro)} filter="url(#cdSh)">
          <Lauro t={1.0} talk={0.8} expr="smile" arm="wave" shadow={false} />
        </g>
        <g transform={tr(L.pia)} filter="url(#cdSh)">
          <Pia t={1.4} talk={1} expr="laugh" arms="cheer" shadow={false} gaze={-0.6} />
        </g>
        <g transform={tr(L.guria, true)} filter="url(#cdSh)">
          <Guria t={1.2} talk={0.9} expr="smile" arms="present" shadow={false} gaze={1} />
        </g>
        <g transform={tr(L.cusco)} filter="url(#cdSh)">
          <CuscoSit t={0.4} chew={false} tiltHead={14} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
