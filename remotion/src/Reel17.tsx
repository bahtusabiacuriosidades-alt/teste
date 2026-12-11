import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { EstacaoWorld } from './scenes/Canoas';

/* #017 — capa do Reels (1080x1920). Texto importante entre y≈300 e y≈1600. */
const Canoa: React.FC = () => (
  <g>
    <path d="M-230,0 Q-200,70 -60,78 L60,78 Q200,70 230,0 Q120,22 0,22 Q-120,22 -230,0 Z" fill="#8B5A2B" stroke="#2A1608" strokeWidth={7} />
    <path d="M-215,8 Q-110,30 0,30 Q110,30 215,8" fill="none" stroke="#C48A4E" strokeWidth={8} />
    <g transform="rotate(-28)"><rect x={-8} y={-150} width={16} height={230} rx={8} fill="#C48A4E" stroke="#2A1608" strokeWidth={5} />
      <ellipse cx={0} cy={95} rx={26} ry={52} fill="#C48A4E" stroke="#2A1608" strokeWidth={5} /></g>
  </g>
);

export const Reel17: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <LauroDefs />
      <PiaDefs />
      <CuscoDefs />
      <defs>
        <filter id="r17Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
        <filter id="r17Glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter>
        <linearGradient id="r17T" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#FFE9A8" /><stop offset="1" stopColor="#FFB020" /></linearGradient>
      </defs>
      <EstacaoWorld t={3.9} trem={1} aviao={0} />
      <rect width={1080} height={1920} fill="rgba(40,14,10,.30)" />
      
      <g transform="translate(290,1760) scale(0.44)" filter="url(#r17Sh)">
        <Lauro t={1.0} talk={0.7} expr="laugh" arm="thumbsUp" shadow={false} />
      </g>
      <g transform="translate(760,1762) scale(-0.44,0.44)" filter="url(#r17Sh)">
        <Pia t={3.9} talk={1} expr="shock" arms="shrug" shadow={false} gaze={1} />
      </g>
      <g transform="translate(955,1750) scale(0.36)"><CuscoSit t={3.9} chew={false} tiltHead={-18} paw={0} /></g>
      {/* canoa voando com interrogação */}
      <circle cx={770} cy={1170} r={150} fill="#FFD36B" opacity={0.35} filter="url(#r17Glow)" />
      <g transform="translate(770,1190) rotate(-10) scale(0.72)" filter="url(#r17Sh)"><Canoa /></g>
      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <text x={930} y={1120} fontSize={120} fill="#FFE27A" stroke="#1A1208" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke" transform="rotate(12 930 1120)">?</text>
        <g transform="translate(540,330)">
          <rect x={-330} y={-62} width={660} height={92} rx={46} fill="rgba(20,16,12,.9)" stroke="#D9A021" strokeWidth={5} />
          <text x={0} y={2} fontSize={48} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform="translate(540,478)" filter="url(#r17Sh)">
          <text x={0} y={0} fontSize={76} fill="#fff" stroke="#1A1208" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke">POR QUE SE CHAMA</text>
        </g>
        <g transform="translate(540,668) rotate(-4)" filter="url(#r17Sh)">
          <text x={0} y={0} fontSize={176} fill="#FFB020" stroke="#FFB020" strokeWidth={18} filter="url(#r17Glow)" letterSpacing={-4} opacity={0.6}>CANOAS?</text>
          <text x={0} y={0} fontSize={176} fill="#1A1208" stroke="#1A1208" strokeWidth={38} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>CANOAS?</text>
          <text x={0} y={0} fontSize={176} fill="url(#r17T)" stroke="#fff" strokeWidth={6} paintOrder="stroke" letterSpacing={-4}>CANOAS?</text>
        </g>
        <g transform="translate(540,822)" filter="url(#r17Sh)">
          <rect x={-370} y={-52} width={740} height={88} rx={44} fill="#B23A1E" stroke="#fff" strokeWidth={5} />
          <text x={0} y={8} fontSize={40} fill="#fff">🚂 ESTAÇÃO · NOME · HISTÓRIA</text>
        </g>
      </g>
    </svg>
  </AbsoluteFill>
);
