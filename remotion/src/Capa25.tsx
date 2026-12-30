import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { CampoSete, CORES_AFLITOS, AZUL, VERM, BRANCO, PRETO } from './scenes/Aflitos';

/* Capa do #025 (Reels/Shorts 1080×1920): a Batalha dos Aflitos. Clubes só por nome e cores.
   Texto importante entre y≈300 e y≈1600 (o perfil corta em 4:5 / 3:4). */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const OURO = '#FFD23F', AZUL_E = '#0A3A7A';
const Big: React.FC<{ children: React.ReactNode; size: number; color: string; stroke: string; rot?: number }> = ({ children, size, color, stroke, rot = 0 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, color, WebkitTextStroke: `${size * 0.16}px ${stroke}`, paintOrder: 'stroke fill', transform: `rotate(${rot}deg)`, textShadow: `0 ${size * 0.08}px 0 ${stroke}, 0 ${size * 0.14}px 30px rgba(0,0,0,.55)`, letterSpacing: -2 }}>{children}</div>
);

export const Capa25: React.FC = () => (
  <AbsoluteFill style={{ background: '#070B1E' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs><LauroDefs /><PiaDefs /><CuscoDefs /></defs>
      <EstadioWorld t={2} cores={CORES_AFLITOS} noite={1} bandeiras={[[VERM, BRANCO, VERM], [AZUL, PRETO, BRANCO]]} />
      <rect width={1080} height={1920} fill="rgba(0,0,0,.35)" />
      <g transform="translate(540,960) scale(0.86) rotate(-3)"><CampoSete t={2} a={-1} /></g>
      <g transform="translate(850,1900) scale(-0.4,0.4)">
        <Pia t={1.1} talk={0.9} expr="laugh" arms="cheer" shadow={false} gaze={1} tilt={6} />
      </g>
      <g transform="translate(190,1910) scale(0.36)">
        <Lauro t={1.0} talk={0.9} expr="shock" arm="pointUp" shadow={false} />
      </g>
      <g transform="translate(560,1890) scale(0.42)"><CuscoSit t={1} chew={false} tiltHead={-18} paw={0} /></g>
    </svg>
    <div style={{ position: 'absolute', top: 215, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: OURO, color: '#1E1B18', fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: '8px 26px', borderRadius: 18, border: '5px solid #1A1006', transform: 'rotate(-3deg)' }}>BAH, TU SABIA? ⚽</div>
    </div>
    <div style={{ position: 'absolute', top: 310, left: 0, right: 0, textAlign: 'center' }}>
      <Big size={130} color="#fff" stroke={AZUL_E} rot={-4}>GANHOU COM</Big>
      <div style={{ marginTop: 8 }}><Big size={230} color={OURO} stroke="#1A1006" rot={-4}>7 × 10</Big></div>
    </div>
    <div style={{ position: 'absolute', top: 1290, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#1A1006', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '12px 30px', borderRadius: 20, border: `5px solid ${AZUL}`, transform: 'rotate(2deg)' }}>A BATALHA DOS AFLITOS</div>
    </div>
  </AbsoluteFill>
);
