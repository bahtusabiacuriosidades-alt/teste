import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { BanhadoWorld } from './scenes/PeixesNuvens';

/* Capa de Reels do #018 remasterizado: cai peixe do céu?! Chuva de peixe sobre o charco do Pampa. */
const RW = 1080, RH = 1920, F = 'Montserrat';

export const Reel18: React.FC = () => {
  const titulo = (txt: string, y: number, size: number, grad: string) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FFB020" stroke="#FFB020" strokeWidth={16} filter="url(#r18Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#0D2238" stroke="#0D2238" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={`url(#${grad})`} stroke="#0D2238" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#A9D6F0' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs /><GuriaDefs /><CuscoDefs />
        <defs>
          <filter id="r18Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.55" /></filter>
          <filter id="r18Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="r18W" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DDF0FF" /></linearGradient>
          <linearGradient id="r18Y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
        </defs>
        <BanhadoWorld t={1.7} chuva={0.8} agua={0} peixes={0} lavoura={0} sobrio={0} cava={0} pulo={-1} chovePeixe={1} />
        <g transform="translate(240,1910) scale(0.44)"><Lauro t={0.5} talk={0.5} expr="delight" arm="pointUp" /></g>
        <g transform="translate(720,1900) scale(0.45)"><CuscoSit t={0.3} chew={false} tiltHead={-20} paw={0} /></g>
        <g transform="translate(900,1915) scale(-0.44,0.44)"><Guria t={0.6} talk={0.6} expr="shock" arms="cheer" walk={0} hop={0} gaze={0.4} tilt={6} /></g>
        <g textAnchor="middle" fontFamily={F} fontWeight={900}>
          <g transform="translate(540,300)" filter="url(#r18Sh)">
            <rect x={-300} y={-58} width={600} height={86} rx={43} fill="#1E5A8C" stroke="#fff" strokeWidth={5} />
            <text x={0} y={2} fontSize={42} fill="#fff">CURIOSIDADE GAÚCHA</text>
          </g>
          <g transform="translate(540,470) rotate(-3)">
            {titulo('CAI PEIXE', 0, 150, 'r18W')}
            {titulo('DO CÉU?!', 165, 170, 'r18Y')}
          </g>
          <g transform="translate(700,1290) rotate(3)" filter="url(#r18Sh)">
            <rect x={-230} y={-62} width={460} height={110} rx={30} fill="rgba(10,30,50,.88)" stroke="#FFC22E" strokeWidth={5} />
            <text x={0} y={10} fontSize={46} fill="#fff">NO PAMPA, <tspan fill="#FFC22E">SIM!</tspan></text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
