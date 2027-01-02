import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { Noel, GorroCusco } from './scenes/Natal';
import { CeiaWorld, PilhaLouca, PIA, LAREIRA } from './scenes/Natal23';

/* Capa do #023 especial de Natal: o Papai Noel chegando pela lareira, atrasado, e a louça esperando por ele. */
const W = 1080, H = 1920;
export const Reel23: React.FC = () => {
  const tit = (txt: string, y: number, size: number, fill: string, glow = '#FFB020') => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill={glow} stroke={glow} strokeWidth={14} filter="url(#c23Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#1A0608" stroke="#1A0608" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={fill} stroke="#3A0A10" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
        <defs>
          <filter id="c23Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.65" /></filter>
          <filter id="c23Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="c23W" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE3E3" /></linearGradient>
          <linearGradient id="c23Y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
          <radialGradient id="c23Vin" cx="50%" cy="55%" r="75%"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.7" /></radialGradient>
        </defs>
        {/* cena: um pouco ampliada pra caber o título em cima */}
        <g transform="translate(43,161) scale(0.92)">
          <CeiaWorld t={2.2} fogo={0} />
          <g transform={`translate(${PIA.x},${PIA.y + 4}) scale(0.62)`}><PilhaLouca t={2.2} k={1} sujaOnly /></g>
          {/* fuligem na boca da lareira */}
          {Array.from({ length: 9 }).map((_, k) => {
            const a = (k / 9) * Math.PI * 2;
            return <circle key={k} cx={LAREIRA.x + Math.cos(a) * 110} cy={LAREIRA.y - 150 + Math.sin(a) * 60} r={70} fill="#5D5552" opacity={0.55} />;
          })}
          <g transform="translate(1005,1868) scale(0.92)"><Noel t={0.3} roupa={1} suor={1} leque={false} /></g>
          <g transform="translate(210,1868) scale(0.38)"><Lauro t={0.5} talk={0.7} expr="laugh" arm="pointSide" gorro /></g>
          <g transform="translate(410,1858) scale(0.45)"><CuscoSit t={0.3} chew={false} tiltHead={-16} paw={0} /><GorroCusco tilt={-16} /></g>
          <g transform="translate(600,1868) scale(-0.4,0.4)"><Pia t={0.4} talk={1} expr="shock" arms="shrug" walk={0} hop={0} gaze={1} tilt={-6} gorro /></g>
          <g transform="translate(790,1868) scale(-0.4,0.4)"><Guria t={0.6} talk={0.6} expr="laugh" arms="cheer" walk={0} hop={0} gaze={1} tilt={6} gorro /></g>
        </g>
        <rect width={W} height={H} fill="url(#c23Vin)" />
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,250)" filter="url(#c23Sh)">
            <rect x={-260} y={-46} width={520} height={70} rx={35} fill="#C62828" stroke="#fff" strokeWidth={5} />
            <text x={0} y={2} fontSize={36} fill="#fff">ESPECIAL DE NATAL</text>
          </g>
          <g transform="translate(540,410) rotate(-2)">
            {tit('ATRASOU NA CEIA?', 0, 96, 'url(#c23W)')}
            {tit('LAVA A LOUÇA!', 130, 124, 'url(#c23Y)')}
          </g>
          {/* balão do Lauro */}
          <g transform="translate(330,1080) rotate(-4)" filter="url(#c23Sh)">
            <rect x={-230} y={-70} width={460} height={130} rx={50} fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} />
            <path d="M-60,56 L-110,150 L10,58 Z" fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} strokeLinejoin="round" />
            <path d="M-58,54 L6,56" stroke="#FFF8E6" strokeWidth={12} />
            <text x={0} y={-6} fontSize={40} fill="#C62828">ATÉ O</text>
            <text x={0} y={40} fontSize={40} fill="#C62828">PAPAI NOEL!</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
