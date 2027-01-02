import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';

/* Capa do cap. 12 (FINAL), mesmo estilo das anteriores: o baile, título "O BAILE", selo FINAL e o gancho da Dona Cota */
const W = 1080, H = 1920, F = 'Montserrat', INK = '#1A0E05';

export const CapaT1C12B: React.FC = () => {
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
      <Img src={staticFile('img/hq/t1c12b/capa.jpg')} style={{ position: 'absolute', inset: -60, width: W + 120, height: H + 120, objectFit: 'cover', filter: 'blur(28px) brightness(0.55) saturate(1.2)' }} />
      <Img src={staticFile('img/hq/t1c12b/capa.jpg')} style={{ position: 'absolute', left: 0, top: 560, width: W, height: 1350, objectFit: 'cover', filter: 'saturate(1.25) contrast(1.08)', boxShadow: '0 0 60px rgba(0,0,0,.7)' }} />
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
          const a = (i / 22) * Math.PI * 2, cx = 540, cy = 1250;
          return <path key={i} d={`M${cx + Math.cos(a) * 330},${cy + Math.sin(a) * 330} L${cx + Math.cos(a - 0.03) * 1500},${cy + Math.sin(a - 0.03) * 1500} L${cx + Math.cos(a + 0.03) * 1500},${cy + Math.sin(a + 0.03) * 1500} Z`} fill="#fff" opacity={0.13} />;
        })}
        <rect width={W} height={H} fill="url(#cTop)" />
        <g textAnchor="middle" fontFamily={F} fontWeight={900}>
          <g transform="translate(540,230)" filter="url(#cSh)">
            <rect x={-330} y={-56} width={660} height={84} rx={42} fill={INK} stroke="#fff" strokeWidth={5} />
            <g transform="translate(330,-70) rotate(12)"><rect x={-80} y={-34} width={160} height={60} rx={12} fill="#E53935" stroke="#fff" strokeWidth={4} /><text x={0} y={10} fontSize={34} fill="#fff">FINAL</text></g>
            <text x={0} y={2} fontSize={40} fill="#FFC22E">RUMO AO RODEIO <tspan fill="#fff">· CAP. 12</tspan></text>
          </g>
          <g transform="translate(540,390) rotate(-3)">
            {titulo('O', 0, 120, 'cW')}
            {titulo('BAILE', 150, 190, 'cY')}
          </g>
        </g>
        {/* frase do gancho no chão do tablado, no mesmo estilo do título */}
        <g textAnchor="middle" fontFamily={F} fontWeight={900} transform="translate(540,1640) rotate(-3)">
          {titulo('O ÚLTIMO CAPÍTULO!', 0, 86, 'cW')}
          <text x={0} y={92} fontSize={58} fill="#FFC22E" stroke={INK} strokeWidth={12} paintOrder="stroke">A DONA COTA VAI DANÇAR?</text>
        </g>
        <text x={540} y={1875} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={30} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">BAH, TU SABIA? · HQ</text>
      </svg>
    </AbsoluteFill>
  );
};
