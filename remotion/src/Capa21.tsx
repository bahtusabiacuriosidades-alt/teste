import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { GramadoWorld } from './scenes/Gramado';

/* Capa do #021 Gramado (Reels/Shorts 1080×1920). Lago Negro ao fundo, título gigante, Lauro e Guria chocados.
   Texto importante entre y≈300 e y≈1600 (o perfil corta em 4:5 / 3:4). */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const OURO = '#FFD23F', INK = '#1A1006';

const Big: React.FC<{ children: React.ReactNode; size: number; color: string; stroke: string; rot?: number }> = ({ children, size, color, stroke, rot = 0 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, color, WebkitTextStroke: `${size * 0.16}px ${stroke}`, paintOrder: 'stroke fill', transform: `rotate(${rot}deg)`, textShadow: `0 ${size * 0.08}px 0 ${stroke}, 0 ${size * 0.14}px 30px rgba(0,0,0,.55)`, letterSpacing: -2 }}>{children}</div>
);

export const Capa21: React.FC = () => (
  <AbsoluteFill style={{ background: '#4C9BE0' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs><LauroDefs /><GuriaDefs /><CuscoDefs />
        <linearGradient id="c21top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B2A4A" stopOpacity="0.85" /><stop offset="0.55" stopColor="#0B2A4A" stopOpacity="0.35" /><stop offset="1" stopColor="#0B2A4A" stopOpacity="0" /></linearGradient>
      </defs>
      <GramadoWorld t={2} />
      <rect width={1080} height={1000} fill="url(#c21top)" />
      {/* pá gigante cravada na beira do lago (o lago foi feito "à mão") */}
      <g transform="translate(880,1290) rotate(16)">
        <rect x={-14} y={-470} width={28} height={430} rx={8} fill="#8A5A34" stroke={INK} strokeWidth={6} />
        <rect x={-55} y={-492} width={110} height={34} rx={14} fill="#8A5A34" stroke={INK} strokeWidth={6} />
        <path d="M-75,-50 L75,-50 L58,110 Q0,165 -58,110 Z" fill="#B0BEC5" stroke={INK} strokeWidth={7} />
      </g>
      <g transform="translate(250,1790) scale(0.4)">
        <Lauro t={1.0} talk={0.9} expr="shock" arm="pointSide" shadow={false} cuiaRaise={0} />
      </g>
      <g transform="translate(680,1790) scale(-0.46,0.46)">
        <Guria t={1.3} talk={0.9} expr="shock" arms="shrug" shadow={false} gaze={1} tilt={-6} />
      </g>
      <g transform="translate(930,1760) scale(0.5)">
        <CuscoSit t={1} chew={false} tiltHead={20} paw={0} />
      </g>
      <g transform="translate(985,1500) rotate(10)">
        <ellipse rx={58} ry={44} fill="#fff" stroke={INK} strokeWidth={5} />
        <text x={0} y={17} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>?!</text>
      </g>
    </svg>

    <div style={{ position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: OURO, color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: '8px 26px', borderRadius: 18, border: `5px solid ${INK}`, transform: 'rotate(-3deg)' }}>BAH, TU SABIA? · 📍 GRAMADO</div>
    </div>
    <div style={{ position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center' }}>
      <Big size={150} color="#fff" stroke="#0B2A4A" rot={-4}>O LAGO<br />NEGRO</Big>
    </div>
    <div style={{ position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center' }}>
      <Big size={112} color={OURO} stroke={INK} rot={-4}>NÃO É<br />NATURAL?! 😱</Big>
    </div>
    <div style={{ position: 'absolute', top: 890, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '12px 28px', borderRadius: 20, border: `5px solid ${INK}`, transform: 'rotate(2deg)', boxShadow: `7px 8px 0 ${INK}` }}>FOI FEITO À MÃO! 🪏</div>
    </div>
  </AbsoluteFill>
);
