import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';

/* Capa do #022 (Reels/Shorts 1080×1920): Grêmio × Inter, quem é melhor? Clubes só por nome e cores.
   Texto importante entre y≈300 e y≈1600 (o perfil corta em 4:5 / 3:4). */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const AZUL = '#1E88E5', AZUL_E = '#0A3A7A', VERM = '#E53935', VERM_E = '#7A0F12', OURO = '#FFD23F';
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Big: React.FC<{ children: React.ReactNode; size: number; color: string; stroke: string; rot?: number; style?: React.CSSProperties }> = ({ children, size, color, stroke, rot = 0, style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, color, WebkitTextStroke: `${size * 0.16}px ${stroke}`, paintOrder: 'stroke fill', transform: `rotate(${rot}deg)`, textShadow: `0 ${size * 0.08}px 0 ${stroke}, 0 ${size * 0.14}px 30px rgba(0,0,0,.55)`, letterSpacing: -2, ...style }}>{children}</div>
);

export const Capa22: React.FC = () => (
  <AbsoluteFill style={{ background: '#111' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="c22a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#42A5F5" /><stop offset="1" stopColor={AZUL_E} /></linearGradient>
        <linearGradient id="c22v" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF6F60" /><stop offset="1" stopColor={VERM_E} /></linearGradient>
        <radialGradient id="c22luz" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#FFF6C8" stopOpacity="0.85" /><stop offset="0.35" stopColor="#FFD23F" stopOpacity="0.25" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
      </defs>
      {/* metade azul × metade vermelha, corte em diagonal */}
      <polygon points="0,0 700,0 380,1920 0,1920" fill="url(#c22a)" />
      <polygon points="700,0 1080,0 1080,1920 380,1920" fill="url(#c22v)" />
      {/* torcida (pontinhos) */}
      {Array.from({ length: 420 }).map((_, i) => {
        const x = rnd(i) * 1080, y = 1000 + rnd(i + 7) * 420;
        const azul = x < 700 - (y / 1920) * 320;
        return <circle key={i} cx={x} cy={y} r={7 + rnd(i + 3) * 6} fill={azul ? (rnd(i + 9) > 0.5 ? '#0D2C5A' : '#cfe3ff') : (rnd(i + 9) > 0.5 ? '#5A0B0E' : '#ffd6d3')} opacity={0.35} />;
      })}
      {/* raios de luz saindo do centro */}
      {Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return <polygon key={i} points={`540,860 ${540 + Math.cos(a) * 1600},${860 + Math.sin(a) * 1600} ${540 + Math.cos(a + 0.09) * 1600},${860 + Math.sin(a + 0.09) * 1600}`} fill="#fff" opacity={0.07} />;
      })}
      <rect width={1080} height={1920} fill="url(#c22luz)" />
      {/* raio amarelo na divisa */}
      <polyline points="700,0 610,380 690,420 560,800 650,840 470,1300 560,1330 380,1920" fill="none" stroke="#1A1006" strokeWidth={34} strokeLinejoin="round" />
      <polyline points="700,0 610,380 690,420 560,800 650,840 470,1300 560,1330 380,1920" fill="none" stroke={OURO} strokeWidth={18} strokeLinejoin="round" />
      {/* chão */}
      <rect x={0} y={1660} width={1080} height={260} fill="#1B5E20" />
      <rect x={0} y={1660} width={1080} height={10} fill="#fff" opacity={0.5} />
      {/* Piá (gremista) à esquerda, Guria (colorada) à direita, se encarando; Lauro no meio, chocado */}
      <g transform="translate(190,1700) scale(0.56)">
        <Pia t={1.1} talk={0.9} expr="smug" arms="cheer" shadow={false} gaze={1} tilt={6} />
      </g>
      <g transform="translate(895,1700) scale(-0.56,0.56)">
        <Guria t={1.3} talk={0.9} expr="smug" arms="cheer" shadow={false} gaze={1} tilt={6} />
      </g>
      <g transform="translate(545,1760) scale(0.42)">
        <Lauro t={1.0} talk={0.9} expr="shock" arm="pointUp" shadow={false} cuiaRaise={1} />
      </g>
      <g transform="translate(730,1760) scale(0.48)">
        <CuscoSit t={1} chew={false} tiltHead={-18} paw={0} />
      </g>
      <g transform="translate(780,1470) rotate(10)">
        <ellipse rx={62} ry={46} fill="#fff" stroke="#1E1B18" strokeWidth={5} />
        <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#1E1B18">?!</text>
      </g>
    </svg>

    {/* etiqueta do canal */}
    <div style={{ position: 'absolute', top: 215, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: OURO, color: '#1E1B18', fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: '8px 26px', borderRadius: 18, border: '5px solid #1A1006', transform: 'rotate(-3deg)' }}>BAH, TU SABIA? ⚽</div>
    </div>
    {/* GRÊMIO × INTER */}
    <div style={{ position: 'absolute', top: 290, left: 30 }}>
      <Big size={160} color="#fff" stroke={AZUL_E} rot={-6}>GRÊMIO</Big>
    </div>
    <div style={{ position: 'absolute', top: 455, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 130, height: 130, borderRadius: 65, background: OURO, border: '8px solid #1A1006', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#1A1006', transform: 'rotate(-8deg)', boxShadow: '0 10px 30px rgba(0,0,0,.5)' }}>OU</div>
    </div>
    <div style={{ position: 'absolute', top: 560, right: 40 }}>
      <Big size={170} color="#fff" stroke={VERM_E} rot={-6}>INTER</Big>
    </div>
    {/* a pergunta */}
    <div style={{ position: 'absolute', top: 770, left: 0, right: 0, textAlign: 'center' }}>
      <Big size={100} color={OURO} stroke="#1A1006" rot={-4}>QUEM É<br />MELHOR? 😱</Big>
    </div>
    <div style={{ position: 'absolute', top: 1775, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#1A1006', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '12px 28px', borderRadius: 20, border: `5px solid ${OURO}`, transform: 'rotate(3deg)' }}>🏆 TÍTULO POR TÍTULO 🔥</div>
    </div>
  </AbsoluteFill>
);
