import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { MUST } from './lib';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { NoiteCauso } from './scenes/Causo';

/* Post do feed (carrossel 1080×1350): comemoração dos 1.000 seguidores (7/12/2026).
 * Slide 1: 1.000 seguidores com a turma toda no fogo de chão e fogos no céu.
 * Slide 2: o causo do Negrinho do Pastoreio (#012) com os números reais do insights que o usuário mandou. */
const W = 1080, H = 1350;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const T = 2.2;

const Fogos: React.FC<{ x: number; y: number; r: number; cor: string; n?: number }> = ({ x, y, r, cor, n = 22 }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r * 0.9} fill={cor} opacity={0.12} filter="url(#p1kBlur)" />
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2;
      const r0 = r * 0.25, r1 = r * (0.85 + 0.15 * ((i * 7) % 3) / 2);
      return (
        <g key={i}>
          <line x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
          <circle cx={Math.cos(a) * (r1 + 10)} cy={Math.sin(a) * (r1 + 10)} r={5} fill="#FFF8E0" />
        </g>
      );
    })}
  </g>
);

const Confete: React.FC = () => (
  <g>
    {Array.from({ length: 60 }).map((_, i) => {
      const x = (i * 157.3) % W, y = 40 + ((i * 89.7) % 760);
      const cores = ['#FFC531', '#F4F4F4', '#C8553D', '#2BB3FF', '#6E9A45', '#F48FB1'];
      return <rect key={i} x={x} y={y} width={14} height={24} rx={4} fill={cores[i % cores.length]} transform={`rotate(${(i * 47) % 360} ${x} ${y})`} opacity={0.85} />;
    })}
  </g>
);

/* cenário noturno do Domingo de Causo, com a turma comemorando em volta do fogo */
const Cena: React.FC<{ festa?: boolean }> = ({ festa = true }) => (
  <g transform="translate(0,-560)">
    <NoiteCauso t={T} cenario="campo" fogoX={470} />
    <g transform="translate(220,1868) scale(0.36)">
      <Lauro t={T} talk={0.7} expr={festa ? 'delight' : 'smile'} arm={festa ? 'wave' : 'thumbsUp'} cuiaRaise={1} hop={festa ? 40 : 0} />
    </g>
    <g transform="translate(700,1868) scale(-0.38,0.38)">
      <Pia t={T} talk={0.7} expr="laugh" arms="cheer" hop={festa ? 120 : 0} gaze={1} />
    </g>
    <g transform={`translate(840,${1858 - (festa ? 40 : 0)}) scale(0.45)`}>
      <CuscoSit t={T} chew={false} tiltHead={14} />
    </g>
    <g transform="translate(960,1868) scale(-0.4,0.4)">
      <Guria t={T + 0.4} talk={0.7} expr="laugh" arms="cheer" hop={festa ? 60 : 0} gaze={1} />
    </g>
  </g>
);

const Defs: React.FC = () => (
  <>
    <LauroDefs />
    <PiaDefs />
    <GuriaDefs />
    <CuscoDefs />
    <defs>
      <linearGradient id="p1kGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.1" stopColor="#FFF1A8" />
        <stop offset="0.55" stopColor="#FFC531" />
        <stop offset="1" stopColor="#E07B00" />
      </linearGradient>
      <filter id="p1kSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
      <filter id="p1kBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20" /></filter>
      <clipPath id="p1kCeu"><rect x={-600} y={-400} width={1200} height={620} /></clipPath>
      <linearGradient id="p1kTopo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#05060E" stopOpacity="0.75" />
        <stop offset="1" stopColor="#05060E" stopOpacity="0" />
      </linearGradient>
    </defs>
  </>
);

