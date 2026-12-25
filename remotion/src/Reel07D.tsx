import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { SerraWorld } from './scenes/Caxias';

/* Capa de Reels do #007 remasterizado (25/12): Caxias do Sul já teve outro nome?
 * A placa verde CAXIAS DO SUL riscada e, atrás, a placa velha de madeira com "???" (o nome fica pro vídeo). */
const RW = 1080, RH = 1920;
const F = 'Montserrat';

export const Reel07D: React.FC = () => {
  const titulo = (txt: string, y: number, size: number, grad: string) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FFB020" stroke="#FFB020" strokeWidth={16} filter="url(#r7Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#1A0E05" stroke="#1A0E05" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={`url(#${grad})`} stroke="#3A1A00" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <defs>
          <filter id="r7Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
          <filter id="r7Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="r7W" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE7C2" /></linearGradient>
          <linearGradient id="r7Y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
          <radialGradient id="r7Vin" cx="50%" cy="55%" r="75%"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.65" /></radialGradient>
          <radialGradient id="r7Luz" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE58A" stopOpacity="0.8" /><stop offset="1" stopColor="#FF9A2A" stopOpacity="0" /></radialGradient>
        </defs>
        <SerraWorld t={1.2} />
        <rect width={RW} height={RH} fill="#2A1640" opacity={0.25} />
        <ellipse cx={540} cy={1060} rx={560} ry={420} fill="url(#r7Luz)" />
        {[...Array(16)].map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <path key={i} d={`M540,1060 L${540 + Math.cos(a - 0.05) * 1100},${1060 + Math.sin(a - 0.05) * 1100} L${540 + Math.cos(a + 0.05) * 1100},${1060 + Math.sin(a + 0.05) * 1100} Z`} fill="#FFD36A" opacity={0.09} />;
        })}
        {/* poste e placas */}
        <rect x={526} y={930} width={28} height={520} fill="#5A4030" />
        {/* placa velha de madeira, atrás e torta */}
        <g transform="translate(560,1000) rotate(6)" filter="url(#r7Sh)">
          <rect x={-330} y={-95} width={660} height={190} rx={10} fill="#9A6A3A" stroke="#5A3A20" strokeWidth={12} />
          {[-45, 0, 45].map((y) => <rect key={y} x={-320} y={y - 2} width={640} height={4} fill="#7A4E26" opacity={0.6} />)}
          <text x={0} y={48} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={140} fill="#2A1A0A" letterSpacing={18}>???</text>
        </g>
        {/* placa verde atual, riscada */}
        <g transform="translate(520,840) rotate(-5)" filter="url(#r7Sh)">
          <rect x={-310} y={-80} width={620} height={160} rx={22} fill="#1F6B3A" stroke="#fff" strokeWidth={10} />
          <text x={0} y={24} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={70} fill="#fff">CAXIAS DO SUL</text>
          <path d="M-290,30 L290,-20" stroke="#E53935" strokeWidth={22} strokeLinecap="round" />
        </g>
        <g transform="translate(205,1925) scale(0.46)">
          <Lauro t={0.5} talk={0.5} expr="delight" arm="pointUp" />
        </g>
        <g transform="translate(470,1905) scale(0.44)"><CuscoSit t={0.3} chew={false} tiltHead={-18} paw={0} /></g>
        <g transform="translate(860,1915) scale(-0.46,0.46)">
          <Pia t={0.4} talk={0.8} expr="shock" arms="shrug" walk={0} hop={0} gaze={1} tilt={-6} />
        </g>
        <rect width={RW} height={RH} fill="url(#r7Vin)" />
        {/* balão do Piá */}
        <g transform="translate(830,1240) rotate(4)" filter="url(#r7Sh)">
          <rect x={-190} y={-80} width={380} height={150} rx={56} fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} />
          <path d="M20,66 L70,160 L-60,70 Z" fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} strokeLinejoin="round" />
          <path d="M18,64 L-56,68" stroke="#FFF8E6" strokeWidth={12} />
          <text x={0} y={-8} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={46} fill="#C62828">COMO É</text>
          <text x={0} y={46} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={46} fill="#C62828">QUE É?!</text>
        </g>
        <g textAnchor="middle" fontFamily={F} fontWeight={900}>
          <g transform="translate(540,300)" filter="url(#r7Sh)">
            <rect x={-250} y={-58} width={500} height={86} rx={43} fill="#1F6B3A" stroke="#fff" strokeWidth={5} />
            <text x={0} y={2} fontSize={42} fill="#fff">SERRA GAÚCHA</text>
          </g>
          <g transform="translate(540,470) rotate(-2)">
            {titulo('CAXIAS JÁ TEVE', 0, 108, 'r7W')}
            {titulo('OUTRO NOME?!', 148, 118, 'r7Y')}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
