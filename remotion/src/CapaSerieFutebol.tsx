import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';

/* Capa da série "Quarta do Futebol Gaúcho" (Reels 1080×1920).
 * Só cores dos clubes, sem escudo, sem nome de jogador. O essencial fica entre y 300 e y 1600
 * (o grid do perfil corta em 3:4). */
const W = 1080;

const CAMISA = 'M-62,-112 L-104,-96 L-152,-40 L-114,2 L-82,-22 L-82,112 L82,112 L82,-22 L114,2 L152,-40 L104,-96 L62,-112 Q0,-74 -62,-112 Z';

/* listras verticais (cores em sequência) ou cor lisa */
const Camisa: React.FC<{ id: string; listras: string[]; gola?: string; x: number; y: number; rot: number; s?: number }> = ({ id, listras, gola = '#fff', x, y, rot, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} filter="url(#csSh)">
    <defs><clipPath id={id}><path d={CAMISA} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      {listras.length === 1 ? <rect x={-160} y={-120} width={320} height={240} fill={listras[0]} />
        : Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-160 + i * 28} y={-120} width={28} height={240} fill={listras[i % listras.length]} />)}
      {/* sombreamento leve */}
      <rect x={-160} y={-120} width={320} height={240} fill="url(#csTecido)" />
    </g>
    <path d="M-62,-112 Q0,-74 62,-112" fill="none" stroke={gola} strokeWidth={9} strokeLinecap="round" />
    <path d={CAMISA} fill="none" stroke="#0B0B12" strokeWidth={6} strokeLinejoin="round" />
  </g>
);

const TIMES: { listras: string[]; gola?: string }[] = [
  { listras: ['#1E88E5', '#111111', '#FFFFFF'] }, // tricolor
  { listras: ['#D32F2F'] }, // colorado
  { listras: ['#1B7A3A'] }, // verde e branco
  { listras: ['#7B1E2B'], gola: '#fff' }, // grená
  { listras: ['#D32F2F', '#111111'] }, // rubro-negro
  { listras: ['#1565C0', '#FFD000'] }, // azul e amarelo
];

/* posições: story/Reels (1920) e post do feed (1350, 4:5) */
const LAY = {
  reel: { H: 1920, selo: 320, serie: 410, t1: 560, t2: 690, t3: 855, cam: 1035, faixa: 1215, lauro: [215, 1915, 0.34], pia: [560, 1880, 0.4], guria: [860, 1882, 0.4], cusco: [410, 1875, 0.32] },
  post: { H: 1350, selo: 95, serie: 172, t1: 315, t2: 432, t3: 590, cam: 755, faixa: 918, lauro: [175, 1500, 0.3], pia: [545, 1470, 0.33], guria: [900, 1470, 0.33], cusco: [365, 1345, 0.27] },
};

