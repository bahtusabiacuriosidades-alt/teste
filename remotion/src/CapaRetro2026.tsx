import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';

/* Capa da Retrospectiva 2026 + Feliz 2027: mosaico das capas do ano, "2026" grande, a turma comemorando. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const MUST = '#F2C14A', INK = '#1A1208';
const CAPAS = ['retro2026/hq1', 'musicas/musica04_capa', 'retro2026/hq6', 'musicas/musica01_capa', 'retro2026/hq9', 'musicas/musica06_capa', 'retro2026/hq11', 'musicas/musica03_capa', 'retro2026/hq4'];
export const CapaRetro2026: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 35%, #2B3A7A, #0B1026 70%)' }}>
    {CAPAS.map((c, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      return <div key={c} style={{ position: 'absolute', left: 30 + col * 350, top: 650 + row * 300, width: 320, height: 280, borderRadius: 16, overflow: 'hidden', border: `5px solid ${INK}`, transform: `rotate(${((i * 5) % 7) - 3}deg)`, opacity: 0.9 }}>
        <Img src={staticFile(`img/${c}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>;
    })}
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,16,38,.95) 0%, rgba(11,16,38,.5) 30%, rgba(11,16,38,.1) 50%, rgba(11,16,38,.55) 78%, rgba(11,16,38,.95) 100%)' }} />
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      {Array.from({ length: 6 }).map((_, i) => { const cx = 120 + i * 170, cy = 180 + (i % 2) * 90, cor = ['#FFD23F', '#FF5A5A', '#7FD3FF', '#9BFF7F', '#FF9AE0', '#FFFFFF'][i]; return <g key={i}>{Array.from({ length: 14 }).map((_, j) => { const a = (j / 14) * Math.PI * 2; return <line key={j} x1={cx + Math.cos(a) * 30} y1={cy + Math.sin(a) * 30} x2={cx + Math.cos(a) * 80} y2={cy + Math.sin(a) * 80} stroke={cor} strokeWidth={6} strokeLinecap="round" opacity={0.8} />; })}</g>; })}
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      <span style={{ background: MUST, color: INK, border: `6px solid ${INK}`, borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🧉 BAH, TU SABIA?</span>
      <div style={{ marginTop: 26, fontSize: 80, color: '#fff', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill' }}>RETROSPECTIVA</div>
      <div style={{ fontSize: 270, lineHeight: 0.9, color: MUST, WebkitTextStroke: `26px ${INK}`, paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 0 60px rgba(255,200,60,.6)' }}>2026</div>
    </div>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <defs><LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs /></defs>
      <g transform="translate(200,1860) scale(0.36)"><Lauro t={1} talk={0.8} expr="delight" arm="wave" cuiaRaise={1} shadow={false} /></g>
      <g transform="translate(540,1860) scale(0.38)"><Guria t={1.2} talk={0.7} expr="laugh" arms="cheer" gaze={1} shadow={false} /></g>
      <g transform="translate(790,1860) scale(-0.38,0.38)"><Pia t={1.4} talk={0.7} expr="laugh" arms="cheer" gaze={1} shadow={false} /></g>
      <g transform="translate(960,1850) scale(0.46)"><CuscoSit t={1} chew={false} tiltHead={-14} /></g>
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1360, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
      <span style={{ display: 'inline-block', background: 'rgba(26,18,8,.9)', border: `5px solid ${MUST}`, borderRadius: 26, padding: '12px 30px', fontSize: 52, color: '#fff' }}>FELIZ <span style={{ color: MUST }}>2027!</span> 🎆</span>
    </div>
  </AbsoluteFill>
);
