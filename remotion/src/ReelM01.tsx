import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { GuaibaWorld } from './scenes/Inter';
import { RSFlag } from './scenes/Farroupilha';

/* Capa do "Bah, que música!" #01 · Céu, Sol, Sul, Terra e Cor (Leonardo). */
const RW = 1080, RH = 1920, F = 'Montserrat';
export const ReelM01: React.FC = () => {
  const titulo = (txt: string, y: number, size: number, grad: string) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FFB020" stroke="#FFB020" strokeWidth={16} filter="url(#m1Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#0B1430" stroke="#0B1430" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={`url(#${grad})`} stroke="#0B1430" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
        <defs>
          <filter id="m1Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.55" /></filter>
          <filter id="m1Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="m1W" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE7C2" /></linearGradient>
          <linearGradient id="m1Y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
        </defs>
        <GuaibaWorld t={1.5} flags="rs" />
        <g transform="translate(250,1915) scale(0.44)"><Lauro t={0.5} talk={0.7} expr="delight" arm="wave" /></g>
        <g transform="translate(610,1905) scale(-0.42,0.42)"><Pia t={0.4} talk={0.6} expr="laugh" arms="cheer" walk={0} hop={0} gaze={0.5} tilt={-6} /></g>
        <g transform="translate(760,1895) scale(0.44)"><CuscoSit t={0.3} chew={false} tiltHead={-16} paw={0} /></g>
        <g transform="translate(930,1915) scale(-0.44,0.44)"><Guria t={0.6} talk={0.6} expr="laugh" arms="cheer" walk={0} hop={0} gaze={0.5} tilt={6} /></g>
        {[[470, 1330, -14], [1010, 1380, 10]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><rect x={-6} y={0} width={12} height={300} fill="#5A4030" /><g transform="translate(6,0)"><RSFlag t={1 + i} w={190} h={126} /></g></g>
        ))}
        <g textAnchor="middle" fontFamily={F} fontWeight={900}>
          <g transform="translate(540,300)" filter="url(#m1Sh)">
            <rect x={-290} y={-58} width={580} height={86} rx={43} fill="#C62828" stroke="#fff" strokeWidth={5} />
            <text x={0} y={2} fontSize={42} fill="#fff">🎵 BAH, QUE MÚSICA!</text>
          </g>
          <g transform="translate(540,480) rotate(-2)">
            {titulo('CÉU, SOL, SUL,', 0, 118, 'm1W')}
            {titulo('TERRA E COR', 140, 128, 'm1Y')}
          </g>
          <g transform="translate(540,740)" filter="url(#m1Sh)">
            <rect x={-270} y={-50} width={540} height={84} rx={24} fill="rgba(11,20,48,.88)" stroke="#FFC22E" strokeWidth={4} />
            <text x={0} y={8} fontSize={40} fill="#fff">Leonardo · ANIMADA</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