const Selo: React.FC<{ txt: string }> = ({ txt }) => (
  <div style={{ position: 'absolute', top: 48, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: 'rgba(20,16,12,.9)', border: `3px solid ${MUST}`, borderRadius: 16, padding: '10px 24px', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#fff' }}>
      <span style={{ color: MUST }}>BAH, TU SABIA?</span> · {txt}
    </div>
  </div>
);

export const Post1000: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#05060E' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
      <Defs />
      <Cena />
      <rect width={W} height={620} fill="url(#p1kTopo)" />
      <Fogos x={150} y={250} r={110} cor="#FFC531" />
      <Fogos x={950} y={190} r={90} cor="#2BB3FF" n={18} />
      <Fogos x={890} y={520} r={70} cor="#F48FB1" n={16} />
      <Fogos x={120} y={560} r={60} cor="#6E9A45" n={14} />
      <Confete />
      {/* raios atrás do número */}
      <g transform="translate(540,330)" opacity={0.28} clipPath="url(#p1kCeu)">
        {Array.from({ length: 18 }).map((_, i) => (
          <path key={i} d="M0,0 L-50,-700 L50,-700 Z" fill="#FFE9A8" transform={`rotate(${i * 20 + 5})`} opacity={i % 2 ? 0.5 : 0.25} />
        ))}
      </g>
      <g transform="translate(540,400) rotate(-4)" filter="url(#p1kSh)">
        <text x={0} y={0} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={300} fill="#1A0A12" stroke="#1A0A12" strokeWidth={40} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-6}>1.000</text>
        <text x={0} y={0} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={300} fill="url(#p1kGold)" stroke="#fff" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-6}>1.000</text>
      </g>
    </svg>
    <Selo txt="🎉 CHEGAMOS!" />
    <div style={{ position: 'absolute', top: 405, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', WebkitTextStroke: '14px #1A0A12', paintOrder: 'stroke fill', transform: 'rotate(-3deg)' }}>
      <div style={{ fontSize: 110 }}>SEGUIDORES!</div>
    </div>
    <div style={{ position: 'absolute', top: 548, left: 30, right: 30, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.1 }}>
      <div style={{ fontSize: 50, color: MUST, WebkitTextStroke: '10px #1A0A12', paintOrder: 'stroke fill' }}>BAH, MUITO OBRIGADO, TCHÊ! ❤️</div>
    </div>
  </AbsoluteFill>
);

/* slide 2: o causo do Negrinho (números do insights do Instagram, 7/12/2026) */
const NUMS: [string, string, string][] = [
  ['👀', 'QUASE 20 MIL', 'visualizações'],
  ['❤️', '1,6 MIL', 'curtidas'],
  ['🔖', '184', 'salvamentos'],
  ['🙋', '158', 'seguidores novos'],
];

export const Post1000b: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#05060E' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
      <Defs />
      <Cena festa={false} />
      <rect width={W} height={H} fill="#05060E" opacity={0.25} />
      <rect width={W} height={760} fill="url(#p1kTopo)" />
    </svg>
    <Selo txt="🔥 DOMINGO DE CAUSO" />
    <div style={{ position: 'absolute', top: 130, left: 50, right: 50, textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.05 }}>
      <div style={{ fontSize: 46, color: '#fff', WebkitTextStroke: '9px #1A0A12', paintOrder: 'stroke fill' }}>E O CAUSO DO</div>
      <div style={{ fontSize: 78, color: MUST, WebkitTextStroke: '12px #1A0A12', paintOrder: 'stroke fill' }}>NEGRINHO DO PASTOREIO</div>
      <div style={{ fontSize: 46, color: '#fff', WebkitTextStroke: '9px #1A0A12', paintOrder: 'stroke fill' }}>FOI UM SUCESSO! 🕯️</div>
    </div>
    <div style={{ position: 'absolute', top: 410, left: 60, right: 60, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
      {NUMS.map(([e, n, l]) => (
        <div key={l} style={{ background: 'rgba(20,16,12,.88)', border: '3px solid rgba(217,160,33,.7)', borderRadius: 22, padding: '10px 10px', textAlign: 'center', fontFamily: FONT }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: '#FFC531', lineHeight: 1.1 }}>{e} {n}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#fff' }}>{l}</div>
        </div>
      ))}
    </div>
    <div style={{ position: 'absolute', top: 690, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#C8553D', borderRadius: 18, padding: '12px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 36, color: '#fff', boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>
        DOMINGO QUE VEM TEM MAIS! 🔥
      </div>
    </div>
  </AbsoluteFill>
);
