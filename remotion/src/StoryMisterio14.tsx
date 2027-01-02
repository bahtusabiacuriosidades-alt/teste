import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { Lauro, LauroDefs } from './chars/Lauro';
import { CuscoSit, CuscoDefs } from './chars/Others';

/** Story da quarta do futebol (9/12/2026, #014): deixa na curiosidade qual time é o do vídeo de hoje.
 *  Só pistas, sem cor nem nome do clube. Espaço tracejado pro adesivo de PERGUNTA ou QUIZ do Instagram.
 *  Áreas seguras: 250 px em cima, 300 px embaixo. `placeholder: false` tira o tracejado. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#14110D';

const Pista: React.FC<{ n: number; emoji: string; txt: string; rot: number }> = ({ n, emoji, txt, rot }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, width: 880, background: '#FFF8E6', border: `7px solid ${INK}`, borderRadius: 24, boxShadow: `8px 9px 0 ${INK}`, padding: '10px 24px', transform: `rotate(${rot}deg)`, boxSizing: 'border-box' }}>
    <div style={{ flex: 'none', width: 80, height: 80, borderRadius: 50, background: MUST, border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontFamily: FONT }}>{emoji}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 37, lineHeight: 1.08, color: INK }}>
      <span style={{ color: '#A63A2B' }}>PISTA {n}:</span> {txt}
    </div>
  </div>
);

export const StoryMisterio14: React.FC<{ placeholder?: boolean }> = ({ placeholder = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#0B0F14', overflow: 'hidden' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
      <LauroDefs />
      <CuscoDefs />
      <defs>
        <radialGradient id="smSpot" cx="50%" cy="40%" r="65%">
          <stop offset="0" stopColor="#3A4A5C" />
          <stop offset="0.6" stopColor="#151C25" />
          <stop offset="1" stopColor="#06080B" />
        </radialGradient>
        <linearGradient id="smBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6D0" stopOpacity="0.32" />
          <stop offset="1" stopColor="#FFF6D0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#smSpot)" />
      {/* refletores */}
      <polygon points="120,0 220,0 640,1300 260,1300" fill="url(#smBeam)" />
      <polygon points="860,0 960,0 820,1300 440,1300" fill="url(#smBeam)" />
      {/* gramado no pé */}
      <rect y={1560} width={1080} height={360} fill="#1F4A22" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 180} y={1560} width={90} height={360} fill="#245527" />)}
      <rect y={1560} width={1080} height={8} fill="#fff" opacity={0.7} />
      {/* camiseta misteriosa (silhueta com "?") */}
      <g transform="translate(540,500) scale(0.8)">
        <path d="M-150,-170 L-60,-200 Q0,-160 60,-200 L150,-170 L230,-60 L160,-10 L130,-50 L130,190 L-130,190 L-130,-50 L-160,-10 L-230,-60 Z" fill="#2A323C" stroke={MUST} strokeWidth={10} strokeDasharray="22 14" />
        <text x={0} y={95} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={250} fill={MUST} stroke={INK} strokeWidth={10} paintOrder="stroke">?</text>
      </g>
      <g transform="translate(120,1990) scale(0.3)"><Lauro t={0.7} talk={0.3} expr="squint" arm="pointUp" /></g>
      <g transform="translate(930,1890) scale(0.5)"><CuscoSit t={0.4} chew={false} tiltHead={14} /></g>
    </svg>

    <div style={{ position: 'absolute', top: 255, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(20,16,12,.9)', border: `4px solid ${MUST}`, borderRadius: 14, padding: '10px 24px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#fff' }}>
        <span style={{ color: MUST }}>BAH, TU SABIA?</span> · ⚽ QUARTA DO FUTEBOL
      </div>
    </div>
    <div style={{ position: 'absolute', top: 680, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.0, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill' }}>
      <div style={{ fontSize: 70 }}>QUAL É O TIME</div>
      <div style={{ fontSize: 104, color: MUST, WebkitTextStroke: `18px ${INK}` }}>DE HOJE?</div>
    </div>
    <div style={{ position: 'absolute', top: 905, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <Pista n={1} emoji="📍" txt="é da Serra gaúcha" rot={-2} />
      <Pista n={2} emoji="🦜" txt="o apelido é de bicho" rot={1.5} />
      <Pista n={3} emoji="🏆" txt="já foi campeão do Brasil" rot={-1.5} />
    </div>
    <div style={{ position: 'absolute', top: 1345, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      {placeholder && (
        <div style={{ width: 560, height: 110, borderRadius: 24, border: '5px dashed rgba(255,255,255,.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 28, background: 'rgba(0,0,0,.35)' }}>
          cole o adesivo de PERGUNTA aqui
        </div>
      )}
    </div>
    <div style={{ position: 'absolute', top: 1478, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#C62828', color: '#fff', border: '5px solid #fff', borderRadius: 40, padding: '12px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 34, boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
        CHUTA AÍ 👇 · O VÍDEO SAI HOJE!
      </div>
    </div>
  </AbsoluteFill>
);
