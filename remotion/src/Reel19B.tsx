import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { CORES_CAXIAS, GRENA, AZUL_CX } from './scenes/CaxiasFut';

/* Capa do #019 v2: Tite meteu 3 a 0 no Grêmio do Ronaldinho numa final. Clubes só por nome e cores. */
const W = 1080, H = 1920;
export const Reel19B: React.FC = () => {
  const tit = (txt: string, y: number, size: number, fill: string, glow = '#FFB020') => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill={glow} stroke={glow} strokeWidth={14} filter="url(#c19Glow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill="#140608" stroke="#140608" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={fill} stroke="#3A0A10" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LauroDefs /><PiaDefs /><CuscoDefs />
        <defs>
          <filter id="c19Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.65" /></filter>
          <filter id="c19Glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="18" /></filter>
          <linearGradient id="c19W" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE3E3" /></linearGradient>
          <linearGradient id="c19Y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
          <radialGradient id="c19Luz" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE58A" stopOpacity="0.8" /><stop offset="0.5" stopColor="#B0203A" stopOpacity="0.45" /><stop offset="1" stopColor="#7B1E2B" stopOpacity="0" /></radialGradient>
          <radialGradient id="c19Vin" cx="50%" cy="50%" r="75%"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.75" /></radialGradient>
        </defs>
        <EstadioWorld t={1.2} cores={CORES_CAXIAS} noite={1} bandeiras={[[GRENA, '#FFFFFF', GRENA], [AZUL_CX, '#FFFFFF', GRENA]]} />
        <rect width={W} height={H} fill="#2A0610" opacity={0.45} />
        <ellipse cx={540} cy={820} rx={700} ry={640} fill="url(#c19Luz)" />
        {[...Array(18)].map((_, i) => {
          const a = (i / 18) * Math.PI * 2;
          return <path key={i} d={`M540,820 L${540 + Math.cos(a - 0.05) * 1200},${820 + Math.sin(a - 0.05) * 1200} L${540 + Math.cos(a + 0.05) * 1200},${820 + Math.sin(a + 0.05) * 1200} Z`} fill="#FFD36A" opacity={0.09} />;
        })}
        <rect width={W} height={H} fill="url(#c19Vin)" />
        {/* personagens */}
        <g transform="translate(250,2010) scale(0.46)"><Lauro t={0.5} talk={0.6} expr="laugh" arm="thumbsUp" /></g>
        <g transform="translate(600,1890) scale(0.4)"><CuscoSit t={0.3} chew={false} tiltHead={-16} paw={0} /></g>
        <g transform="translate(860,1915) scale(-0.48,0.48)"><Pia t={0.4} talk={1} expr="shock" arms="shrug" walk={0} hop={0} gaze={1} tilt={-6} /></g>
        {/* balão do Piá */}
        <g transform="translate(800,1290) rotate(6)" filter="url(#c19Sh)">
          <rect x={-170} y={-70} width={340} height={130} rx={50} fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} />
          <path d="M20,56 L60,150 L-40,60 Z" fill="#FFF8E6" stroke="#1A0A04" strokeWidth={7} strokeLinejoin="round" />
          <path d="M18,54 L-36,58" stroke="#FFF8E6" strokeWidth={12} />
          <text x={0} y={16} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill={GRENA}>MENTIRA!</text>
        </g>
        <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
          <g transform="translate(540,250)" filter="url(#c19Sh)">
            <rect x={-250} y={-44} width={500} height={66} rx={33} fill="#1A0A04" stroke="#FFC22E" strokeWidth={4} />
            <text x={0} y={2} fontSize={34} fill="#FFC22E">FINAL DO GAUCHÃO 2000</text>
          </g>
          <g transform="translate(540,410) rotate(-3)" filter="url(#c19Sh)">
            <rect x={-420} y={-110} width={840} height={190} rx={34} fill={GRENA} stroke="#fff" strokeWidth={10} />
            <rect x={-420} y={36} width={840} height={16} fill="#fff" opacity={0.9} />
            <text x={0} y={30} fontSize={170} fill="#fff" letterSpacing={4} stroke="#3A0A10" strokeWidth={6} paintOrder="stroke">CAXIAS</text>
          </g>
          <g transform="translate(540,600) rotate(-2)">
            {tit('DO TITE METEU', 0, 84, 'url(#c19W)')}
            {tit('3 A 0', 225, 250, 'url(#c19Y)')}
            {tit('NO GRÊMIO DO', 330, 80, 'url(#c19W)')}
            {tit('RONALDINHO', 420, 96, 'url(#c19W)')}
          </g>
          <g transform="translate(540,1150) rotate(-4)" filter="url(#c19Sh)">
            <rect x={-330} y={-78} width={660} height={120} rx={28} fill="#FFC22E" stroke="#1A0A04" strokeWidth={7} />
            <text x={0} y={14} fontSize={78} fill="#1A0A04">NUMA FINAL?!</text>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
