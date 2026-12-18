import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { MUST } from './lib';

/* Capas de Destaque do Instagram (1080×1920). O Instagram mostra só um círculo no centro:
   o desenho fica todo dentro de um círculo de raio ~380 px em (540,960), sem texto pequeno. */
export const CapaDestaque: React.FC<{ emoji: string; bg?: string }> = ({ emoji, bg = '#3A2418' }) => (
  <AbsoluteFill style={{ backgroundColor: bg }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="cdBg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#5A3A26" />
          <stop offset="1" stopColor={bg} />
        </radialGradient>
        <filter id="cdSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity="0.45" /></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#cdBg)" />
      <circle cx={540} cy={960} r={360} fill="none" stroke={MUST} strokeWidth={22} />
      <circle cx={540} cy={960} r={320} fill="#F4EBDD" filter="url(#cdSh)" />
      <g transform="translate(540,960) scale(1.6)" filter="url(#cdSh)"><text x={0} y={70} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={220}>{emoji}</text></g>
    </svg>
  </AbsoluteFill>
);

/* Versão chamativa: dourado brilhante, troféu grande, raios de luz e confete */
export const CapaDestaqueBrilho: React.FC<{ emoji: string }> = ({ emoji }) => (
  <AbsoluteFill style={{ backgroundColor: '#2A1408' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="cbBg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFE27A" />
          <stop offset="0.55" stopColor="#F5A623" />
          <stop offset="1" stopColor="#C8501A" />
        </radialGradient>
        <radialGradient id="cbOut" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#7A2E0E" />
          <stop offset="1" stopColor="#2A1408" />
        </radialGradient>
        <filter id="cbGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="cbSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#5A1A00" floodOpacity="0.6" /></filter>
        <clipPath id="cbClip"><circle cx={540} cy={960} r={400} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="url(#cbOut)" />
      <circle cx={540} cy={960} r={400} fill="url(#cbBg)" />
      {/* raios de luz */}
      <g clipPath="url(#cbClip)" opacity={0.35}>
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d="M540,960 L520,520 L560,520 Z" fill="#FFF6D0" transform={`rotate(${i * 22.5} 540 960) scale(1)`} />
        ))}
      </g>
      {/* confete */}
      <g clipPath="url(#cbClip)">
        {Array.from({ length: 34 }).map((_, i) => {
          const a = i * 2.39996, r = 230 + ((i * 53) % 150);
          const x = 540 + Math.cos(a) * r, y = 960 + Math.sin(a) * r;
          const c = ['#FFFFFF', '#2E7D32', '#C62828', '#FFE27A', '#1E1B18'][i % 5];
          return <rect key={i} x={x} y={y} width={18} height={9} rx={3} fill={c} transform={`rotate(${(i * 47) % 360} ${x} ${y})`} />;
        })}
      </g>
      <circle cx={540} cy={960} r={400} fill="none" stroke="#FFFFFF" strokeWidth={14} filter="url(#cbGlow)" />
      <g transform="translate(540,960) scale(1.85)" filter="url(#cbSh)"><text x={0} y={72} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={220}>{emoji}</text></g>
      <text x={740} y={760} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={90} transform="rotate(14 740 760)">✨</text>
      <text x={330} y={1200} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={70} transform="rotate(-12 330 1200)">✨</text>
    </svg>
  </AbsoluteFill>
);