export const CapaSerieFutebol: React.FC<{ post?: boolean }> = ({ post = false }) => {
  const L = post ? LAY.post : LAY.reel, H = L.H;
  const tr = (v: number[], flip = false) => `translate(${v[0]},${v[1]}) scale(${flip ? -v[2] : v[2]},${v[2]})`;
  return (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
      <defs>
        <filter id="csSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000" floodOpacity="0.6" /></filter>
        <filter id="csGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
        <linearGradient id="csTecido" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.22" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.3" /></linearGradient>
        <linearGradient id="csOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0.05" stopColor="#FFF4B0" /><stop offset="0.55" stopColor="#FFC53A" /><stop offset="1" stopColor="#D9A021" /></linearGradient>
        <linearGradient id="csEscuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(0,0,0,.55)" /><stop offset="0.35" stopColor="rgba(0,0,0,.05)" /><stop offset="0.75" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor="rgba(0,0,0,.45)" /></linearGradient>
      </defs>
      <EstadioWorld t={1} noite={1} h={post ? 1700 : 1920}
        cores={['#1E88E5', '#111', '#FFFFFF', '#D32F2F', '#1B7A3A', '#7B1E2B', '#FFD000', '#FFFFFF']}
        bandeiras={[['#1E88E5', '#111', '#FFFFFF'], ['#D32F2F', '#FFFFFF', '#D32F2F'], ['#1B7A3A', '#FFFFFF', '#1B7A3A']]} />
      <rect width={W} height={H} fill="url(#csEscuro)" />

      <g textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        {/* selo do canal + rótulo de série */}
        <g transform={`translate(540,${L.selo})`}>
          <rect x={-300} y={-56} width={600} height={84} rx={42} fill="rgba(20,16,12,.92)" stroke="#D9A021" strokeWidth={5} />
          <text x={0} y={0} fontSize={44} fill="#fff">BAH, TU SABIA?</text>
        </g>
        <g transform={`translate(540,${L.serie})`}>
          <text x={0} y={0} fontSize={34} fill="#FFD54F" letterSpacing={10}>⚽ SÉRIE ⚽</text>
        </g>
        {/* título */}
        <g transform={`translate(540,${L.t1}) rotate(-3)`} filter="url(#csSh)">
          <text x={0} y={0} fontSize={150} fill="#0B0B12" stroke="#0B0B12" strokeWidth={34} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-3}>QUARTA</text>
          <text x={0} y={0} fontSize={150} fill="#fff" letterSpacing={-3}>QUARTA</text>
        </g>
        <g transform={`translate(540,${L.t2}) rotate(-3)`} filter="url(#csSh)">
          <text x={0} y={0} fontSize={92} fill="#0B0B12" stroke="#0B0B12" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-2}>DO FUTEBOL</text>
          <text x={0} y={0} fontSize={92} fill="#fff" letterSpacing={-2}>DO FUTEBOL</text>
        </g>
        <g transform={`translate(540,${L.t3}) rotate(-3)`} filter="url(#csSh)">
          <text x={0} y={0} fontSize={160} fill="#FFC53A" stroke="#FFC53A" strokeWidth={16} filter="url(#csGlow)" letterSpacing={-4} opacity={0.55}>GAÚCHO</text>
          <text x={0} y={0} fontSize={160} fill="#0B0B12" stroke="#0B0B12" strokeWidth={36} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-4}>GAÚCHO</text>
          <text x={0} y={0} fontSize={160} fill="url(#csOuro)" stroke="#fff" strokeWidth={5} paintOrder="stroke" letterSpacing={-4}>GAÚCHO</text>
        </g>
      </g>

      {/* leque de camisas (só cores) */}
      {TIMES.map((tm, i) => {
        const a = (i - 2.5) * 11;
        const x = 540 + (i - 2.5) * 168, y = L.cam + Math.abs(i - 2.5) * 16;
        return <Camisa key={i} id={`csC${i}`} listras={tm.listras} gola={tm.gola} x={x} y={y} rot={a} s={0.78} />;
      })}

      {/* faixa */}
      <g transform={`translate(540,${L.faixa})`} filter="url(#csSh)" textAnchor="middle" fontFamily="Montserrat" fontWeight={900}>
        <rect x={-400} y={-54} width={800} height={92} rx={46} fill="#D9A021" stroke="#fff" strokeWidth={5} />
        <text x={0} y={8} fontSize={42} fill="#1A1208">TODA QUARTA · UM TIME DO RS</text>
      </g>

      {/* turma torcendo */}
      <g transform={tr(L.lauro)} filter="url(#csSh)">
        <Lauro t={1.0} talk={0.7} expr="delight" arm="thumbsUp" shadow={false} />
      </g>
      <g transform={tr(L.pia)} filter="url(#csSh)">
        <Pia t={1.4} talk={0.9} expr="laugh" arms="cheer" shadow={false} gaze={0.3} />
      </g>
      <g transform={tr(L.guria, true)} filter="url(#csSh)">
        <Guria t={1.2} talk={0.9} expr="smile" arms="cheer" shadow={false} gaze={1} />
      </g>
      <g transform={tr(L.cusco)} filter="url(#csSh)">
        <CuscoSit t={0.4} chew={false} tiltHead={8} />
      </g>
    </svg>
  </AbsoluteFill>
  );
};
