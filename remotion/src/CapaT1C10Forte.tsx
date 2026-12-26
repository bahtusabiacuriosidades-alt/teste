import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';

/* Capa "chamativa" do cap. 10 (pedido do usuário, 26/12): título com brilho e degradê, explosão vermelha
 * "A GAITA PAROU!", raios de impacto saindo do Piá e vinheta forte. Usada no Reels e no site. */
const W = 1080, H = 1920, F = 'Montserrat', INK = '#1A0E05';

export const CapaT1C10Forte: React.FC = () => {
  const titulo = (txt: string, y: number, size: number, grad: string) => (
    <g key={txt}>
      <text x={0} y={y} fontSize={size} fill="#FFB020" stroke="#FFB020" strokeWidth={18} filter="url(#cGlow)" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={INK} stroke={INK} strokeWidth={30} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>{txt}</text>
      <text x={0} y={y} fontSize={size} fill={`url(#${grad})`} stroke="#3A1A00" strokeWidth={4} paintOrder="stroke" letterSpacing={-2}>{txt}</text>
    </g>
  );
  const estrela = (n: number, r1: number, r2: number) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r2 : r1;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(' ');
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Img src={staticFile('img/hq/t1c10a/q10.jpg')} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', objectPosition: '82% center', filter: 'saturate(1.25) contrast(1.08)', transform: 'scale(1.0)', transformOrigin: '35% 55%' }} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="cGlow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="20" /></filter>
          <filter id="cSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#000" floodOpacity="0.65" /></filter>
          <linearGradient id="cW" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE7C2" /></linearGradient>
          <linearGradient id="cY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" /><stop offset="0.55" stopColor="#FFC22E" /><stop offset="1" stopColor="#FF7A1A" /></linearGradient>
          <linearGradient id="cTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B0614" stopOpacity="0.92" /><stop offset="0.38" stopColor="#0B0614" stopOpacity="0.55" /><stop offset="0.55" stopColor="#0B0614" stopOpacity="0" /><stop offset="0.82" stopColor="#0B0614" stopOpacity="0" /><stop offset="1" stopColor="#0B0614" stopOpacity="0.85" /></linearGradient>
          <radialGradient id="cVin" cx="40%" cy="58%" r="70%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#cVin)" />
        {/* raios de impacto saindo do Piá */}
        {[...Array(22)].map((_, i) => {
          const a = (i / 22) * Math.PI * 2, cx = 250, cy = 1050;
          return <path key={i} d={`M${cx + Math.cos(a) * 330},${cy + Math.sin(a) * 330} L${cx + Math.cos(a - 0.03) * 1500},${cy + Math.sin(a - 0.03) * 1500} L${cx + Math.cos(a + 0.03) * 1500},${cy + Math.sin(a + 0.03) * 1500} Z`} fill="#fff" opacity={0.13} />;
        })}
        <rect width={W} height={H} fill="url(#cTop)" />
        <g textAnchor="middle" fontFamily={F} fontWeight={900}>
          <g transform="translate(540,300)" filter="url(#cSh)">
            <rect x={-330} y={-56} width={660} height={84} rx={42} fill={INK} stroke="#fff" strokeWidth={5} />
            <text x={0} y={2} fontSize={40} fill="#FFC22E">RUMO AO RODEIO <tspan fill="#fff">· CAP. 10</tspan></text>
          </g>
          <g transform="translate(540,480) rotate(-3)">
            {titulo('NO', 0, 120, 'cW')}
            {titulo('TABLADO', 150, 170, 'cY')}
          </g>
        </g>
        {/* explosão vermelha */}
        <g transform="translate(330,1440) rotate(-8)" filter="url(#cSh)">
          <polygon points={estrela(14, 250, 190)} fill="#FFC22E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={estrela(14, 215, 165)} fill="#D7261E" />
          <g textAnchor="middle" fontFamily={F} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
            <text x={0} y={-30} fontSize={62}>A GAITA</text>
            <text x={0} y={52} fontSize={88}>PAROU!</text>
          </g>
        </g>
        <g transform="translate(600,1770) rotate(-6)" fontFamily={F} fontWeight={900} filter="url(#cSh)">
          <text x={0} y={0} fontSize={64} fill="#FFC22E" stroke={INK} strokeWidth={12} paintOrder="stroke">E AGORA?!</text>
        </g>
        <text x={540} y={1875} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={30} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">BAH, TU SABIA? · HQ</text>
      </svg>
    </AbsoluteFill>
  );
};
