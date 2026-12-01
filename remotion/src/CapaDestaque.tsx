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
