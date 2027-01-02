import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { SantaMariaWorld, Esqueleto } from './scenes/SantaMaria';

/* Capa do #026 Santa Maria (Reels/Shorts 1080×1920): esqueleto de dinossauro saindo do barranco vermelho, título gigante,
   Lauro e Piá chocados, o Cusco com o osso. Texto importante entre y≈300 e y≈1600. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const OURO = '#FFD23F', INK = '#1A1006';
const Big: React.FC<{ children: React.ReactNode; size: number; color: string; stroke: string; rot?: number }> = ({ children, size, color, stroke, rot = 0 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, color, WebkitTextStroke: `${size * 0.16}px ${stroke}`, paintOrder: 'stroke fill', transform: `rotate(${rot}deg)`, textShadow: `0 ${size * 0.08}px 0 ${stroke}, 0 ${size * 0.14}px 30px rgba(0,0,0,.55)`, letterSpacing: -2 }}>{children}</div>
);
export const Capa26: React.FC = () => (
  <AbsoluteFill style={{ background: '#F2B36A' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs><LauroDefs /><PiaDefs /><CuscoDefs />
        <linearGradient id="c26top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A1A0A" stopOpacity="0.85" /><stop offset="0.55" stopColor="#3A1A0A" stopOpacity="0.3" /><stop offset="1" stopColor="#3A1A0A" stopOpacity="0" /></linearGradient>
      </defs>
      <SantaMariaWorld t={2} />
      <rect width={1080} height={1050} fill="url(#c26top)" />
      {/* esqueleto gigante saindo da pedra vermelha */}
      <path d="M-20,1500 C200,1380 700,1420 1100,1360 L1100,1720 L-20,1720 Z" fill="#C4552E" stroke="#6E2A18" strokeWidth={6} />
      {[0, 1, 2].map((i) => <path key={i} d={`M-20,${1470 + i * 70} C300,${1440 + i * 70} 700,${1470 + i * 70} 1100,${1430 + i * 70}`} stroke="#A84426" strokeWidth={6} fill="none" />)}
      <g transform="translate(560,1430) rotate(-6)"><Esqueleto s={1.3} /></g>
      <g transform="translate(200,1830) scale(0.4)"><Lauro t={1.0} talk={0.9} expr="shock" arm="pointSide" shadow={false} cuiaRaise={0} /></g>
      <g transform="translate(770,1830) scale(-0.42,0.42)"><Pia t={1.3} talk={0.9} expr="shock" arms="cheer" walk={0} /></g>
      <g transform="translate(960,1800) scale(0.5)"><CuscoSit t={1} chew={false} tiltHead={20} paw={0} /></g>
      <g transform="translate(900,1700) rotate(-25) scale(0.55)"><rect x={-70} y={-10} width={140} height={20} rx={10} fill="#F2E6C8" stroke="#6B4A2E" strokeWidth={5} />{[[-72, -10], [-72, 10], [72, -10], [72, 10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill="#F2E6C8" stroke="#6B4A2E" strokeWidth={5} />)}</g>
    </svg>
    <div style={{ position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: OURO, color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: '8px 26px', borderRadius: 18, border: `5px solid ${INK}`, transform: 'rotate(-3deg)' }}>BAH, TU SABIA? · 📍 SANTA MARIA</div>
    </div>
    <div style={{ position: 'absolute', top: 340, left: 0, right: 0, textAlign: 'center' }}>
      <Big size={98} color="#fff" stroke="#3A1A0A" rot={-4}>OS DINOSSAUROS<br />MAIS ANTIGOS</Big>
    </div>
    <div style={{ position: 'absolute', top: 590, left: 0, right: 0, textAlign: 'center' }}>
      <Big size={120} color={OURO} stroke={INK} rot={-4}>DO MUNDO?! 🦖</Big>
    </div>
    <div style={{ position: 'absolute', top: 770, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 44, padding: '12px 28px', borderRadius: 20, border: `5px solid ${INK}`, transform: 'rotate(2deg)', boxShadow: `7px 8px 0 ${INK}` }}>233 MILHÕES DE ANOS! 🏆</div>
    </div>
  </AbsoluteFill>
);
