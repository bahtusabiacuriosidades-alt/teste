import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { NoiteCauso } from './scenes/Causo';

/* Capa de Reels do #024 · Domingo de Causo: O Lunar de Sepé. O Cruzeiro do Sul dourado sobre as ruínas das Missões. */
const RW = 1080, RH = 1920, F = 'Montserrat';

export const Reel24: React.FC = () => {
  const titulo = (txt: string, y: number, size: number, grad: string) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FFB020" stroke="#FFB020" strokeWidth={16} filter="url(#r24Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#0A0A1A" stroke="#0A0A1A" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={`url(#${grad})`} stroke="#3A1A00" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
        <defs>
          <filter id="r24Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
          <filter id="r24Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="r24W" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E6ECFF" /></linearGradient>
          <linearGradient id="r24Y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
        </defs>
        <g transform="translate(-40,340) scale(1.08)">
          <NoiteCauso t={2.2} fogo={1} fogoX={500} cenario="missoes" cruzeiro={1} />
        </g>
        <g transform="translate(190,1920) scale(0.42)"><Lauro t={0.5} talk={0.4} expr="delight" arm="pointUp" /></g>
        <g transform="translate(700,1910) scale(-0.42,0.42)"><Pia t={0.4} talk={0.6} expr="shock" arms="present" walk={0} hop={0} gaze={0.4} tilt={-6} /></g>
        <g transform="translate(830,1900) scale(0.42)"><CuscoSit t={0.3} chew={false} tiltHead={-14} paw={1} /></g>
        <g transform="translate(985,1915) scale(-0.44,0.44)"><Guria t={0.6} talk={0.4} expr="shock" arms="present" walk={0} hop={0} gaze={0.4} tilt={6} /></g>
        <g textAnchor="middle" fontFamily={F} fontWeight={900}>
          <g transform="translate(540,300)" filter="url(#r24Sh)">
            <rect x={-280} y={-58} width={560} height={86} rx={43} fill="#B4361E" stroke="#fff" strokeWidth={5} />
            <text x={0} y={2} fontSize={42} fill="#fff">DOMINGO DE CAUSO</text>
          </g>
          <g transform="translate(540,450) rotate(-2)">
            {titulo('O LUNAR', 0, 128, 'r24W')}
            {titulo('DE SEPÉ', 140, 150, 'r24Y')}
          </g>
          <g transform="translate(650,1330) rotate(2)" filter="url(#r24Sh)">
            <rect x={-260} y={-62} width={520} height={110} rx={30} fill="rgba(10,12,30,.88)" stroke="#FFC22E" strokeWidth={5} />
            <text x={0} y={10} fontSize={46} fill="#fff">VIROU ESTRELA? <tspan fill="#FFC22E">✦</tspan></text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
